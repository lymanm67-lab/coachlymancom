// HeyGen avatar video generator
// deno-lint-ignore-file no-explicit-any
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const HEYGEN = "https://api.heygen.com";

async function listAvatars(key: string) {
  const r = await fetch(`${HEYGEN}/v2/avatars`, { headers: { "X-Api-Key": key } });
  const j = await r.json();
  return j?.data?.avatars || [];
}
async function listVoices(key: string) {
  const r = await fetch(`${HEYGEN}/v2/voices`, { headers: { "X-Api-Key": key } });
  const j = await r.json();
  return j?.data?.voices || [];
}

async function generate(key: string, avatar_id: string, voice_id: string, script: string) {
  const r = await fetch(`${HEYGEN}/v2/video/generate`, {
    method: "POST",
    headers: { "X-Api-Key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      video_inputs: [{
        character: { type: "avatar", avatar_id, avatar_style: "normal" },
        voice: { type: "text", input_text: script, voice_id },
      }],
      dimension: { width: 1280, height: 720 },
    }),
  });
  const j = await r.json();
  if (!r.ok || j?.error) throw new Error(j?.error?.message || j?.message || "HeyGen generate failed");
  return j?.data?.video_id;
}

async function pollVideo(videoId: string, key: string) {
  for (let i = 0; i < 60; i++) {
    await new Promise((res) => setTimeout(res, 5000));
    const r = await fetch(`${HEYGEN}/v1/video_status.get?video_id=${videoId}`, {
      headers: { "X-Api-Key": key },
    });
    const j = await r.json();
    const status = j?.data?.status;
    if (status === "completed") return j.data.video_url as string;
    if (status === "failed") throw new Error(j?.data?.error?.message || "HeyGen render failed");
  }
  throw new Error("HeyGen render timed out after 5 minutes");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);
  try {
    const HEYGEN_API_KEY = Deno.env.get("HEYGEN_API_KEY");
    if (!HEYGEN_API_KEY) throw new Error("HEYGEN_API_KEY not configured");

    const { action, avatar_id, voice_id, script } = await req.json();

    if (action === "list_avatars") {
      const avatars = await listAvatars(HEYGEN_API_KEY);
      return new Response(JSON.stringify({ avatars }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (action === "list_voices") {
      const voices = await listVoices(HEYGEN_API_KEY);
      return new Response(JSON.stringify({ voices }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (action === "generate") {
      if (!avatar_id || !voice_id || !script) throw new Error("avatar_id, voice_id, script required");
      const videoId = await generate(HEYGEN_API_KEY, avatar_id, voice_id, script);
      const heygenUrl = await pollVideo(videoId, HEYGEN_API_KEY);

      // Mirror to Supabase storage for stable hosting
      let publicUrl = heygenUrl;
      try {
        const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
        const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
        const admin = createClient(SUPABASE_URL, SERVICE);
        const mp4 = await fetch(heygenUrl).then((r) => r.arrayBuffer());
        const path = `heygen-avatar-${videoId}.mp4`;
        const { error: upErr } = await admin.storage.from("ai-images").upload(path, mp4, {
          contentType: "video/mp4",
          upsert: true,
        });
        if (!upErr) {
          publicUrl = admin.storage.from("ai-images").getPublicUrl(path).data.publicUrl;
        }
      } catch (e) {
        console.error("Storage mirror failed, using HeyGen URL:", e);
      }

      return new Response(JSON.stringify({ video_url: publicUrl, video_id: videoId }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    throw new Error("Unknown action");
  } catch (e: any) {
    console.error("heygen-avatar error:", e);
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
