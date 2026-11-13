import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { adminClient, ownedProject, posCors, posJson, requireUser } from "../_shared/posAuth.ts";

const SITE = "https://www.coachlyman.com";
const PUBLIC_BUCKET = "ai-images";

function slugify(input: string) {
  return (input || "episode")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80) || "episode";
}

function contentTypeFor(path: string) {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "mp3") return "audio/mpeg";
  if (ext === "m4a" || ext === "mp4") return "audio/mp4";
  if (ext === "aac") return "audio/aac";
  if (ext === "ogg") return "audio/ogg";
  return "audio/wav";
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: posCors });

  const userId = await requireUser(req);
  if (!userId) return posJson({ error: "Sign in required" }, 401);

  let body: {
    project_id?: string;
    show_id?: string;
    source_path?: string;
    title?: string;
    description?: string;
    show_notes_md?: string;
    episode_number?: number | null;
    season?: number | null;
    duration_seconds?: number | null;
    explicit?: boolean;
    status?: "draft" | "published";
  };
  try {
    body = await req.json();
  } catch {
    return posJson({ error: "Invalid request body" }, 400);
  }

  const { project_id, show_id, source_path, title } = body;
  if (!project_id || !show_id || !source_path || !title) {
    return posJson({ error: "project_id, show_id, source_path and title are required" }, 400);
  }

  const admin = adminClient();
  const project = await ownedProject(userId, project_id);
  if (!project) return posJson({ error: "Episode not found" }, 404);

  // The audio must be one of this owner's own files in the studio bucket.
  const cleanPath = String(source_path).replace(/^\/+/, "");
  if (!cleanPath.startsWith(`${userId}/`) || cleanPath.includes("..") || cleanPath.includes("\\")) {
    return posJson({ error: "That audio file does not belong to this episode" }, 403);
  }

  const { data: show } = await admin
    .from("podcast_shows")
    .select("id, slug, title, cover_url")
    .eq("id", show_id)
    .maybeSingle();
  if (!show) return posJson({ error: "Show not found" }, 404);

  // The source file lives in the private studio bucket. Stream it into the public
  // podcast bucket so Apple Podcasts and Spotify can fetch the enclosure.
  // Episodes are large, so never buffer the whole file in memory here.
  const ext = cleanPath.split(".").pop()?.toLowerCase() || "wav";
  const slug = slugify(title);
  const publicPath = `podcast/${show.slug}/${slug}-${Date.now()}.${ext}`;

  const { data: signed, error: signErr } = await admin.storage
    .from("podcastos-media")
    .createSignedUrl(cleanPath, 60 * 60);
  if (signErr || !signed?.signedUrl) {
    return posJson({ error: "Could not read the rendered audio file" }, 400);
  }

  const srcRes = await fetch(signed.signedUrl);
  if (!srcRes.ok || !srcRes.body) {
    return posJson({ error: "Could not download the rendered audio file" }, 400);
  }
  const byteLength = Number(srcRes.headers.get("content-length") ?? 0);

  const putRes = await fetch(
    `${Deno.env.get("SUPABASE_URL")}/storage/v1/object/${PUBLIC_BUCKET}/${publicPath}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
        "Content-Type": contentTypeFor(publicPath),
        "x-upsert": "true",
        ...(byteLength ? { "Content-Length": String(byteLength) } : {}),
      },
      body: srcRes.body,
    },
  );
  if (!putRes.ok) {
    const detail = await putRes.text();
    return posJson({ error: `Upload failed: ${detail.slice(0, 200)}` }, 500);
  }

  const audioUrl = admin.storage.from(PUBLIC_BUCKET).getPublicUrl(publicPath).data.publicUrl;
  const status = body.status === "draft" ? "draft" : "published";

  const payload = {
    show_id: show.id,
    slug,
    title,
    description: body.description || "",
    show_notes_md: body.show_notes_md || null,
    episode_number: body.episode_number ?? null,
    season: body.season ?? 1,
    audio_url: audioUrl,
    file_size_bytes: byteLength || null,
    duration_seconds: body.duration_seconds ?? null,
    explicit: Boolean(body.explicit),
    cover_url: show.cover_url ?? null,
    source_type: "upload",
    source_input: { project_id, source_path } as unknown as never,
    status,
    published_at: status === "published" ? new Date().toISOString() : null,
  };

  const { data: existing } = await admin
    .from("podcast_episodes")
    .select("id")
    .eq("show_id", show.id)
    .eq("slug", slug)
    .maybeSingle();

  let episodeId = existing?.id ?? null;
  if (episodeId) {
    const { error } = await admin.from("podcast_episodes").update(payload).eq("id", episodeId);
    if (error) return posJson({ error: error.message }, 500);
  } else {
    const { data, error } = await admin.from("podcast_episodes").insert(payload).select("id").maybeSingle();
    if (error) return posJson({ error: error.message }, 500);
    episodeId = data?.id ?? null;
  }

  await admin
    .from("pos_projects")
    .update({ status: status === "published" ? "published" : project.status })
    .eq("id", project_id);

  return posJson({
    ok: true,
    episode_id: episodeId,
    status,
    audio_url: audioUrl,
    episode_url: `${SITE}/podcast`,
    rss_url: `${Deno.env.get("SUPABASE_URL")}/functions/v1/podcast-rss?slug=${show.slug}`,
  });
});
