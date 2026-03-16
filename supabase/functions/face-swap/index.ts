import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const FAL_API = "https://queue.fal.run/fal-ai/face-swap";
const SOURCE_FACE_URL =
  "https://vbslhjddwpnditniodwh.supabase.co/storage/v1/object/public/ai-images/face-swap/source-headshot-office.png";

interface FaceSwapRequest {
  video_url: string; // URL of the AI-generated video clip
  funnel_slug?: string;
  filename?: string; // optional output filename
}

/**
 * Polls fal.ai queue until result is ready
 */
async function pollFalResult(
  requestId: string,
  apiKey: string,
  maxWaitMs = 300000
): Promise<any> {
  const statusUrl = `https://queue.fal.run/fal-ai/face-swap/requests/${requestId}/status`;
  const resultUrl = `https://queue.fal.run/fal-ai/face-swap/requests/${requestId}`;
  const start = Date.now();

  while (Date.now() - start < maxWaitMs) {
    const statusRes = await fetch(statusUrl, {
      headers: { Authorization: `Key ${apiKey}` },
    });
    const statusData = await statusRes.json();

    if (statusData.status === "COMPLETED") {
      const resultRes = await fetch(resultUrl, {
        headers: { Authorization: `Key ${apiKey}` },
      });
      return await resultRes.json();
    }

    if (statusData.status === "FAILED") {
      throw new Error(statusData.error || "fal.ai face-swap failed");
    }

    await new Promise((r) => setTimeout(r, 3000));
  }
  throw new Error("Face-swap timed out after 5 minutes");
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { video_url, funnel_slug, filename }: FaceSwapRequest = await req.json();

    if (!video_url) {
      return new Response(
        JSON.stringify({ error: "video_url is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const FAL_KEY = Deno.env.get("FAL_KEY");
    if (!FAL_KEY) throw new Error("FAL_KEY not configured");

    console.log(`Face-swap: swapping face onto ${video_url}`);

    // Submit to fal.ai face-swap queue
    const submitRes = await fetch(FAL_API, {
      method: "POST",
      headers: {
        Authorization: `Key ${FAL_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        source_image_url: SOURCE_FACE_URL,
        target_url: video_url,
      }),
    });

    if (!submitRes.ok) {
      const errText = await submitRes.text();
      console.error("fal.ai submit error:", submitRes.status, errText);
      throw new Error(`fal.ai error: ${submitRes.status} - ${errText}`);
    }

    const submitData = await submitRes.json();

    // If we got an immediate result (image field present)
    let resultUrl: string;
    if (submitData.image?.url || submitData.video?.url) {
      resultUrl = submitData.video?.url || submitData.image?.url;
    } else if (submitData.request_id) {
      // Poll for result
      console.log(`Face-swap queued: ${submitData.request_id}, polling...`);
      const result = await pollFalResult(submitData.request_id, FAL_KEY);
      resultUrl = result.video?.url || result.image?.url;
    } else {
      throw new Error("Unexpected fal.ai response: " + JSON.stringify(submitData));
    }

    if (!resultUrl) {
      throw new Error("No output URL from face-swap result");
    }

    console.log(`Face-swap complete: ${resultUrl}`);

    // Optionally store in Supabase
    if (funnel_slug || filename) {
      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const adminClient = createClient(supabaseUrl, serviceKey);

      try {
        const videoRes = await fetch(resultUrl);
        if (videoRes.ok) {
          const videoBytes = new Uint8Array(await videoRes.arrayBuffer());
          const contentType = videoRes.headers.get("content-type") || "video/mp4";
          const ext = contentType.includes("mp4") ? "mp4" : "webm";
          const storagePath = `face-swapped/${filename || funnel_slug}-faceswap-${Date.now()}.${ext}`;

          const { error: uploadError } = await adminClient.storage
            .from("ai-images")
            .upload(storagePath, videoBytes, { contentType, upsert: true });

          if (!uploadError) {
            const { data: publicUrl } = adminClient.storage
              .from("ai-images")
              .getPublicUrl(storagePath);

            return new Response(
              JSON.stringify({
                swapped_url: publicUrl.publicUrl,
                fal_url: resultUrl,
                stored: true,
              }),
              { headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }
          console.error("Storage upload error:", uploadError);
        }
      } catch (storeErr) {
        console.error("Failed to store face-swapped video:", storeErr);
      }
    }

    // Fallback: return fal.ai URL directly
    return new Response(
      JSON.stringify({ swapped_url: resultUrl, fal_url: resultUrl, stored: false }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("face-swap error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
