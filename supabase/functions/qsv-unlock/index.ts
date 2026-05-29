import { createClient } from "jsr:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, "Content-Type": "application/json" } });

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const { slug, password } = await req.json().catch(() => ({}));
    if (!slug || typeof slug !== "string") return json({ error: "slug required" }, 400);
    if (!password || typeof password !== "string") return json({ error: "password required" }, 400);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: video } = await supabase
      .from("quick_send_videos")
      .select("id, slug, title, video_url, mp4_url, thumbnail_url, gif_preview_url, captions_url, cta_label, cta_url, password_hash, expires_at, is_archived")
      .eq("slug", slug)
      .maybeSingle();

    if (!video || video.is_archived) return json({ error: "not_found" }, 404);
    if (video.expires_at && new Date(video.expires_at) < new Date()) return json({ error: "expired" }, 410);
    if (!video.password_hash) {
      // No password set — return video as-is
      const { password_hash: _omit, ...rest } = video as any;
      return json({ video: rest });
    }
    const submitted = await sha256(password);
    if (submitted !== video.password_hash) return json({ error: "wrong_password" }, 401);

    const { password_hash: _omit, ...rest } = video as any;
    return json({ video: rest });
  } catch (e) {
    console.error("qsv-unlock", e);
    return json({ error: "An internal error occurred" }, 500);
  }
});
