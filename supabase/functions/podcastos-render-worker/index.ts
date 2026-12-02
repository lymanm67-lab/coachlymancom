import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { adminClient, posCors, posJson } from "../_shared/posAuth.ts";

/**
 * Control plane for the external FFmpeg render worker.
 *
 * The worker authenticates with the shared secret POS_RENDER_WORKER_TOKEN in
 * the `x-worker-token` header (no user JWT), then:
 *   claim_next -> one combined check: leases the next render job, YouTube
 *               import or voice track, whichever is waiting; { idle: true }
 *               when all three queues are empty so the worker can back off
 *   claim    -> leases the oldest queued render job, returns a signed source
 *               download URL and a signed upload target for the output
 *               (claim, claim_import and claim_voice stay for older workers)
 *   progress -> reports 0-100 while FFmpeg runs
 *   complete -> marks the job complete with the stored output path
 *   fail     -> marks the job failed with an error message
 */

const BUCKET = "podcastos-media";
const RENDER_TYPES = ["audio", "video", "clip", "social_clip"];
const LEASE_MINUTES = 30;
type Claim = Record<string, unknown>;

async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: { ...posCors, "Access-Control-Allow-Headers": `${posCors["Access-Control-Allow-Headers"]}, x-worker-token` } });
  }

  const secret = Deno.env.get("POS_RENDER_WORKER_TOKEN");
  if (!secret) return posJson({ error: "Render worker is not configured" }, 503);
  const suppliedToken = req.headers.get("x-worker-token") ?? "";
  const suppliedFingerprint = suppliedToken ? await sha256(suppliedToken) : "missing";
  const expectedFingerprint = Deno.env.get("POS_RENDER_WORKER_TOKEN_SHA256");
  const authorized = suppliedToken === secret || (Boolean(expectedFingerprint) && suppliedFingerprint === expectedFingerprint);
  if (!authorized) {
    console.warn(`Rejected render worker token fingerprint: ${suppliedFingerprint}`);
    return posJson({ error: "Unauthorized" }, 401);
  }

  let body: {
    action?: string;
    worker_id?: string;
    worker_version?: string;
    worker_features?: string[];
    export_id?: string;
    progress?: number;
    output_path?: string;
    error?: string;
  };
  try {
    body = await req.json();
  } catch {
    return posJson({ error: "Invalid request body" }, 400);
  }

  if (body.action === "claim" || body.action === "claim_next") {
    console.info(`Authorized render worker poll: ${body.worker_id || "worker"}`);
  }

  const db = adminClient();
  const b = body as Record<string, unknown>;

  // ---- YouTube link imports (worker downloads with yt-dlp) ----
  const claimImport = async (): Promise<Claim | null> => {
    const stale = new Date(Date.now() - LEASE_MINUTES * 60_000).toISOString();
    await db.from("pos_link_imports").update({ status: "queued" }).eq("status", "downloading").lt("claimed_at", stale);
    const { data: next } = await db.from("pos_link_imports").select("*").eq("status", "queued").order("created_at").limit(1).maybeSingle();
    if (!next) return null;
    const { data: claimed } = await db.from("pos_link_imports")
      .update({ status: "downloading", worker_id: body.worker_id || "worker", claimed_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq("id", next.id).eq("status", "queued").select("*").maybeSingle();
    if (!claimed) return null;
    const path = `${claimed.user_id}/${crypto.randomUUID()}-youtube.mp4`;
    const { data: up, error: upErr } = await db.storage.from(BUCKET).createSignedUploadUrl(path);
    if (upErr || !up) {
      await db.from("pos_link_imports").update({ status: "failed", error: "Could not prepare storage" }).eq("id", claimed.id);
      return null;
    }
    return { import: claimed, upload: { url: up.signedUrl, token: up.token, path, bucket: BUCKET } };
  };
  if (body.action === "claim_import") return posJson((await claimImport()) ?? { import: null });
  if (body.action === "complete_import") {
    const { data: imp } = await db.from("pos_link_imports").select("*").eq("id", String(b.import_id)).maybeSingle();
    if (!imp) return posJson({ error: "Import not found" }, 404);
    const path = String(b.media_path || "");
    if (!path.startsWith(`${imp.user_id}/`)) return posJson({ error: "Bad path" }, 400);
    const title = (imp.title || String(b.video_title || "") || "YouTube video").slice(0, 200);
    const { data: project, error } = await db.from("pos_projects").insert({
      user_id: imp.user_id, title, status: "ready", transcript_status: "pending",
      duration: Number(b.duration) || null, media_path: path, media_name: `${title}.mp4`,
      media_size: Number(b.size) || null, media_type: "video/mp4",
      notes: `Made in Clip Studio from ${imp.url}`, voice_status: "queued",
    }).select("id").single();
    if (error) {
      await db.from("pos_link_imports").update({ status: "failed", error: error.message }).eq("id", imp.id);
      return posJson({ error: error.message }, 500);
    }
    await db.from("pos_link_imports").update({ status: "complete", project_id: project.id, updated_at: new Date().toISOString() }).eq("id", imp.id);
    return posJson({ ok: true, project_id: project.id });
  }
  // ---- Lightweight voice track for long recordings (16 kHz mono MP3 for transcription) ----
  const claimVoice = async (): Promise<Claim | null> => {
    const stale = new Date(Date.now() - LEASE_MINUTES * 60_000).toISOString();
    await db.from("pos_projects").update({ voice_status: "queued" }).eq("voice_status", "working").lt("voice_claimed_at", stale);
    const { data: next } = await db.from("pos_projects").select("id,user_id,media_path,audio_path").eq("voice_status", "queued").order("updated_at").limit(1).maybeSingle();
    if (!next) return null;
    const { data: claimed } = await db.from("pos_projects")
      .update({ voice_status: "working", voice_claimed_at: new Date().toISOString() })
      .eq("id", next.id).eq("voice_status", "queued").select("id").maybeSingle();
    if (!claimed) return null;
    const src = next.media_path || next.audio_path;
    const { data: read } = src ? await db.storage.from(BUCKET).createSignedUrl(src, 60 * 60 * 4) : { data: null };
    const path = `${next.user_id}/${next.id}-voice.mp3`;
    const { data: up } = await db.storage.from(BUCKET).createSignedUploadUrl(path, { upsert: true });
    if (!read?.signedUrl || !up) {
      await db.from("pos_projects").update({ voice_status: "failed", voice_error: "Could not read the recording" }).eq("id", next.id);
      return null;
    }
    return { voice: { project_id: next.id, source_url: read.signedUrl }, upload: { url: up.signedUrl, token: up.token, path, bucket: BUCKET } };
  };
  if (body.action === "claim_voice") return posJson((await claimVoice()) ?? { voice: null });
  if (body.action === "complete_voice") {
    const { data: p } = await db.from("pos_projects").select("id,user_id").eq("id", String(b.project_id)).maybeSingle();
    if (!p) return posJson({ error: "Project not found" }, 404);
    const path = String(b.voice_path || "");
    if (!path.startsWith(`${p.user_id}/`)) return posJson({ error: "Bad path" }, 400);
    await db.from("pos_projects").update({ voice_path: path, voice_status: "done", voice_error: null }).eq("id", p.id);
    return posJson({ ok: true });
  }
  if (body.action === "fail_voice") {
    await db.from("pos_projects").update({ voice_status: "failed", voice_error: String(b.error || "Failed").slice(0, 500) }).eq("id", String(b.project_id));
    return posJson({ ok: true });
  }
  if (body.action === "fail_import") {
    await db.from("pos_link_imports").update({ status: "failed", error: String(b.error || "Download failed").slice(0, 500), updated_at: new Date().toISOString() }).eq("id", String(b.import_id));
    return posJson({ ok: true });
  }

  const claimExport = async (): Promise<Claim | null> => {
    const workerId = body.worker_id || "worker";
    const stale = new Date(Date.now() - LEASE_MINUTES * 60_000).toISOString();

    // Recover jobs whose worker died mid-render before looking for new work.
    await db
      .from("pos_exports")
      .update({ status: "queued", worker_id: null, claimed_at: null })
      .eq("status", "processing")
      .lt("claimed_at", stale);

    const { data: candidates, error } = await db
      .from("pos_exports")
      .select("id, project_id, export_type, format, edl, options, attempts")
      .eq("status", "queued")
      .in("export_type", RENDER_TYPES)
      .lt("attempts", 3)
      .order("priority", { ascending: false })
      .order("created_at", { ascending: true })
      .limit(5);
    if (error) throw new Error(error.message);

    for (const job of candidates ?? []) {
      const { data: leased } = await db
        .from("pos_exports")
        .update({
          status: "processing",
          progress: 1,
          worker_id: workerId,
          claimed_at: new Date().toISOString(),
          attempts: (job.attempts ?? 0) + 1,
          error_message: null,
        })
        .eq("id", job.id)
        .eq("status", "queued")
        .select("id")
        .maybeSingle();
      if (!leased) continue; // another worker won the race

      const options = (job.options ?? {}) as Record<string, unknown>;
      // Stamp which worker build rendered this job so the app can flag stale builds
      // that silently skip cold open and intro trimming.
      const stamped = {
        ...options,
        worker_version: body.worker_version ?? "unknown",
        worker_features: Array.isArray(body.worker_features) ? body.worker_features : [],
      };
      await db.from("pos_exports").update({ options: stamped }).eq("id", job.id);
      job.options = stamped;
      const mediaPath = String(options.media_path ?? "");
      const userId = String(options.user_id ?? "");
      if (!mediaPath) {
        await db
          .from("pos_exports")
          .update({ status: "failed", error_message: "Job has no source media path" })
          .eq("id", job.id);
        continue;
      }

      const ext = job.format || (job.export_type === "video" || job.export_type === "social_clip" ? "mp4" : "mp3");
      const outputPath = `${userId}/exports/${job.id}.${ext}`;
      const { data: signedIn } = await db.storage.from(BUCKET).createSignedUrl(mediaPath, 60 * 60 * 6);
      await db.storage.from(BUCKET).remove([outputPath]);
      const { data: signedUp, error: upErr } = await db.storage.from(BUCKET).createSignedUploadUrl(outputPath);
      if (!signedIn?.signedUrl || upErr) {
        await db
          .from("pos_exports")
          .update({ status: "failed", error_message: upErr?.message ?? "Could not sign source media" })
          .eq("id", job.id);
        continue;
      }

      // Sign every intro/outro/commercial the show flow references.
      const flow = (options.show_flow ?? null) as
        | { highlight_voiceover_path?: string | null; intro_path?: string | null; title_card_path?: string | null; outro_path?: string | null; ad_breaks?: { path?: string | null }[] }
        | null;
      const assetPaths = new Set<string>();
      if (flow?.highlight_voiceover_path) assetPaths.add(flow.highlight_voiceover_path);
      if (flow?.intro_path) assetPaths.add(flow.intro_path);
      if (flow?.title_card_path) assetPaths.add(flow.title_card_path);
      if (flow?.outro_path) assetPaths.add(flow.outro_path);
      for (const ad of flow?.ad_breaks ?? []) if (ad?.path) assetPaths.add(ad.path);

      const assetUrls: Record<string, string> = {};
      for (const p of assetPaths) {
        const { data: signed } = await db.storage.from(BUCKET).createSignedUrl(p, 60 * 60 * 6);
        if (signed?.signedUrl) assetUrls[p] = signed.signedUrl;
      }

      // Recordings over 5 GB are stored as pieces: path, path.part2, path.part3...
      const sourcePartUrls: string[] = [];
      for (let n = 2; n < 50; n++) {
        const { data: part } = await db.storage.from(BUCKET).createSignedUrl(`${mediaPath}.part${n}`, 60 * 60 * 6);
        if (!part?.signedUrl) break;
        sourcePartUrls.push(part.signedUrl);
      }

      return {
        asset_urls: assetUrls,
        source_part_urls: sourcePartUrls,
        job: {
          id: job.id,
          project_id: job.project_id,
          export_type: job.export_type,
          format: ext,
          edl: job.edl ?? [],
          options,
        },
        source_url: signedIn.signedUrl,
        upload: { url: signedUp.signedUrl, token: signedUp.token, path: outputPath, bucket: BUCKET },
      };
    }

    return null;
  };

  if (body.action === "claim") {
    try {
      return posJson((await claimExport()) ?? { job: null });
    } catch (err) {
      return posJson({ error: (err as Error).message }, 500);
    }
  }

  // One request checks all three queues, so an idle worker makes a single call per check.
  if (body.action === "claim_next") {
    try {
      const work = (await claimExport()) ?? (await claimImport()) ?? (await claimVoice());
      return posJson(work ?? { job: null, import: null, voice: null, idle: true });
    } catch (err) {
      return posJson({ error: (err as Error).message }, 500);
    }
  }


  if (!body.export_id) return posJson({ error: "export_id is required" }, 400);

  if (body.action === "progress") {
    const pct = Math.max(1, Math.min(99, Math.round(Number(body.progress ?? 1))));
    await db
      .from("pos_exports")
      .update({ progress: pct, updated_at: new Date().toISOString() })
      .eq("id", body.export_id);
    return posJson({ ok: true });
  }

  if (body.action === "complete") {
    if (!body.output_path) return posJson({ error: "output_path is required" }, 400);
    const { error } = await db
      .from("pos_exports")
      .update({
        status: "complete",
        progress: 100,
        output_url: body.output_path,
        error_message: null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", body.export_id);
    if (error) return posJson({ error: error.message }, 500);
    return posJson({ ok: true });
  }

  if (body.action === "fail") {
    await db
      .from("pos_exports")
      .update({
        status: "failed",
        error_message: String(body.error ?? "Render failed").slice(0, 500),
        updated_at: new Date().toISOString(),
      })
      .eq("id", body.export_id);
    return posJson({ ok: true });
  }

  return posJson({ error: "Unknown action" }, 400);
});
