import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const HEDRA_BASE = "https://api.hedra.com/web-app/public";
// Hedra's latest avatar model for video generation with lip-sync and natural motion
const HEDRA_AVATAR_MODEL = "26f0fc66-152b-40ab-abed-76c43df99bc8";

/**
 * Build a rich text prompt for Hedra's video foundation model.
 * Hedra uses this to control physics, motion quality, facial expressions,
 * and lip-sync precision.
 */
function buildAvatarPrompt(opts: {
  motionStyle?: string;
  expression?: string;
  setting?: string;
  characterNote?: string;
}): string {
  const {
    motionStyle = "natural",
    expression = "engaging",
    setting = "podcast_desk",
    characterNote = "",
  } = opts;

  const motionDescriptions: Record<string, string> = {
    natural: "Natural, fluid head and body movements with subtle weight shifts and realistic physics. Smooth transitions between poses.",
    energetic: "Energetic, animated movements with expressive hand gestures and lively head tilts. High energy body language with bouncy personality.",
    calm: "Calm, gentle swaying with minimal but purposeful micro-movements. Serene and composed posture with soft breathing motion.",
    dramatic: "Dramatic, cinematic movements with slow deliberate head turns and powerful pauses. Bold gestures with theatrical timing.",
  };

  const expressionDescriptions: Record<string, string> = {
    engaging: "Wide-eyed, engaging expressions with natural blinks, eyebrow raises for emphasis, and genuine smile transitions that match speech rhythm.",
    serious: "Thoughtful, focused expressions with subtle brow movements, steady gaze, and purposeful nods that convey authority and wisdom.",
    playful: "Playful, mischievous expressions with squinting giggles, surprised gasps, exaggerated eye rolls, and cheeky grins.",
    emotional: "Emotionally rich expressions with genuine surprise, deep concern, warm pride, and spontaneous laughter. Full range of micro-expressions.",
  };

  const settingDescriptions: Record<string, string> = {
    podcast_desk: "Seated at a mini podcast desk with a microphone, clean background with soft studio lighting",
    living_room: "Sitting in a cozy living room with warm natural lighting and soft furnishings",
    outdoor: "In a bright outdoor setting with natural daylight and a softly blurred background",
    studio: "In a professional video studio with dramatic three-point lighting and a clean backdrop",
    greek_house: "Seated in a warmly lit fraternity/sorority chapter room with Greek letters and memorabilia visible",
  };

  const motion = motionDescriptions[motionStyle] || motionDescriptions.natural;
  const expr = expressionDescriptions[expression] || expressionDescriptions.engaging;
  const scene = settingDescriptions[setting] || settingDescriptions.podcast_desk;

  const charNote = characterNote?.trim()
    ? ` Character identity: ${characterNote}.`
    : "";

  return [
    `A cute baby speaking directly to the camera with precise, high-fidelity lip-sync that perfectly matches the audio rhythm, inflection, and timing.`,
    motion,
    expr,
    `${scene}.`,
    `Maintain exact character consistency throughout: same face, same outfit, same lighting, same skin tone from start to finish.`,
    `Photorealistic rendering with cinematic depth of field, natural skin texture, and accurate eye contact.`,
    `No text overlays, no watermarks, no artifacts.`,
    charNote,
  ].filter(Boolean).join(" ");
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const HEDRA_API_KEY = Deno.env.get("HEDRA_API_KEY");
    if (!HEDRA_API_KEY) throw new Error("HEDRA_API_KEY not configured");

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const body = await req.json();
    const {
      action,
      episode_id,
      audio_url,
      image_url,
      aspect_ratio = "9:16",
      resolution = "720p",
      motion_style = "natural",
      expression = "engaging",
      setting = "podcast_desk",
      character_note = "",
      generation_id,
    } = body;

    const apiHeaders = {
      "X-API-Key": HEDRA_API_KEY,
      "Content-Type": "application/json",
    };

    // ─── ACTION: generate ───────────────────────────────────────
    if (action === "generate") {
      if (!audio_url || !image_url) {
        return new Response(JSON.stringify({ error: "audio_url and image_url are required" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Step 1: Upload audio asset to Hedra
      console.log("Uploading audio asset to Hedra...");
      const audioAssetRes = await fetch(`${HEDRA_BASE}/assets`, {
        method: "POST", headers: apiHeaders,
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

      // Step 2: Upload image asset (character keyframe for consistency)
      console.log("Uploading character keyframe image to Hedra...");
      const imageAssetRes = await fetch(`${HEDRA_BASE}/assets`, {
        method: "POST", headers: apiHeaders,
        body: JSON.stringify({ name: "baby-character-keyframe.png", type: "image" }),
      });
      if (!imageAssetRes.ok) throw new Error(`Image asset create failed: ${await imageAssetRes.text()}`);
      const imageAsset = await imageAssetRes.json();

      const imageBlob = await fetch(image_url).then(r => r.arrayBuffer());
      const imageForm = new FormData();
      imageForm.append("file", new Blob([imageBlob], { type: "image/png" }), "character.png");

      const imageUploadRes = await fetch(`${HEDRA_BASE}/assets/${imageAsset.id}/upload`, {
        method: "POST",
        headers: { "X-API-Key": HEDRA_API_KEY },
        body: imageForm,
      });
      if (!imageUploadRes.ok) throw new Error(`Image upload failed: ${await imageUploadRes.text()}`);

      // Step 3: Generate avatar video with full motion + lip-sync params
      const textPrompt = buildAvatarPrompt({
        motionStyle: motion_style,
        expression,
        setting,
        characterNote: character_note,
      });

      console.log(`Starting Hedra avatar generation (motion: ${motion_style}, expression: ${expression}, setting: ${setting})...`);

      const genRes = await fetch(`${HEDRA_BASE}/generations`, {
        method: "POST", headers: apiHeaders,
        body: JSON.stringify({
          type: "video",
          ai_model_id: HEDRA_AVATAR_MODEL,
          start_keyframe_id: imageAsset.id,
          audio_id: audioAsset.id,
          generated_video_inputs: {
            text_prompt: textPrompt,
            aspect_ratio,
            resolution,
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
        message: "Baby avatar video generation started with lip-sync, natural motion, and character consistency",
        prompt_used: textPrompt,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ─── ACTION: check_status ───────────────────────────────────
    if (action === "check_status") {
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
        const assetRes = await fetch(`${HEDRA_BASE}/assets/${statusData.asset_id}`, {
          headers: { "X-API-Key": HEDRA_API_KEY },
        });

        if (assetRes.ok) {
          const assetData = await assetRes.json();
          const videoDownloadUrl = assetData.url || assetData.download_url;

          if (videoDownloadUrl) {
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

    // ─── ACTION: list_assets (pull images from Hedra library) ──
    if (action === "list_assets") {
      const assetType = body.asset_type || "image";

      const listRes = await fetch(`${HEDRA_BASE}/assets?type=${assetType}`, {
        headers: { "X-API-Key": HEDRA_API_KEY },
      });

      if (!listRes.ok) {
        const errText = await listRes.text();
        console.error("Hedra list_assets failed:", listRes.status, errText);
        throw new Error(`Failed to list Hedra assets: ${listRes.status}`);
      }

      const assets = await listRes.json();

      // Return asset list with download URLs
      const assetList = Array.isArray(assets)
        ? assets
        : Array.isArray(assets?.data)
          ? assets.data
          : Array.isArray(assets?.assets)
            ? assets.assets
            : [];

      return new Response(JSON.stringify({
        assets: assetList.map((a: any) => ({
          id: a.id,
          name: a.name || a.filename || "Untitled",
          url: a.url || a.download_url || null,
          type: a.type || assetType,
          created_at: a.created_at || null,
        })),
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // ─── ACTION: import_asset (download from Hedra into Supabase) ──
    if (action === "import_asset") {
      const { asset_id, asset_url, asset_name } = body;

      let downloadUrl = asset_url;

      // If we have an asset_id but no URL, fetch the asset details
      if (!downloadUrl && asset_id) {
        const assetRes = await fetch(`${HEDRA_BASE}/assets/${asset_id}`, {
          headers: { "X-API-Key": HEDRA_API_KEY },
        });
        if (!assetRes.ok) throw new Error(`Failed to fetch asset: ${await assetRes.text()}`);
        const assetData = await assetRes.json();
        downloadUrl = assetData.url || assetData.download_url;
      }

      if (!downloadUrl) throw new Error("No download URL for asset");

      // Download and store in Supabase baby-avatars folder
      const assetBlob = await fetch(downloadUrl).then(r => r.arrayBuffer());
      const safeName = (asset_name || `hedra-${asset_id || Date.now()}`).replace(/[^a-zA-Z0-9_.-]/g, "-");
      const ext = safeName.includes(".") ? "" : ".png";
      const storagePath = `baby-avatars/${safeName}${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("ai-images")
        .upload(storagePath, new Uint8Array(assetBlob), {
          contentType: "image/png",
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const { data: publicUrl } = supabase.storage.from("ai-images").getPublicUrl(storagePath);

      return new Response(JSON.stringify({
        success: true,
        url: publicUrl.publicUrl,
        path: storagePath,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ error: "Invalid action. Use 'generate', 'check_status', 'list_assets', or 'import_asset'" }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (e) {
    console.error("hedra-avatar error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
