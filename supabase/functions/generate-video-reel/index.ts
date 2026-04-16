import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const falKey = Deno.env.get("FAL_KEY");
const replicateApiToken = Deno.env.get("REPLICATE_API_TOKEN");
const REPLICATE_API = "https://api.replicate.com/v1";
const FAL_IMAGE_MODEL = "fal-ai/flux/dev";

type ReelRequestBody = {
  reel_id?: string;
  track_id?: string;
  title?: string;
  description?: string;
  visual_style?: string;
  platform?: string;
  mode?: "batch";
  track_ids?: string[];
};

type AudioTrack = {
  id: string;
  title: string;
  description: string | null;
  transcript: string | null;
  audio_url: string | null;
  cover_image_url?: string | null;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function extractFalImageUrl(payload: any): string | null {
  return (
    payload?.images?.[0]?.url ||
    payload?.image?.url ||
    payload?.data?.images?.[0]?.url ||
    payload?.result?.images?.[0]?.url ||
    payload?.response?.images?.[0]?.url ||
    null
  );
}

function extractVideoUrl(payload: any): string | null {
  return typeof payload?.output === "string"
    ? payload.output
    : Array.isArray(payload?.output)
      ? payload.output[0]
      : payload?.output?.url || payload?.video?.url || payload?.response?.video?.url || null;
}

function getFileExtension(contentType: string | null, fallback: string) {
  const normalized = contentType?.toLowerCase() || "";

  if (normalized.includes("png")) return "png";
  if (normalized.includes("jpeg") || normalized.includes("jpg")) return "jpg";
  if (normalized.includes("webp")) return "webp";
  if (normalized.includes("mp4")) return "mp4";
  if (normalized.includes("quicktime")) return "mov";

  return fallback;
}

async function pollFalResult(requestId: string, apiKey: string, maxWaitMs = 180000): Promise<any> {
  const statusUrl = `https://queue.fal.run/${FAL_IMAGE_MODEL}/requests/${requestId}/status`;
  const resultUrl = `https://queue.fal.run/${FAL_IMAGE_MODEL}/requests/${requestId}`;
  const start = Date.now();

  while (Date.now() - start < maxWaitMs) {
    const statusRes = await fetch(statusUrl, {
      headers: { Authorization: `Key ${apiKey}` },
    });

    if (!statusRes.ok) {
      throw new Error(`FAL status check failed with ${statusRes.status}`);
    }

    const statusData = await statusRes.json();
    const status = statusData?.status;

    if (status === "COMPLETED") {
      const resultRes = await fetch(resultUrl, {
        headers: { Authorization: `Key ${apiKey}` },
      });

      if (!resultRes.ok) {
        throw new Error(`FAL result fetch failed with ${resultRes.status}`);
      }

      return await resultRes.json();
    }

    if (status === "FAILED") {
      throw new Error(statusData?.error || "Thumbnail generation failed");
    }

    await sleep(3000);
  }

  throw new Error("Thumbnail generation timed out");
}

async function generateThumbnail(prompt: string, apiKey: string): Promise<string> {
  const submitRes = await fetch(`https://queue.fal.run/${FAL_IMAGE_MODEL}`, {
    method: "POST",
    headers: {
      Authorization: `Key ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prompt,
      image_size: { width: 1080, height: 1920 },
      num_images: 1,
    }),
  });

  if (!submitRes.ok) {
    const errorBody = await submitRes.text();
    throw new Error(`Thumbnail submit failed [${submitRes.status}]: ${errorBody}`);
  }

  const submitData = await submitRes.json();
  const immediateUrl = extractFalImageUrl(submitData);
  if (immediateUrl) return immediateUrl;

  if (!submitData?.request_id) {
    throw new Error("No thumbnail request id returned from FAL");
  }

  const result = await pollFalResult(submitData.request_id, apiKey);
  const imageUrl = extractFalImageUrl(result);

  if (!imageUrl) {
    throw new Error("No thumbnail image URL returned from FAL");
  }

  return imageUrl;
}

async function pollPrediction(predictionId: string, token: string, maxWaitMs = 180000): Promise<any> {
  const start = Date.now();

  while (Date.now() - start < maxWaitMs) {
    const res = await fetch(`${REPLICATE_API}/predictions/${predictionId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      throw new Error(`Replicate poll failed with ${res.status}`);
    }

    const data = await res.json();

    if (data.status === "succeeded") return data;
    if (data.status === "failed" || data.status === "canceled") {
      throw new Error(data.error || "Video generation failed");
    }

    await sleep(3000);
  }

  throw new Error("Video generation timed out after 3 minutes");
}

async function generateVideoClip(prompt: string, sourceImageUrl: string, token: string) {
  const createRes = await fetch(`${REPLICATE_API}/models/luma/ray-2-720p/predictions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      input: {
        prompt,
        start_image_url: sourceImageUrl,
        aspect_ratio: "9:16",
        duration: 5,
        loop: false,
      },
    }),
  });

  if (!createRes.ok) {
    const errorBody = await createRes.text();
    throw new Error(`Replicate submit failed [${createRes.status}]: ${errorBody}`);
  }

  const prediction = await createRes.json();
  const result = await pollPrediction(prediction.id, token);
  const videoUrl = extractVideoUrl(result);

  if (!videoUrl) {
    throw new Error("Replicate returned no video URL");
  }

  return { videoUrl, predictionId: prediction.id };
}

async function uploadRemoteFile(
  adminClient: any,
  sourceUrl: string,
  basePath: string,
  fallbackExt: string,
  fallbackContentType: string,
) {
  const assetRes = await fetch(sourceUrl);

  if (!assetRes.ok) {
    throw new Error(`Could not download generated asset [${assetRes.status}]`);
  }

  const bytes = new Uint8Array(await assetRes.arrayBuffer());
  const contentType = assetRes.headers.get("content-type") || fallbackContentType;
  const extension = getFileExtension(contentType, fallbackExt);
  const storagePath = `${basePath}.${extension}`;

  const { error: uploadError } = await adminClient.storage
    .from("ai-images")
    .upload(storagePath, bytes, {
      contentType,
      upsert: true,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data: publicUrl } = adminClient.storage.from("ai-images").getPublicUrl(storagePath);
  return publicUrl.publicUrl;
}

function buildImagePrompt(track: AudioTrack, title: string, description: string, visualStyle: string) {
  const styleDescription = visualStyle === "motion_graphics"
    ? "motion-graphics-inspired but photorealistic visual"
    : visualStyle === "ai_images"
      ? "photorealistic social media visual"
      : "hybrid photorealistic scene with subtle motion-graphics energy";

  const supportingText = [description, track.description || ""]
    .filter(Boolean)
    .join(" ")
    .trim();

  const transcriptSnippet = track.transcript?.trim()
    ? ` Context from the audio: ${track.transcript.slice(0, 500)}`
    : "";

  return `Cinematic vertical 9:16 ${styleDescription} for a motivational reel titled "${title}". ${supportingText}.${transcriptSnippet} Dark navy background with golden accents, professional coaching aesthetic, dramatic lighting, high contrast, photorealistic, no text, no captions, no logos.`;
}

function buildVideoPrompt(track: AudioTrack, title: string, description: string) {
  const supportingText = [description, track.description || ""]
    .filter(Boolean)
    .join(" ")
    .trim();

  return `Animate this still image into a premium vertical social reel for "${title}". ${supportingText}. Slow cinematic camera push, subtle parallax, premium lighting changes, polished coaching energy, natural motion, photorealistic, no text, no captions, no logos, 9:16.`;
}

async function markReelFailure(adminClient: any, reelId: string, error: unknown) {
  const message = error instanceof Error ? error.message : "Unknown reel generation error";

  console.error(`generate-video-reel failed for ${reelId}:`, message);

  await adminClient
    .from("video_reels")
    .update({
      status: "failed",
      error_message: message,
    })
    .eq("id", reelId);
}

async function processReelJob(
  adminClient: any,
  input: {
    reelId: string;
    trackId: string;
    title?: string;
    description?: string;
    visualStyle?: string;
  },
) {
  const { reelId, trackId, title, description, visualStyle } = input;

  const { data: track, error: trackError } = await adminClient
    .from("audio_tracks")
    .select("id, title, description, transcript, audio_url, cover_image_url")
    .eq("id", trackId)
    .single();

  if (trackError || !track) {
    throw new Error("Track not found");
  }

  const reelTitle = title?.trim() || `${track.title} - Reel`;
  const reelDescription = description?.trim() || track.description?.trim() || "";
  const reelVisualStyle = visualStyle || "hybrid";

  const imagePrompt = buildImagePrompt(track as AudioTrack, reelTitle, reelDescription, reelVisualStyle);
  let thumbnailSourceUrl = (track as AudioTrack).cover_image_url || null;

  if (!thumbnailSourceUrl) {
    if (!falKey) {
      throw new Error("FAL_KEY is not configured");
    }

    thumbnailSourceUrl = await generateThumbnail(imagePrompt, falKey);
  }

  const storedThumbnailUrl = await uploadRemoteFile(
    adminClient,
    thumbnailSourceUrl,
    `video-reels/${reelId}/thumbnail`,
    "png",
    "image/png",
  );

  if (!replicateApiToken) {
    throw new Error("REPLICATE_API_TOKEN is not configured");
  }

  const videoPrompt = buildVideoPrompt(track as AudioTrack, reelTitle, reelDescription);
  const { videoUrl, predictionId } = await generateVideoClip(videoPrompt, storedThumbnailUrl, replicateApiToken);

  const storedVideoUrl = await uploadRemoteFile(
    adminClient,
    videoUrl,
    `video-reels/${reelId}/video`,
    "mp4",
    "video/mp4",
  );

  const { error: updateError } = await adminClient
    .from("video_reels")
    .update({
      title: reelTitle,
      description: reelDescription,
      thumbnail_url: storedThumbnailUrl,
      video_url: storedVideoUrl,
      status: "ready",
      ai_prompt: `IMAGE PROMPT:\n${imagePrompt}\n\nVIDEO PROMPT:\n${videoPrompt}`,
      error_message: null,
    })
    .eq("id", reelId);

  if (updateError) {
    throw updateError;
  }

  console.log(`generate-video-reel completed for ${reelId} with prediction ${predictionId}`);
}

function runInBackground(task: Promise<unknown>) {
  const runtime = (globalThis as {
    EdgeRuntime?: {
      waitUntil?: (promise: Promise<unknown>) => void;
    };
  }).EdgeRuntime;

  if (runtime?.waitUntil) {
    runtime.waitUntil(task);
    return;
  }

  task.catch((error) => {
    console.error("Background task failed:", error);
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");

    const supabase = createClient(supabaseUrl, serviceKey);
    const token = authHeader.replace("Bearer ", "");
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser(token);

    if (authErr || !user) throw new Error("Unauthorized");

    const body = await req.json() as ReelRequestBody;
    const { reel_id, track_id, title, description, visual_style, platform, mode } = body;

    if (mode === "batch" && body.track_ids?.length) {
      const results: Array<{ track_id: string; reel_id?: string; status?: string; error?: string }> = [];
      const jobs: Array<{ reelId: string; trackId: string; title?: string; description?: string; visualStyle?: string }> = [];

      for (const tid of body.track_ids) {
        const { data: track, error: trackError } = await supabase
          .from("audio_tracks")
          .select("id, title, description")
          .eq("id", tid)
          .single();

        if (trackError || !track) {
          results.push({ track_id: tid, error: "Track not found" });
          continue;
        }

        const reelTitle = `${track.title} - Reel`;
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

        if (insertErr || !reel) {
          results.push({ track_id: tid, error: insertErr?.message || "Could not create reel" });
          continue;
        }

        jobs.push({
          reelId: reel.id,
          trackId: tid,
          title: reelTitle,
          description: track.description || "",
          visualStyle: visual_style || "hybrid",
        });
        results.push({ track_id: tid, reel_id: reel.id, status: "processing" });
      }

      runInBackground((async () => {
        for (const job of jobs) {
          try {
            await processReelJob(supabase, job);
          } catch (error) {
            await markReelFailure(supabase, job.reelId, error);
          }
        }
      })());

      return new Response(JSON.stringify({ success: true, results, status: "processing" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!reel_id || !track_id) {
      throw new Error("reel_id and track_id are required");
    }

    await supabase
      .from("video_reels")
      .update({ status: "processing", error_message: null })
      .eq("id", reel_id);

    runInBackground(
      processReelJob(supabase, {
        reelId: reel_id,
        trackId: track_id,
        title,
        description,
        visualStyle: visual_style,
      }).catch((error) => markReelFailure(supabase, reel_id, error)),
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
