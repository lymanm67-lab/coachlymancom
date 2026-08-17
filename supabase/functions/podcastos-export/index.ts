import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { adminClient, ownedProject, posCors, posJson, requireUser } from "../_shared/posAuth.ts";

/**
 * Queues an export job and stores the edit decision list (EDL) that a render
 * worker consumes.
 *
 * Worker contract:
 *   1. Poll `pos_exports` for rows with status = 'queued' (service role).
 *   2. Read `edl` (ordered [{ start, end }] in seconds of source media),
 *      `export_type` ('audio' | 'video' | 'clip'), `format`, and `options`.
 *   3. Download the source with a signed URL from the private
 *      `podcastos-media` bucket using `options.media_path`.
 *   4. Cut and concatenate the EDL ranges with FFmpeg, upload the result to
 *      `podcastos-media/<user_id>/exports/<export_id>.<ext>`.
 *   5. Update the row: status 'processing' -> 'complete' with `output_url`,
 *      or 'failed' with `error_message`. Report progress 0-100.
 */

const TYPES = ["audio", "video", "clip", "social_clip", "transcript", "assets"];

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: posCors });

  const userId = await requireUser(req);
  if (!userId) return posJson({ error: "Sign in required" }, 401);

  let body: {
    project_id?: string;
    export_type?: string;
    format?: string;
    options?: Record<string, unknown>;
    ranges?: { start?: number; end?: number }[];
    /** Higher runs first in the worker queue, 0-100. */
    priority?: number;
  };
  try {
    body = await req.json();
  } catch {
    return posJson({ error: "Invalid request body" }, 400);
  }
  if (!body.project_id || !body.export_type || !TYPES.includes(body.export_type)) {
    return posJson({ error: "project_id and a valid export_type are required" }, 400);
  }

  const db = adminClient();
  const project = await ownedProject(userId, body.project_id);
  if (!project) return posJson({ error: "Project not found" }, 404);

  // Build the EDL from kept transcript segments, merging adjacent ranges.
  const { data: segments } = await db
    .from("pos_transcript_segments")
    .select("start_time,end_time,removed")
    .eq("project_id", body.project_id)
    .order("seq");

  const edl: { start: number; end: number }[] = [];
  // Social clips render one explicit window instead of the whole kept edit.
  const explicit = (body.ranges ?? [])
    .map((r) => ({ start: Number(r.start), end: Number(r.end) }))
    .filter((r) => Number.isFinite(r.start) && Number.isFinite(r.end) && r.end > r.start);
  if (explicit.length) {
    edl.push(...explicit);
  } else {
    for (const s of segments ?? []) {
      if (s.removed) continue;
      const start = Number(s.start_time);
      const end = Number(s.end_time);
      const last = edl[edl.length - 1];
      if (last && Math.abs(start - last.end) < 0.35) last.end = end;
      else edl.push({ start, end });
    }
  }
  if (!edl.length && body.export_type !== "transcript" && body.export_type !== "assets") {
    return posJson({ error: "Nothing to render. Transcribe the episode or pick a clip range." }, 400);
  }

  const isVideoOut = body.export_type === "video" || body.export_type === "social_clip";
  const { data: job, error } = await db
    .from("pos_exports")
    .insert({
      project_id: body.project_id,
      export_type: body.export_type,
      format: body.format ?? (isVideoOut ? "mp4" : "mp3"),
      status: body.export_type === "transcript" || body.export_type === "assets" ? "complete" : "queued",
      progress: body.export_type === "transcript" || body.export_type === "assets" ? 100 : 0,
      edl,
      priority: Number.isFinite(Number(body.priority)) ? Math.max(0, Math.min(100, Number(body.priority))) : 0,
      options: { ...(body.options ?? {}), media_path: project.media_path ?? project.audio_path, user_id: userId },
    })
    .select()
    .single();
  if (error) return posJson({ error: error.message }, 500);

  // Report the real worker state instead of a hardcoded flag so the UI can stop
  // telling people a render "needs a worker" when one is actively polling.
  const since = new Date(Date.now() - 60 * 60_000).toISOString();
  const { data: workerActivity } = await db
    .from("pos_exports")
    .select("id")
    .not("worker_id", "is", null)
    .gte("claimed_at", since)
    .limit(1);
  const workerConnected = Boolean(workerActivity?.length);

  return posJson({
    ok: true,
    job,
    edl_ranges: edl.length,
    render_worker_connected: workerConnected,
    note:
      body.export_type === "transcript" || body.export_type === "assets"
        ? "Ready to download."
        : workerConnected
          ? "Queued. Your render worker is online and will pick this up shortly. Watch progress in Export history."
          : "Queued. No render worker is online right now, so this will start as soon as one connects. The edit decision list is saved.",
  });
});
