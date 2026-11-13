import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function pad(n: number, w = 2) { return n.toString().padStart(w, "0"); }
function tsVtt(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const ms = Math.floor((sec - Math.floor(sec)) * 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)}.${pad(ms, 3)}`;
}

function segmentsToVtt(segments: Array<{ start: number; end: number; text: string }>) {
  const lines = ["WEBVTT", ""];
  for (const s of segments) {
    lines.push(`${tsVtt(s.start)} --> ${tsVtt(s.end)}`);
    lines.push((s.text || "").trim());
    lines.push("");
  }
  return lines.join("\n");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  // Signed-in video owners (or admins / internal jobs) only.
  const __auth = await requireAuth(req, { allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const { video_id } = await req.json();
    if (!video_id || typeof video_id !== "string") {
      return new Response(JSON.stringify({ error: "video_id required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
    if (!OPENAI_API_KEY) throw new Error("OPENAI_API_KEY not configured");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: video, error } = await supabase
      .from("quick_send_videos")
      .select("id, slug, owner_id, video_url, mp4_url")
      .eq("id", video_id)
      .maybeSingle();

    if (error || !video) {
      return new Response(JSON.stringify({ error: "video not found" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!__auth.viaInternalSecret && video.owner_id !== __auth.userId) {
      const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: __auth.userId, _role: "admin" });
      if (isAdmin !== true) {
        return new Response(JSON.stringify({ error: "video not found" }), {
          status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    const sourceUrl = video.mp4_url || video.video_url;
    if (!sourceUrl) {
      return new Response(JSON.stringify({ error: "no source video" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Download video bytes
    const dl = await fetch(sourceUrl);
    if (!dl.ok) throw new Error(`download failed: ${dl.status}`);
    const buf = await dl.arrayBuffer();
    const contentType = dl.headers.get("content-type") || "video/mp4";
    const ext = contentType.includes("webm") ? "webm" : "mp4";

    if (buf.byteLength > 25 * 1024 * 1024) {
      console.warn("video > 25MB, Whisper may reject");
    }

    const fd = new FormData();
    fd.append("file", new Blob([buf], { type: contentType }), `audio.${ext}`);
    fd.append("model", "whisper-1");
    fd.append("response_format", "verbose_json");
    fd.append("language", "en");

    const wr = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${OPENAI_API_KEY}` },
      body: fd,
    });

    if (!wr.ok) {
      const errTxt = await wr.text();
      console.error("whisper error", wr.status, errTxt);
      throw new Error(`whisper failed: ${wr.status}`);
    }

    const result = await wr.json();
    const text: string = result.text || "";
    const segments: Array<{ start: number; end: number; text: string }> = result.segments || [];
    const vtt = segments.length
      ? segmentsToVtt(segments)
      : `WEBVTT\n\n00:00:00.000 --> 00:00:30.000\n${text}\n`;

    const captionsPath = `${video.owner_id}/${video.slug}/captions.vtt`;
    const { error: upErr } = await supabase.storage.from("quick-send")
      .upload(captionsPath, new Blob([vtt], { type: "text/vtt" }), {
        contentType: "text/vtt", cacheControl: "3600", upsert: true,
      });
    if (upErr) throw upErr;

    const { data: pub } = supabase.storage.from("quick-send").getPublicUrl(captionsPath);

    const compactSegments = segments.map((s) => ({
      start: Number(s.start?.toFixed?.(2) ?? s.start),
      end: Number(s.end?.toFixed?.(2) ?? s.end),
      text: (s.text || "").trim(),
    }));

    // Generate short AI summary via Lovable AI Gateway (best-effort)
    let summary: string | null = null;
    const lovableKey = Deno.env.get("LOVABLE_API_KEY");
    const cleanText = text.trim();
    if (lovableKey && cleanText.length > 80) {
      try {
        const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${lovableKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-3-flash-preview",
            messages: [
              {
                role: "system",
                content:
                  "You summarize short videos for busy viewers. Output 2-4 tight sentences (max 60 words) capturing the core message and any call to action. No preamble, no markdown, no dashes.",
              },
              { role: "user", content: cleanText.slice(0, 8000) },
            ],
            temperature: 0.4,
          }),
        });
        if (aiRes.ok) {
          const aiJson = await aiRes.json();
          summary = aiJson?.choices?.[0]?.message?.content?.trim() || null;
        } else {
          console.warn("AI summary failed", aiRes.status, await aiRes.text());
        }
      } catch (e) {
        console.warn("AI summary error", e);
      }
    }

    await supabase.from("quick_send_videos").update({
      captions_url: pub.publicUrl,
      transcript_text: cleanText || null,
      transcript_segments: compactSegments.length ? compactSegments : null,
      transcript_summary: summary,
    }).eq("id", video.id);

    return new Response(JSON.stringify({ ok: true, captions_url: pub.publicUrl, length: text.length, summary }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("qsv-transcribe error", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
