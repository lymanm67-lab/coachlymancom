import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";
import { signCallback } from "../_shared/callbackSig.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const { video_id } = await req.json();
    if (!video_id || typeof video_id !== "string") {
      return new Response(JSON.stringify({ error: "video_id required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const SHOTSTACK_API_KEY = Deno.env.get("SHOTSTACK_API_KEY");
    if (!SHOTSTACK_API_KEY) throw new Error("SHOTSTACK_API_KEY not configured");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: video, error } = await supabase
      .from("quick_send_videos")
      .select("id, slug, video_url, mp4_url, duration_sec")
      .eq("id", video_id)
      .maybeSingle();

    if (error || !video) {
      return new Response(JSON.stringify({ error: "video not found" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const sourceUrl = video.mp4_url || video.video_url;
    if (!sourceUrl) {
      return new Response(JSON.stringify({ error: "no source video" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const clipLen = Math.min(3, Math.max(1, video.duration_sec || 3));
    const callbackSig = await signCallback("qsv-gif", video.id);
    const callbackUrl = `${Deno.env.get("SUPABASE_URL")}/functions/v1/qsv-gif-callback?video_id=${video.id}&sig=${callbackSig}`;

    const payload = {
      timeline: {
        tracks: [{
          clips: [{
            asset: { type: "video", src: sourceUrl, trim: 0 },
            start: 0,
            length: clipLen,
          }],
        }],
      },
      output: { format: "gif", fps: 12, size: { width: 480, height: 270 } },
      callback: callbackUrl,
    };

    const res = await fetch("https://api.shotstack.io/edit/v1/render", {
      method: "POST",
      headers: { "x-api-key": SHOTSTACK_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    const renderId = data?.response?.id;

    if (!renderId) {
      console.error("Shotstack submit failed", data);
      await supabase.from("quick_send_videos")
        .update({ processing_status: "gif_failed" })
        .eq("id", video.id);
      return new Response(JSON.stringify({ error: "shotstack submit failed", detail: data }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    await supabase.from("quick_send_videos")
      .update({ processing_status: "gif_processing", gif_render_id: renderId })
      .eq("id", video.id);

    return new Response(JSON.stringify({ ok: true, render_id: renderId }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("qsv-postprocess error", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
