import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const REPLICATE_API = "https://api.replicate.com/v1";

type VideoModel = "luma/ray-2-720p" | "minimax/video-01";

async function pollPrediction(predictionId: string, token: string, maxWaitMs = 180000): Promise<any> {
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

    await new Promise((r) => setTimeout(r, 3000));
  }
  throw new Error("Video generation timed out after 3 minutes");
}

function buildInput(model: VideoModel, prompt: string, sourceImageUrl: string, opts: Record<string, any>) {
  if (model === "luma/ray-2-720p") {
    return {
      prompt,
      start_image_url: sourceImageUrl,
      aspect_ratio: opts.aspect_ratio || "16:9",
      duration: opts.duration || 5,
      loop: opts.loop ?? false,
    };
  }
  // minimax/video-01
  return {
    prompt,
    first_frame_image: sourceImageUrl,
    prompt_optimizer: opts.prompt_optimizer !== false,
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const { prompt, source_image_url, prompt_optimizer, aspect_ratio, duration, loop, model: requestedModel } = await req.json();

    if (!prompt || !source_image_url) {
      return new Response(JSON.stringify({ error: "prompt and source_image_url are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Input validation
    if (typeof prompt !== "string" || prompt.length > 2000) {
      return new Response(JSON.stringify({ error: "prompt must be under 2000 characters" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (typeof source_image_url !== "string" || source_image_url.length > 2000 || !source_image_url.startsWith("http")) {
      return new Response(JSON.stringify({ error: "source_image_url must be a valid URL" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const REPLICATE_API_TOKEN = Deno.env.get("REPLICATE_API_TOKEN");
    if (!REPLICATE_API_TOKEN) {
      throw new Error("REPLICATE_API_TOKEN is not configured");
    }

    const model: VideoModel = requestedModel === "minimax/video-01" ? "minimax/video-01" : "luma/ray-2-720p";

    console.log(`Creating video prediction with ${model}, prompt: ${prompt.substring(0, 100)}, aspect_ratio: ${aspect_ratio || "16:9"}`);

    const input = buildInput(model, prompt, source_image_url, { aspect_ratio, duration, prompt_optimizer, loop });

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

      if (createRes.status === 401 || createRes.status === 403) {
        return new Response(JSON.stringify({ error: "Invalid Replicate API token. Please check your credentials." }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (createRes.status === 402) {
        return new Response(JSON.stringify({ error: "Replicate billing issue. Please check your Replicate account." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`Replicate API error: ${createRes.status}`);
    }

    const prediction = await createRes.json();
    console.log(`Prediction created: ${prediction.id}, polling for completion...`);

    const result = await pollPrediction(prediction.id, REPLICATE_API_TOKEN);

    const videoUrl = typeof result.output === "string"
      ? result.output
      : Array.isArray(result.output)
        ? result.output[0]
        : result.output?.url || result.output;

    if (!videoUrl) {
      console.error("No video URL in result:", JSON.stringify(result).substring(0, 500));
      return new Response(JSON.stringify({ error: "No video was generated. Try a different prompt." }), {
        status: 422,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Store in Supabase storage
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceKey);

    try {
      const videoRes = await fetch(videoUrl);
      if (videoRes.ok) {
        const videoBytes = new Uint8Array(await videoRes.arrayBuffer());
        const modelTag = model === "luma/ray-2-720p" ? "luma" : "minimax";
        const fileName = `video-${modelTag}-${crypto.randomUUID()}.mp4`;

        const { error: uploadError } = await adminClient.storage
          .from("ai-images")
          .upload(fileName, videoBytes, {
            contentType: "video/mp4",
            upsert: false,
          });

        if (!uploadError) {
          const { data: publicUrl } = adminClient.storage.from("ai-images").getPublicUrl(fileName);

          return new Response(JSON.stringify({
            video_url: publicUrl.publicUrl,
            replicate_url: videoUrl,
            type: "video",
            stored: true,
            prediction_id: prediction.id,
            model,
          }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }

        console.error("Storage upload error:", uploadError);
      }
    } catch (storeErr) {
      console.error("Failed to store video:", storeErr);
    }

    return new Response(JSON.stringify({
      video_url: videoUrl,
      type: "video",
      stored: false,
      prediction_id: prediction.id,
      model,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-video error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
