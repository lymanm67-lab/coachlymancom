import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const HEYGEN_API = "https://api.heygen.com";

async function pollVideo(videoId: string, apiKey: string, maxWaitMs = 480000): Promise<any> {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    const res = await fetch(`${HEYGEN_API}/v1/video_status.get?video_id=${videoId}`, {
      headers: { "X-Api-Key": apiKey },
    });
    const data = await res.json();
    const status = data?.data?.status;
    if (status === "completed") return data.data;
    if (status === "failed") throw new Error(data?.data?.error?.message || "HeyGen render failed");
    await new Promise((r) => setTimeout(r, 5000));
  }
  throw new Error("HeyGen render timed out after 8 minutes");
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const HEYGEN_API_KEY = Deno.env.get("HEYGEN_API_KEY");
    if (!HEYGEN_API_KEY) throw new Error("HEYGEN_API_KEY is not configured");

    const body = await req.json();
    const action = body.action || "generate";

    // List avatars
    if (action === "list_avatars") {
      const res = await fetch(`${HEYGEN_API}/v2/avatars`, {
        headers: { "X-Api-Key": HEYGEN_API_KEY },
      });
      const data = await res.json();
      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // List voices
    if (action === "list_voices") {
      const res = await fetch(`${HEYGEN_API}/v2/voices`, {
        headers: { "X-Api-Key": HEYGEN_API_KEY },
      });
      const data = await res.json();
      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Generate video
    const { avatar_id, voice_id, script, background_color, async: asyncMode, dimension } = body;

    if (!avatar_id || !voice_id || !script) {
      return new Response(
        JSON.stringify({ error: "avatar_id, voice_id, and script are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (typeof script !== "string" || script.length > 5000) {
      return new Response(
        JSON.stringify({ error: "script must be under 5000 characters" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const payload = {
      video_inputs: [
        {
          character: {
            type: "avatar",
            avatar_id,
            avatar_style: "normal",
          },
          voice: {
            type: "text",
            input_text: script,
            voice_id,
          },
          background: {
            type: "color",
            value: background_color || "#0F172A",
          },
        },
      ],
      dimension: dimension || { width: 1280, height: 720 },
    };

    console.log(`HeyGen generate: avatar=${avatar_id}, voice=${voice_id}, script length=${script.length}`);

    const createRes = await fetch(`${HEYGEN_API}/v2/video/generate`, {
      method: "POST",
      headers: {
        "X-Api-Key": HEYGEN_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!createRes.ok) {
      const errText = await createRes.text();
      console.error("HeyGen error:", createRes.status, errText);
      if (createRes.status === 401) {
        return new Response(JSON.stringify({ error: "Invalid HeyGen API key" }), {
          status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ error: `HeyGen API error: ${createRes.status} - ${errText}` }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const created = await createRes.json();
    const videoId = created?.data?.video_id;
    if (!videoId) throw new Error("No video_id returned from HeyGen");

    console.log(`HeyGen video queued: ${videoId}`);

    if (asyncMode) {
      return new Response(
        JSON.stringify({ video_id: videoId, status: "queued" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const result = await pollVideo(videoId, HEYGEN_API_KEY);
    const videoUrl = result.video_url;
    if (!videoUrl) throw new Error("No video URL from HeyGen");

    // Store in Supabase
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceKey);

    try {
      const videoRes = await fetch(videoUrl);
      if (videoRes.ok) {
        const videoBytes = new Uint8Array(await videoRes.arrayBuffer());
        const fileName = `heygen-avatar-${videoId}.mp4`;
        const { error: uploadError } = await adminClient.storage
          .from("ai-images")
          .upload(fileName, videoBytes, { contentType: "video/mp4", upsert: true });

        if (!uploadError) {
          const { data: publicUrl } = adminClient.storage.from("ai-images").getPublicUrl(fileName);
          return new Response(JSON.stringify({
            video_url: publicUrl.publicUrl,
            heygen_url: videoUrl,
            video_id: videoId,
            duration: result.duration,
            stored: true,
          }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
        }
        console.error("Storage upload error:", uploadError);
      }
    } catch (storeErr) {
      console.error("Failed to store HeyGen video:", storeErr);
    }

    return new Response(JSON.stringify({
      video_url: videoUrl, video_id: videoId, duration: result.duration, stored: false,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("heygen-avatar error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
