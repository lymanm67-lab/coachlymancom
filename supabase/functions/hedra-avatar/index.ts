import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const HEDRA_BASE = "https://api.hedra.com/web-app/public";
const HEDRA_AVATAR_MODEL = "26f0fc66-152b-40ab-abed-76c43df99bc8";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const HEDRA_API_KEY = Deno.env.get("HEDRA_API_KEY");
    if (!HEDRA_API_KEY) throw new Error("HEDRA_API_KEY not configured");

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { action, episode_id, audio_url, image_url, script_text, aspect_ratio = "9:16" } = await req.json();

    const headers = {
      "X-API-Key": HEDRA_API_KEY,
      "Content-Type": "application/json",
    };

    // ─── ACTION: generate ───
    if (action === "generate") {
      if (!audio_url || !image_url) {
        return new Response(JSON.stringify({ error: "audio_url and image_url are required" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Step 1: Upload audio asset
      console.log("Uploading audio asset to Hedra...");
      const audioAssetRes = await fetch(`${HEDRA_BASE}/assets`, {
        method: "POST", headers,
        body: JSON.stringify({ name: "baby-podcast-audio.mp3", type: "audio" }),
      });
      if (!audioAssetRes.ok) throw new Error(`Audio asset create failed: ${await audioAssetRes.text()}`);
      const audioAsset = await audioAssetRes.json();

      // Download audio and upload to Hedra
      const audioBlob = await fetch(audio_url).then(r => r.arrayBuffer());
      const audioForm = new FormData();
      audioForm.append("file", new Blob([audioBlob], { type: "audio/mpeg" }), "audio.mp3");

      const audioUploadRes = await fetch(`${HEDRA_BASE}/assets/${audioAsset.id}/upload`, {
        method: "POST",
        headers: { "X-API-Key": HEDRA_API_KEY },
        body: audioForm,
      });
      if (!audioUploadRes.ok) throw new Error(`Audio upload failed: ${await audioUploadRes.text()}`);

      // Step 2: Upload image asset
      console.log("Uploading image asset to Hedra...");
      const imageAssetRes = await fetch(`${HEDRA_BASE}/assets`, {
        method: "POST", headers,
        body: JSON.stringify({ name: "baby-portrait.png", type: "image" }),
      });
      if (!imageAssetRes.ok) throw new Error(`Image asset create failed: ${await imageAssetRes.text()}`);
      const imageAsset = await imageAssetRes.json();

      const imageBlob = await fetch(image_url).then(r => r.arrayBuffer());
      const imageForm = new FormData();
      imageForm.append("file", new Blob([imageBlob], { type: "image/png" }), "portrait.png");

      const imageUploadRes = await fetch(`${HEDRA_BASE}/assets/${imageAsset.id}/upload`, {
        method: "POST",
        headers: { "X-API-Key": HEDRA_API_KEY },
        body: imageForm,
      });
      if (!imageUploadRes.ok) throw new Error(`Image upload failed: ${await imageUploadRes.text()}`);

      // Step 3: Generate avatar video
      console.log("Starting Hedra avatar generation...");
      const genRes = await fetch(`${HEDRA_BASE}/generations`, {
        method: "POST", headers,
        body: JSON.stringify({
          type: "video",
          ai_model_id: HEDRA_AVATAR_MODEL,
          start_keyframe_id: imageAsset.id,
          audio_id: audioAsset.id,
          generated_video_inputs: {
            text_prompt: "A cute baby sitting at a podcast desk speaking directly to camera with natural lip-sync movements, engaging and adorable expressions",
            aspect_ratio,
            resolution: "720p",
          },
        }),
      });
      if (!genRes.ok) throw new Error(`Generation failed: ${await genRes.text()}`);
      const generation = await genRes.json();

      // Update episode with generation ID
      if (episode_id) {
        await supabase.from("baby_podcast_episodes").update({
          hedra_generation_id: generation.id,
          hedra_status: "processing",
          status: "generating",
        }).eq("id", episode_id);
      }

      return new Response(JSON.stringify({
        generation_id: generation.id,
        status: "processing",
        message: "Baby avatar video generation started",
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ─── ACTION: check_status ───
    if (action === "check_status") {
      const { generation_id } = await req.json().catch(() => ({}));
      const gid = generation_id || (episode_id ? null : null);

      let targetGenId = generation_id;
      if (!targetGenId && episode_id) {
        const { data: ep } = await supabase.from("baby_podcast_episodes")
          .select("hedra_generation_id").eq("id", episode_id).single();
        targetGenId = ep?.hedra_generation_id;
      }

      if (!targetGenId) {
        return new Response(JSON.stringify({ error: "No generation_id found" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const statusRes = await fetch(`${HEDRA_BASE}/generations/${targetGenId}/status`, {
        headers: { "X-API-Key": HEDRA_API_KEY },
      });
      if (!statusRes.ok) throw new Error(`Status check failed: ${await statusRes.text()}`);
      const statusData = await statusRes.json();

      // If complete, download and store video
      if (statusData.status === "complete" && statusData.asset_id) {
        // Get download URL for the asset
        const assetRes = await fetch(`${HEDRA_BASE}/assets/${statusData.asset_id}`, {
          headers: { "X-API-Key": HEDRA_API_KEY },
        });
        
        if (assetRes.ok) {
          const assetData = await assetRes.json();
          const videoDownloadUrl = assetData.url || assetData.download_url;
          
          if (videoDownloadUrl) {
            // Download and store in Supabase
            const videoBlob = await fetch(videoDownloadUrl).then(r => r.arrayBuffer());
            const fileName = `baby-podcast/episode-${episode_id || crypto.randomUUID()}.mp4`;

            const { error: uploadError } = await supabase.storage
              .from("ai-images")
              .upload(fileName, new Uint8Array(videoBlob), {
                contentType: "video/mp4",
                upsert: true,
              });

            if (!uploadError) {
              const { data: publicUrl } = supabase.storage.from("ai-images").getPublicUrl(fileName);

              if (episode_id) {
                await supabase.from("baby_podcast_episodes").update({
                  video_url: publicUrl.publicUrl,
                  hedra_status: "complete",
                  status: "ready",
                }).eq("id", episode_id);
              }

              return new Response(JSON.stringify({
                status: "complete",
                video_url: publicUrl.publicUrl,
                progress: 1,
              }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
            }
          }
        }
      }

      // Update episode status
      if (episode_id && statusData.status) {
        await supabase.from("baby_podcast_episodes").update({
          hedra_status: statusData.status,
        }).eq("id", episode_id);
      }

      return new Response(JSON.stringify({
        status: statusData.status,
        progress: statusData.progress || 0,
        eta_sec: statusData.eta_sec,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ error: "Invalid action. Use 'generate' or 'check_status'" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (e) {
    console.error("hedra-avatar error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
