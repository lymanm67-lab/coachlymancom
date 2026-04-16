import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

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

    // Map aspect ratio
    const arMap: Record<string, string> = {
      "9:16": "9:16",
      "16:9": "16:9",
      "1:1": "1:1",
    };
    const ar = arMap[aspect_ratio] || "9:16";

    console.log(`Generating baby video for episode ${episode_id}, aspect_ratio: ${ar}`);

    // Call Lovable AI video generation
    const videoRes = await fetch("https://api.lovable.dev/v1/videos/generate", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt,
        aspect_ratio: ar,
        duration: 5,
        resolution: "1080p",
        ...(baby_image_url ? { starting_frame_url: baby_image_url } : {}),
      }),
    });

    if (!videoRes.ok) {
      const errText = await videoRes.text();
      console.error("Video generation API error:", videoRes.status, errText);
      
      await supabase.from("baby_podcast_episodes").update({
        status: "failed",
        hedra_status: "failed",
      }).eq("id", episode_id);

      throw new Error(`Video generation failed: ${errText}`);
    }

    const videoData = await videoRes.json();
    const videoUrl = videoData.url || videoData.video_url || videoData.output_url;

    if (!videoUrl) {
      console.log("Video generation response:", JSON.stringify(videoData));
      
      // If async (job-based), store job ID and return
      if (videoData.id || videoData.job_id) {
        await supabase.from("baby_podcast_episodes").update({
          hedra_generation_id: videoData.id || videoData.job_id,
          hedra_status: "processing",
          status: "generating",
        }).eq("id", episode_id);

        return new Response(JSON.stringify({
          status: "processing",
          job_id: videoData.id || videoData.job_id,
          message: "Baby video generation started",
        }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      throw new Error("No video URL in response");
    }

    // Download video and store in Supabase storage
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

    // Update episode with video URL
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
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
