import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const falKey = Deno.env.get("FAL_KEY");

async function generateThumbnail(prompt: string): Promise<string | null> {
  if (!falKey) return null;
  try {
    const res = await fetch("https://queue.fal.run/fal-ai/flux/dev", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Key ${falKey}` },
      body: JSON.stringify({ prompt, image_size: { width: 1080, height: 1920 }, num_images: 1 }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.images?.[0]?.url || null;
  } catch { return null; }
}

async function generateVideoFromImage(imageUrl: string, prompt: string): Promise<string | null> {
  if (!falKey) return null;
  try {
    // Submit video generation job using FAL's image-to-video (Kling)
    const submitRes = await fetch("https://queue.fal.run/fal-ai/kling-video/v1/standard/image-to-video", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Key ${falKey}` },
      body: JSON.stringify({
        prompt: prompt,
        image_url: imageUrl,
        duration: "5",
        aspect_ratio: "9:16",
      }),
    });

    if (!submitRes.ok) {
      const errText = await submitRes.text();
      console.error("FAL video submit failed:", submitRes.status, errText);
      return null;
    }

    const submitData = await submitRes.json();
    console.log("FAL video submit response:", JSON.stringify(submitData));

    // If response has video directly (sync mode)
    if (submitData?.video?.url) return submitData.video.url;

    // If queued, poll for result
    const requestId = submitData?.request_id;
    if (!requestId) {
      console.error("No request_id in FAL response");
      return null;
    }

    // Poll for completion (max 5 minutes)
    const statusUrl = `https://queue.fal.run/fal-ai/kling-video/v1/standard/image-to-video/requests/${requestId}/status`;
    const resultUrl = `https://queue.fal.run/fal-ai/kling-video/v1/standard/image-to-video/requests/${requestId}`;

    for (let i = 0; i < 60; i++) {
      await new Promise((r) => setTimeout(r, 5000)); // Wait 5s between polls

      const statusRes = await fetch(statusUrl, {
        headers: { Authorization: `Key ${falKey}` },
      });
      if (!statusRes.ok) continue;

      const statusData = await statusRes.json();
      console.log(`FAL poll ${i + 1}:`, statusData.status);

      if (statusData.status === "COMPLETED") {
        // Fetch the result
        const resultRes = await fetch(resultUrl, {
          headers: { Authorization: `Key ${falKey}` },
        });
        if (!resultRes.ok) return null;
        const resultData = await resultRes.json();
        return resultData?.video?.url || null;
      }

      if (statusData.status === "FAILED") {
        console.error("FAL video generation failed:", statusData);
        return null;
      }
    }

    console.error("FAL video generation timed out");
    return null;
  } catch (err) {
    console.error("Video generation error:", err);
    return null;
  }
}

async function uploadVideoToStorage(
  supabase: any,
  videoUrl: string,
  reelId: string,
): Promise<string | null> {
  try {
    const videoRes = await fetch(videoUrl);
    if (!videoRes.ok) return null;
    const videoBlob = await videoRes.blob();
    const videoBuffer = new Uint8Array(await videoBlob.arrayBuffer());

    const filePath = `reels/${reelId}.mp4`;
    const { error: uploadErr } = await supabase.storage
      .from("ai-images")
      .upload(filePath, videoBuffer, {
        contentType: "video/mp4",
        upsert: true,
      });

    if (uploadErr) {
      console.error("Storage upload error:", uploadErr);
      return null;
    }

    const { data: publicUrl } = supabase.storage
      .from("ai-images")
      .getPublicUrl(filePath);

    return publicUrl?.publicUrl || null;
  } catch (err) {
    console.error("Upload error:", err);
    return null;
  }
}

async function processReel(
  supabase: any,
  reelId: string,
  title: string,
  description: string,
  imagePrompt: string,
) {
  // Step 1: Generate thumbnail
  await supabase.from("video_reels").update({ status: "processing" }).eq("id", reelId);

  const thumbnailUrl = await generateThumbnail(imagePrompt);
  if (thumbnailUrl) {
    await supabase.from("video_reels").update({ thumbnail_url: thumbnailUrl }).eq("id", reelId);
  }

  // Step 2: Generate video from thumbnail
  if (thumbnailUrl && falKey) {
    const videoPrompt = `Subtle cinematic motion: slow zoom, gentle lighting shifts, floating particles. Motivational coaching aesthetic for "${title}". ${description || ""}`;
    const videoUrl = await generateVideoFromImage(thumbnailUrl, videoPrompt);

    if (videoUrl) {
      // Upload to Supabase storage for persistence
      const storedUrl = await uploadVideoToStorage(supabase, videoUrl, reelId);
      await supabase.from("video_reels").update({
        video_url: storedUrl || videoUrl,
        status: "ready",
        ai_prompt: imagePrompt,
      }).eq("id", reelId);
      return;
    }
  }

  // Fallback: mark ready with thumbnail only
  await supabase.from("video_reels").update({
    status: "ready",
    ai_prompt: imagePrompt,
  }).eq("id", reelId);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");

    const supabase = createClient(supabaseUrl, serviceKey);
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authErr } = await supabase.auth.getUser(token);
    if (authErr || !user) throw new Error("Unauthorized");

    const body = await req.json();
    const { reel_id, track_id, title, description, visual_style, platform, mode } = body;

    // Batch mode
    if (mode === "batch" && body.track_ids?.length) {
      const results = [];
      for (const tid of body.track_ids) {
        const { data: track } = await supabase
          .from("audio_tracks")
          .select("id, title, description, transcript, audio_url")
          .eq("id", tid)
          .single();

        if (!track) continue;

        const reelTitle = `${track.title} - Short`;
        const { data: reel, error: insertErr } = await supabase
          .from("video_reels")
          .insert({
            audio_track_id: track.id,
            title: reelTitle,
            description: track.description || "",
            platform: platform || "all",
            visual_style: visual_style || "hybrid",
            status: "processing",
          })
          .select("id")
          .single();

        if (insertErr) {
          results.push({ track_id: tid, error: insertErr.message });
          continue;
        }

        const imagePrompt = `Cinematic vertical 9:16 thumbnail for a motivational reel titled "${track.title}". Dark navy background with golden accents, professional coaching aesthetic, dramatic lighting, no text overlay.`;

        // Process async (don't await - let it run in background)
        processReel(supabase, reel!.id, reelTitle, track.description || "", imagePrompt).catch(
          (err) => {
            console.error(`Batch reel ${reel!.id} failed:`, err);
            supabase.from("video_reels").update({
              status: "failed",
              error_message: err.message,
            }).eq("id", reel!.id);
          }
        );

        results.push({ track_id: tid, reel_id: reel!.id, status: "processing" });
      }

      return new Response(JSON.stringify({ success: true, results }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Single track mode
    const { data: track } = await supabase
      .from("audio_tracks")
      .select("id, title, description, transcript, audio_url")
      .eq("id", track_id)
      .single();

    if (!track) throw new Error("Track not found");

    const imagePrompt = `Cinematic vertical 9:16 visual for a motivational reel titled "${title || track.title}". ${description || track.description || ""}. Dark navy background with golden accents, professional coaching aesthetic, dramatic lighting, photorealistic, no text.`;

    // Start processing (respond immediately, process in background)
    processReel(supabase, reel_id, title || track.title, description || track.description || "", imagePrompt).catch(
      (err) => {
        console.error(`Reel ${reel_id} failed:`, err);
        supabase.from("video_reels").update({
          status: "failed",
          error_message: err.message,
        }).eq("id", reel_id);
      }
    );

    return new Response(JSON.stringify({ success: true, reel_id, status: "processing" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
