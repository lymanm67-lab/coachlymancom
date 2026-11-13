import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const REPLICATE_API = "https://api.replicate.com/v1";

async function pollPrediction(predictionId: string, token: string, maxWaitMs = 300000): Promise<any> {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    const res = await fetch(`${REPLICATE_API}/predictions/${predictionId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (data.status === "succeeded") return data;
    if (data.status === "failed" || data.status === "canceled") {
      throw new Error(data.error || "Video generation failed");
    }
    await new Promise((r) => setTimeout(r, 4000));
  }
  throw new Error("Video generation timed out after 5 minutes");
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN");
    if (!REPLICATE_API_TOKEN) throw new Error("REPLICATE_API_TOKEN not configured");

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { episode_id, script, aspect_ratio = "9:16", baby_image_url } = await req.json();

    if (!episode_id) {
      return new Response(JSON.stringify({ error: "episode_id is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Update episode status to generating
    await supabase.from("baby_podcast_episodes").update({
      status: "generating",
      hedra_status: "processing",
    }).eq("id", episode_id);

    // Build a rich prompt for photorealistic baby video
    const scriptSnippet = script ? script.slice(0, 200) : "speaking wisely about leadership and Greek life";
    const prompt = `A photorealistic adorable baby sitting at a miniature podcast desk with a tiny professional microphone, speaking directly to camera with natural lifelike lip movements, expressive facial gestures, and subtle head tilts matching speech rhythm. The baby has bright curious eyes and wears a small polo shirt. Studio podcast lighting with warm tones, shallow depth of field, professional podcast setup in background. The baby is animated and engaged, making natural hand gestures while talking about: ${scriptSnippet}. Cinematic quality, 4K detail, natural skin textures, realistic baby movements.`;

    const ar = aspect_ratio === "16:9" ? "16:9" : aspect_ratio === "1:1" ? "1:1" : "9:16";

    console.log(`Generating baby video for episode ${episode_id}, aspect_ratio: ${ar}`);

    // Use Replicate Luma Ray model (same as generate-video function)
    const model = "luma/ray-2-720p";
    const input: Record<string, any> = {
      prompt,
      aspect_ratio: ar,
      duration: 5,
      loop: false,
    };

    // If a baby image is provided, use it as the starting frame
    if (baby_image_url) {
      input.start_image_url = baby_image_url;
    }

    const createRes = await fetch(`${REPLICATE_API}/models/${model}/predictions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${REPLICATE_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ input }),
    });

    if (!createRes.ok) {
      const errText = await createRes.text();
      console.error("Replicate create error:", createRes.status, errText);

      await supabase.from("baby_podcast_episodes").update({
        status: "failed",
        hedra_status: "failed",
      }).eq("id", episode_id);

      return new Response(JSON.stringify({
        error: createRes.status === 401 ? "Invalid Replicate API token" :
               createRes.status === 402 ? "Replicate billing issue" :
               `Replicate API error: ${createRes.status}`,
        fallback: createRes.status >= 500,
      }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const prediction = await createRes.json();
    console.log(`Prediction created: ${prediction.id}, polling...`);

    // Store prediction ID immediately
    await supabase.from("baby_podcast_episodes").update({
      hedra_generation_id: prediction.id,
      hedra_status: "processing",
      status: "generating",
    }).eq("id", episode_id);

    // Poll for completion
    const result = await pollPrediction(prediction.id, REPLICATE_API_TOKEN);

    const videoUrl = typeof result.output === "string"
      ? result.output
      : Array.isArray(result.output)
        ? result.output[0]
        : result.output?.url || result.output;

    if (!videoUrl) {
      console.error("No video URL in result:", JSON.stringify(result).substring(0, 500));
      await supabase.from("baby_podcast_episodes").update({
        status: "failed",
        hedra_status: "failed",
      }).eq("id", episode_id);
      throw new Error("No video URL in response");
    }

    // Download and store in Supabase storage
    console.log("Downloading generated video...");
    const videoBlob = await fetch(videoUrl).then(r => r.arrayBuffer());
    const fileName = `baby-podcast/episode-${episode_id}.mp4`;

    const { error: uploadError } = await supabase.storage
      .from("ai-images")
      .upload(fileName, new Uint8Array(videoBlob), {
        contentType: "video/mp4",
        upsert: true,
      });

    if (uploadError) {
      console.error("Storage upload error:", uploadError);
      throw new Error(`Storage upload failed: ${uploadError.message}`);
    }

    const { data: publicUrl } = supabase.storage.from("ai-images").getPublicUrl(fileName);

    await supabase.from("baby_podcast_episodes").update({
      video_url: publicUrl.publicUrl,
      hedra_status: "complete",
      status: "ready",
    }).eq("id", episode_id);

    console.log("Baby video ready:", publicUrl.publicUrl);

    return new Response(JSON.stringify({
      status: "complete",
      video_url: publicUrl.publicUrl,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

  } catch (e) {
    console.error("generate-baby-video error:", e);
    return new Response(JSON.stringify({
      error: e instanceof Error ? e.message : "Unknown error",
      fallback: true,
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
