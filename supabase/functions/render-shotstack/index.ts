import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SHOTSTACK_API = "https://api.shotstack.io/v1";

interface TimelineClip {
  asset: {
    type: string;
    src?: string;
    text?: string;
    html?: string;
    width?: number;
    height?: number;
    style?: string;
    position?: string;
    [key: string]: unknown;
  };
  start: number;
  length: number | "auto";
  transition?: { in?: string; out?: string };
  fit?: string;
  effect?: string;
  [key: string]: unknown;
}

interface TimelineTrack {
  clips: TimelineClip[];
}

interface RenderRequest {
  // Simple mode: image slideshow
  images?: string[];
  clip_duration?: number;
  transition?: string;
  soundtrack_url?: string;
  // Text overlays
  text_overlays?: {
    text: string;
    position: string;
    start: number;
    length: number;
    size: string;
    color: string;
    font?: string;
    animation?: string;
  }[];
  // Full timeline mode
  timeline?: {
    tracks: TimelineTrack[];
    soundtrack?: { src: string; effect?: string; volume?: number };
    background?: string;
    fonts?: { src: string }[];
  };
  // Output settings
  resolution?: string;
  format?: string;
  fps?: number;
  aspect_ratio?: string;
}

function buildTimeline(req: RenderRequest) {
  // If full timeline is provided, use it directly
  if (req.timeline) {
    return req.timeline;
  }

  // Simple mode: build from images array
  const images = req.images || [];
  const clipDuration = req.clip_duration || 3;
  const transition = req.transition || "fade";

  const clips: TimelineClip[] = images.map((src, i) => ({
    asset: { type: "image", src },
    start: i * clipDuration,
    length: clipDuration,
    fit: "cover",
    transition: {
      in: i > 0 ? transition : undefined,
      out: i < images.length - 1 ? transition : undefined,
    },
  }));

  const tracks: TimelineTrack[] = [{ clips }];

  // Add text overlays as a separate track on top
  if (req.text_overlays && req.text_overlays.length > 0) {
    const sizeMap: Record<string, number> = { small: 28, medium: 42, large: 64 };
    const usedFonts = new Set<string>();
    const textClips: TimelineClip[] = req.text_overlays.map((overlay) => {
      const fontSize = sizeMap[overlay.size] || 42;
      const fontFamily = overlay.font || "Montserrat";
      usedFonts.add(fontFamily);
      const yPos = overlay.position === "top" ? "top" : overlay.position === "bottom" ? "bottom" : "center";
      const padding = overlay.position === "bottom" ? "padding-bottom: 40px;" : overlay.position === "top" ? "padding-top: 40px;" : "";
      const bgStyle = overlay.position === "bottom"
        ? "background: linear-gradient(transparent, rgba(0,0,0,0.7)); padding: 30px 40px 50px;"
        : "";

      // Map animation type to Shotstack transition effects
      const animTransitionMap: Record<string, { in?: string; out?: string }> = {
        fade: { in: "fade", out: "fade" },
        slideUp: { in: "slideUp", out: "slideDown" },
        slideDown: { in: "slideDown", out: "slideUp" },
        slideLeft: { in: "slideLeft", out: "slideRight" },
        slideRight: { in: "slideRight", out: "slideLeft" },
        zoom: { in: "zoom", out: "fade" },
        typewriter: { in: "fade", out: "fade" },
        none: {},
      };
      const transition = animTransitionMap[overlay.animation || "fade"] || animTransitionMap.fade;

      return {
        asset: {
          type: "html",
          html: `<p style="font-family: '${fontFamily}', Arial, sans-serif; font-size: ${fontSize}px; color: ${overlay.color}; text-align: center; text-shadow: 2px 2px 8px rgba(0,0,0,0.8); ${padding} ${bgStyle}">${overlay.text}</p>`,
          width: 1280,
          height: overlay.position === "center" ? 200 : 140,
        },
        start: overlay.start,
        length: overlay.length,
        position: yPos,
        transition,
      } as TimelineClip;
    });

    // Text track goes first (rendered on top)
    tracks.unshift({ clips: textClips });
  }

  // Build Google Fonts array from used fonts
  const fontsArray = req.text_overlays
    ? [...new Set(req.text_overlays.map((o) => o.font || "Montserrat"))].map(
        (f) => ({ src: `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f)}:wght@400;700&display=swap` })
      )
    : [];

  const timeline: any = {
    background: "#000000",
    tracks,
    ...(fontsArray.length > 0 && { fonts: fontsArray }),
  };

  if (req.soundtrack_url) {
    timeline.soundtrack = { src: req.soundtrack_url, effect: "fadeInFadeOut" };
  }

  return timeline;
}

