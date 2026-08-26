// Generic speech-to-text for in-app dictation (mic button in composers).
// Client uploads a short audio blob; we stream transcription back via SSE.
// Options (form fields): intensity=off|light|strong, language=ISO-639-1 (optional), stream=1
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const CLEANUP_PROMPTS: Record<string, string> = {
  light:
    "You lightly clean up raw voice dictation. Remove filler words (um, uh, like, you know) and add punctuation. Do not rephrase; keep the speaker's exact wording otherwise. Output only the text, no quotes, no commentary. No em dashes.",
  strong:
    "You clean up raw voice dictation aggressively. Remove filler words (um, uh, like, you know), fix grammar and punctuation, tighten rambling, and format into natural sentences. Keep the speaker's exact meaning and voice. Output only the cleaned text, no quotes, no commentary. No em dashes.",
};

// Optional style presets applied on top of cleanup intensity.
const PRESET_PROMPTS: Record<string, string> = {
  email:
    "Format the text as a professional email body: greeting line, short paragraphs, clear call to action. Keep the sender's voice.",
  social:
    "Format the text as a social media post: short punchy lines, light emoji use (max 2), and 3 to 5 relevant hashtags at the end.",
  shownotes:
    "Format the text as podcast show notes: a 2 sentence summary, then bullet-point highlights. Keep the speaker's voice.",
};

async function runCleanup(apiKey: string, text: string, intensity: string, preset: string): Promise<string> {
  const base = CLEANUP_PROMPTS[intensity] || CLEANUP_PROMPTS.strong;
  const style = PRESET_PROMPTS[preset] || "";
  const prompt = style ? `${base}\n\nAdditional formatting: ${style}` : base;
  try {
    const clean = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: prompt },
          { role: "user", content: text },
        ],
        temperature: 0.2,
      }),
    });
    if (clean.ok) {
      const cj = await clean.json();
      return cj?.choices?.[0]?.message?.content?.trim() || text;
    }
    console.warn("[dictate] cleanup failed", clean.status);
  } catch (e) {
    console.warn("[dictate] cleanup error", e);
  }
  return text;
}

function sse(obj: unknown): string {
  return `data: ${JSON.stringify(obj)}\n\n`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const incoming = await req.formData();
    const intensity = String(incoming.get("intensity") || "strong").toLowerCase();
    const preset = String(incoming.get("preset") || "").toLowerCase();

    // Manual cleanup mode: client sends edited text, no audio. Returns cleaned text.
    const textOnly = incoming.get("text");
    if (typeof textOnly === "string" && textOnly.trim()) {
      const cleaned = await runCleanup(LOVABLE_API_KEY, textOnly.trim(), intensity, preset);
      return new Response(JSON.stringify({ text: cleaned }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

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

    const languageRaw = String(incoming.get("language") || "").trim().toLowerCase();
    const language = /^[a-z]{2}$/.test(languageRaw) ? languageRaw : ""; // bare ISO-639-1 only

    const mime = (file.type || "audio/webm").split(";")[0];
    const ext = ({ "audio/webm": "webm", "audio/mp4": "mp4", "audio/mpeg": "mp3", "audio/wav": "wav", "audio/x-wav": "wav", "audio/ogg": "ogg" } as Record<string, string>)[mime] ?? "webm";

    const upstream = new FormData();
    upstream.append("model", "openai/gpt-4o-mini-transcribe");
    upstream.append("file", file, `dictation.${ext}`);
    upstream.append("stream", "true");
    if (language) upstream.append("language", language);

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

    // Stream deltas to the client as they arrive; run cleanup after done.
    const reader = resp.body!.getReader();
    const decoder = new TextDecoder();
    const encoder = new TextEncoder();

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        let buffer = "";
        let fullText = "";
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            let idx: number;
            while ((idx = buffer.indexOf("\n")) !== -1) {
              let line = buffer.slice(0, idx);
              buffer = buffer.slice(idx + 1);
              if (line.endsWith("\r")) line = line.slice(0, -1);
              if (!line.startsWith("data: ")) continue;
              try {
                const p = JSON.parse(line.slice(6));
                if (p.type === "transcript.text.delta" && p.delta) {
                  fullText += p.delta;
                  controller.enqueue(encoder.encode(sse({ type: "delta", text: fullText })));
                } else if (p.type === "transcript.text.done" && p.text) {
                  fullText = p.text;
                }
              } catch { /* ignore keep-alives */ }
            }
          }

          let finalText = fullText.trim();
          const prompt = CLEANUP_PROMPTS[intensity];
          if (prompt && finalText.length > 3) {
            controller.enqueue(encoder.encode(sse({ type: "status", phase: "cleanup" })));
            try {
              const clean = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
                method: "POST",
                headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
                body: JSON.stringify({
                  model: "google/gemini-3-flash-preview",
                  messages: [
                    { role: "system", content: prompt },
                    { role: "user", content: finalText },
                  ],
                  temperature: 0.2,
                }),
              });
              if (clean.ok) {
                const cj = await clean.json();
                const cleaned = cj?.choices?.[0]?.message?.content?.trim();
                if (cleaned) finalText = cleaned;
              } else {
                console.warn("[dictate] cleanup failed", clean.status);
              }
            } catch (e) {
              console.warn("[dictate] cleanup error", e);
            }
          }

          controller.enqueue(encoder.encode(sse({ type: "done", text: finalText })));
          controller.close();
        } catch (e) {
          console.error("[dictate] stream error", e);
          controller.enqueue(encoder.encode(sse({ type: "error", error: "transcription stream failed" })));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("dictate error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
