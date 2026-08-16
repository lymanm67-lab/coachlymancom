// Admin utility: copy a full-length recording from the private studio bucket into
// the public podcast bucket and point a published episode's RSS enclosure at it.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  try {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Only admins may repoint a published feed item.
    const token = req.headers.get("Authorization")?.replace("Bearer ", "") ?? "";
    const { data: userData } = await admin.auth.getUser(token);
    const userId = userData?.user?.id;
    if (!userId) return json({ error: "Unauthorized" }, 401);
    const { data: isAdmin } = await admin.rpc("has_role", { _user_id: userId, _role: "admin" });
    if (!isAdmin) return json({ error: "Forbidden" }, 403);

    const body = await req.json().catch(() => ({}));
    const episodeId = String(body.episode_id ?? "");
    const sourceBucket = String(body.source_bucket ?? "podcastos-media");
    const sourcePath = String(body.source_path ?? "");
    const targetPath = String(body.target_path ?? "");
    const contentType = String(body.content_type ?? "audio/mp4");
    const durationSeconds = body.duration_seconds ? Number(body.duration_seconds) : null;

    if (!episodeId || !sourcePath || !targetPath) {
      return json({ error: "episode_id, source_path and target_path are required" }, 400);
    }

    const { data: file, error: dlError } = await admin.storage.from(sourceBucket).download(sourcePath);
    if (dlError || !file) return json({ error: `Download failed: ${dlError?.message}` }, 400);

    const { error: upError } = await admin.storage
      .from("ai-images")
      .upload(targetPath, file, { contentType, upsert: true });
    if (upError) return json({ error: `Upload failed: ${upError.message}` }, 400);

    const publicUrl = admin.storage.from("ai-images").getPublicUrl(targetPath).data.publicUrl;

    const patch: Record<string, unknown> = { audio_url: publicUrl, file_size_bytes: file.size };
    if (durationSeconds && Number.isFinite(durationSeconds)) patch.duration_seconds = durationSeconds;

    const { error: updError } = await admin.from("podcast_episodes").update(patch).eq("id", episodeId);
    if (updError) return json({ error: `Episode update failed: ${updError.message}` }, 400);

    return json({ success: true, audio_url: publicUrl, size: file.size });
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});
