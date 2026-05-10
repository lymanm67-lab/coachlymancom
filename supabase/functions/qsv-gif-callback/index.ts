import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Shotstack callback handler. Downloads the rendered GIF and updates the video row.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const url = new URL(req.url);
    const videoIdFromQuery = url.searchParams.get("video_id");

    let body: any = {};
    try { body = await req.json(); } catch { /* allow empty body for manual probes */ }

    const renderId: string | undefined = body?.id || body?.response?.id;
    const status: string | undefined = body?.status || body?.response?.status;
    const gifUrl: string | undefined = body?.url || body?.response?.url;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Locate the video row
    let videoQuery = supabase.from("quick_send_videos").select("id, slug, owner_id");
    if (videoIdFromQuery) videoQuery = videoQuery.eq("id", videoIdFromQuery);
    else if (renderId) videoQuery = videoQuery.eq("gif_render_id", renderId);
    else {
      return new Response(JSON.stringify({ error: "no identifier" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { data: video, error: vErr } = await videoQuery.maybeSingle();
    if (vErr || !video) {
      console.warn("video row not found", { videoIdFromQuery, renderId, vErr });
      return new Response(JSON.stringify({ ok: true, skipped: "video not found" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (status && status !== "done") {
      if (status === "failed") {
        await supabase.from("quick_send_videos")
          .update({ processing_status: "gif_failed" }).eq("id", video.id);
      }
      return new Response(JSON.stringify({ ok: true, status }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!gifUrl) {
      return new Response(JSON.stringify({ ok: true, skipped: "no url yet" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Download GIF from Shotstack
    const gifRes = await fetch(gifUrl);
    if (!gifRes.ok) throw new Error(`failed to download gif: ${gifRes.status}`);
    const gifBytes = new Uint8Array(await gifRes.arrayBuffer());

    const path = `${video.owner_id}/${video.slug}/preview.gif`;
    const { error: upErr } = await supabase.storage.from("quick-send")
      .upload(path, gifBytes, { contentType: "image/gif", cacheControl: "3600", upsert: true });
    if (upErr) throw upErr;

    const { data: pub } = supabase.storage.from("quick-send").getPublicUrl(path);

    await supabase.from("quick_send_videos").update({
      gif_preview_url: pub.publicUrl,
      processing_status: "ready",
    }).eq("id", video.id);

    return new Response(JSON.stringify({ ok: true, gif_url: pub.publicUrl }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("qsv-gif-callback error", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
