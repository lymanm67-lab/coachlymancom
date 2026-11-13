import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SHOTSTACK_API = "https://api.shotstack.io/edit/v1";

interface ComposeRequest {
  audio_url: string;
  video_clips: string[]; // URLs to video clips (AI-generated + loops)
  funnel_slug: string;
  audio_duration_seconds?: number;
}

/**
 * Builds Shotstack timeline JSON:
 * - Distributes video clips evenly across the audio duration
 * - Loops clips if needed to fill the full duration
 * - Adds audio as soundtrack
 */
function buildTimeline(videoClips: string[], audioUrl: string, totalDuration: number) {
  // Calculate how long each clip should play
  // We'll cycle through clips to fill the duration
  const clipBaseDuration = 5; // Each AI clip is ~5s
  const clips: any[] = [];
  let currentTime = 0;

  while (currentTime < totalDuration) {
    const clipIndex = clips.length % videoClips.length;
    const remaining = totalDuration - currentTime;
    const clipLength = Math.min(clipBaseDuration, remaining);

    if (clipLength < 0.5) break; // Skip tiny remainders

    clips.push({
      asset: {
        type: "video",
        src: videoClips[clipIndex],
        volume: 0, // Mute original video audio
      },
      start: currentTime,
      length: clipLength,
      ...(currentTime > 0 || currentTime + clipLength < totalDuration
        ? {
            transition: {
              ...(currentTime > 0 ? { in: "fade" } : {}),
              ...(currentTime + clipLength < totalDuration ? { out: "fade" } : {}),
            },
          }
        : {}),
      fit: "contain", // Preserve aspect ratio — no stretching
    });

    currentTime += clipLength;
  }

  return {
    timeline: {
      soundtrack: {
        src: audioUrl,
        effect: "fadeOut",
      },
      background: "#000000",
      tracks: [
        {
          clips,
        },
      ],
    },
    output: {
      format: "mp4",
      resolution: "hd", // 1280x720
      fps: 25,
      quality: "high",
    },
  };
}

async function pollRender(renderId: string, apiKey: string, maxWaitMs = 300000): Promise<any> {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    const res = await fetch(`${SHOTSTACK_API}/render/${renderId}`, {
      headers: { "x-api-key": apiKey },
    });
    const data = await res.json();
    const status = data?.response?.status;

    if (status === "done") return data.response;
    if (status === "failed") {
      throw new Error(data?.response?.error || "Shotstack render failed");
    }

    await new Promise((r) => setTimeout(r, 5000));
  }
  throw new Error("Shotstack render timed out after 5 minutes");
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const { audio_url, video_clips, funnel_slug, audio_duration_seconds, async: asyncMode }: ComposeRequest & { async?: boolean } = await req.json();

    if (!audio_url || !video_clips?.length || !funnel_slug) {
      return new Response(
        JSON.stringify({ error: "audio_url, video_clips[], and funnel_slug are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const SHOTSTACK_API_KEY = Deno.env.get("SHOTSTACK_API_KEY");
    if (!SHOTSTACK_API_KEY) throw new Error("SHOTSTACK_API_KEY not configured");

    // If duration not provided, fetch audio to determine it (fallback: 120s)
    const totalDuration = audio_duration_seconds || 120;

    console.log(`Composing VSL for ${funnel_slug}: ${video_clips.length} clips, ${totalDuration}s audio`);

    const editPayload = buildTimeline(video_clips, audio_url, totalDuration);

    // Submit render
    const renderRes = await fetch(`${SHOTSTACK_API}/render`, {
      method: "POST",
      headers: {
        "x-api-key": SHOTSTACK_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(editPayload),
    });

    if (!renderRes.ok) {
      const errText = await renderRes.text();
      console.error("Shotstack render submit error:", renderRes.status, errText);
      throw new Error(`Shotstack API error: ${renderRes.status} - ${errText}`);
    }

    const renderData = await renderRes.json();
    const renderId = renderData?.response?.id;
    if (!renderId) throw new Error("No render ID returned from Shotstack");

    console.log(`Shotstack render queued: ${renderId}`);

    // If async mode, return immediately with render ID
    if (asyncMode) {
      return new Response(
        JSON.stringify({ render_id: renderId, status: "queued", message: "Use GET /render/{id} to check status" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Polling for completion...`);

    // Poll for completion
    const result = await pollRender(renderId, SHOTSTACK_API_KEY);
    const composedUrl = result.url;

    if (!composedUrl) {
      throw new Error("No output URL from Shotstack render");
    }

    console.log(`Render complete: ${composedUrl}`);

    // Download and store in Supabase storage
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceKey);

    try {
      const videoRes = await fetch(composedUrl);
      if (videoRes.ok) {
        const videoBytes = new Uint8Array(await videoRes.arrayBuffer());
        const fileName = `vsl-composed/${funnel_slug}-vsl-final.mp4`;

        const { error: uploadError } = await adminClient.storage
          .from("ai-images")
          .upload(fileName, videoBytes, {
            contentType: "video/mp4",
            upsert: true,
          });

        if (!uploadError) {
          const { data: publicUrl } = adminClient.storage.from("ai-images").getPublicUrl(fileName);

          // Update funnel record
          await adminClient
            .from("funnels")
            .update({ video_url: publicUrl.publicUrl, vsl_audio_url: null }) // Combined now, no separate audio
            .eq("slug", funnel_slug);

          return new Response(
            JSON.stringify({
              video_url: publicUrl.publicUrl,
              shotstack_url: composedUrl,
              render_id: renderId,
              duration: totalDuration,
              clips_used: video_clips.length,
              stored: true,
            }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        console.error("Storage upload error:", uploadError);
      }
    } catch (storeErr) {
      console.error("Failed to store composed video:", storeErr);
    }

    // Fallback: return Shotstack URL
    return new Response(
      JSON.stringify({
        video_url: composedUrl,
        render_id: renderId,
        duration: totalDuration,
        clips_used: video_clips.length,
        stored: false,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("compose-vsl error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
