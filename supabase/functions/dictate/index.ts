// Generic speech-to-text for in-app dictation (mic button in composers).
// Client uploads a short audio blob; we forward to Lovable AI transcription.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const incoming = await req.formData();
    const file = incoming.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return new Response(JSON.stringify({ error: "audio file required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (file.size > 20 * 1024 * 1024) {
      return new Response(JSON.stringify({ error: "recording too large (max 20 MB)" }), {
        status: 413, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const mime = (file.type || "audio/webm").split(";")[0];
    const ext = ({ "audio/webm": "webm", "audio/mp4": "mp4", "audio/mpeg": "mp3", "audio/wav": "wav", "audio/x-wav": "wav", "audio/ogg": "ogg" } as Record<string, string>)[mime] ?? "webm";

    const upstream = new FormData();
    upstream.append("model", "openai/gpt-4o-mini-transcribe");
    upstream.append("file", file, `dictation.${ext}`);

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}` },
      body: upstream,
    });

    if (!resp.ok) {
      const t = await resp.text();
      console.error("[dictate]", resp.status, t);
      return new Response(JSON.stringify({ error: `Transcription failed (${resp.status})` }), {
        status: resp.status === 429 || resp.status === 402 ? resp.status : 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const json = await resp.json();
    let text: string = (json.text || "").trim();

    // AI cleanup pass: remove filler words, fix grammar, keep the speaker's voice.
    if (text.length > 3) {
      try {
        const clean = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "google/gemini-3-flash-preview",
            messages: [
              { role: "system", content: "You clean up raw voice dictation. Remove filler words (um, uh, like, you know), fix grammar and punctuation, and format into natural sentences. Keep the speaker's exact meaning, voice, and length. Output only the cleaned text, no quotes, no commentary. No em dashes." },
              { role: "user", content: text },
            ],
            temperature: 0.2,
          }),
        });
        if (clean.ok) {
          const cj = await clean.json();
          const cleaned = cj?.choices?.[0]?.message?.content?.trim();
          if (cleaned) text = cleaned;
        } else {
          console.warn("[dictate] cleanup failed", clean.status);
        }
      } catch (e) {
        console.warn("[dictate] cleanup error", e);
      }
    }

    return new Response(JSON.stringify({ text }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("dictate error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