function mapResolution(res?: string) {
  const map: Record<string, { width: number; height: number }> = {
    "sd": { width: 1024, height: 576 },
    "hd": { width: 1280, height: 720 },
    "1080": { width: 1920, height: 1080 },
  };
  return map[res || "hd"] || map["hd"];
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
      throw new Error(data.response?.error || "Shotstack render failed");
    }

    // Poll every 5 seconds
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
    const body: RenderRequest = await req.json();

    const SHOTSTACK_API_KEY = Deno.env.get("SHOTSTACK_API_KEY");
    if (!SHOTSTACK_API_KEY) {
      throw new Error("SHOTSTACK_API_KEY is not configured");
    }

    // Validate input
    if (!body.timeline && (!body.images || body.images.length === 0)) {
      return new Response(
        JSON.stringify({ error: "Provide either 'timeline' (full editing) or 'images' (slideshow mode)" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const timeline = buildTimeline(body);
    const size = mapResolution(body.resolution);

    const renderPayload = {
      timeline,
      output: {
        format: body.format || "mp4",
        resolution: body.resolution || "hd",
        size,
        fps: body.fps || 25,
        aspectRatio: body.aspect_ratio || "16:9",
      },
    };

    console.log("Submitting Shotstack render:", JSON.stringify(renderPayload).substring(0, 500));

    // Submit render
    const createRes = await fetch(`${SHOTSTACK_API}/render`, {
      method: "POST",
      headers: {
        "x-api-key": SHOTSTACK_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(renderPayload),
    });

    if (!createRes.ok) {
      const errText = await createRes.text();
      console.error("Shotstack create error:", createRes.status, errText);

      if (createRes.status === 401 || createRes.status === 403) {
        return new Response(
          JSON.stringify({ error: "Invalid Shotstack API key. Check your credentials." }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`Shotstack API error: ${createRes.status} - ${errText}`);
    }

    const createData = await createRes.json();
    const renderId = createData?.response?.id;
    if (!renderId) {
      throw new Error("No render ID returned from Shotstack");
    }

    console.log(`Shotstack render submitted: ${renderId}, polling...`);

    // Poll until complete
    const result = await pollRender(renderId, SHOTSTACK_API_KEY);
    const videoUrl = result.url;

    if (!videoUrl) {
      throw new Error("No video URL returned from Shotstack");
    }

    // Download and store in Supabase for persistence
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceKey);

    try {
      const videoRes = await fetch(videoUrl);
      if (videoRes.ok) {
        const videoBytes = new Uint8Array(await videoRes.arrayBuffer());
        const fileName = `shotstack-${crypto.randomUUID()}.mp4`;

        const { error: uploadError } = await adminClient.storage
          .from("ai-images")
          .upload(fileName, videoBytes, {
            contentType: "video/mp4",
            upsert: false,
          });

        if (!uploadError) {
          const { data: publicUrl } = adminClient.storage.from("ai-images").getPublicUrl(fileName);

          return new Response(
            JSON.stringify({
              video_url: publicUrl.publicUrl,
              shotstack_url: videoUrl,
              render_id: renderId,
              type: "video",
              engine: "shotstack",
              stored: true,
            }),
            { headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        console.error("Storage upload error:", uploadError);
      }
    } catch (storeErr) {
      console.error("Failed to store Shotstack video:", storeErr);
    }

    // Fallback: return Shotstack URL directly
    return new Response(
      JSON.stringify({
        video_url: videoUrl,
        render_id: renderId,
        type: "video",
        engine: "shotstack",
        stored: false,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("render-shotstack error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
