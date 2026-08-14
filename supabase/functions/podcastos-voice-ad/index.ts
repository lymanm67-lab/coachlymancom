import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { adminClient, posCors, posJson, requireUser } from "../_shared/posAuth.ts";

/** Built-in female narration voice (Lovable AI, no voice cloning plan needed). */
const DEFAULT_VOICE = "shimmer";
const FEMALE_VOICES = ["shimmer", "nova", "coral", "sage", "alloy"];
const BUCKET = "podcastos-media";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: posCors });

  try {
    const userId = await requireUser(req);
    if (!userId) return posJson({ error: "Not signed in" }, 401);

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) return posJson({ error: "AI voice is not configured yet." }, 500);

    const body = await req.json().catch(() => ({}));
    const script = String(body.script ?? "").trim();
    const name = String(body.name ?? "Podcast ad").trim().slice(0, 80) || "Podcast ad";
    const requested = String(body.voice ?? body.voice_id ?? DEFAULT_VOICE).trim();
    const voice = FEMALE_VOICES.includes(requested) ? requested : DEFAULT_VOICE;
    const kind = body.kind === "stinger" ? "stinger" : "commercial";

    if (!script) return posJson({ error: "Script is required" }, 400);
    if (script.length > 4000) return posJson({ error: "Script must be under 4000 characters" }, 400);

    const tts = await fetch("https://ai.gateway.lovable.dev/v1/audio/speech", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini-tts",
        input: script,
        voice,
        response_format: "mp3",
        instructions:
          "Warm, confident female radio announcer. Clear diction, energetic but professional podcast promo delivery.",
      }),
    });

    if (!tts.ok) {
      const details = await tts.text().catch(() => "");
      console.error(`AI voice failed [${tts.status}]: ${details}`);
      if (tts.status === 403 && details.includes("credit_limit_reached")) {
        return posJson(
          { error: "AI voice credits are currently paused by the workspace spending limit. Increase the AI limit, then try again." },
          402,
        );
      }
      return posJson({ error: "Voice generation failed", status: tts.status, details }, tts.status);
    }

    const audio = new Uint8Array(await tts.arrayBuffer());
    const admin = adminClient();
    const safe = name.replace(/[^a-zA-Z0-9.\-_ ]/g, "_").replace(/\s+/g, "-");
    const path = `${userId}/show-assets/${crypto.randomUUID()}-${safe}.mp3`;

    const { error: upErr } = await admin.storage.from(BUCKET).upload(path, audio, {
      contentType: "audio/mpeg",
      upsert: false,
    });
    if (upErr) throw upErr;

    const { data, error } = await admin
      .from("pos_show_assets")
      .insert({
        user_id: userId,
        brand_id: body.brand_id ?? null,
        kind,
        name,
        storage_path: path,
        file_name: `${safe}.mp3`,
        file_size: audio.byteLength,
        file_type: "audio/mpeg",
      })
      .select("*")
      .single();
    if (error) throw error;

    return posJson({ asset: data });
  } catch (e) {
    console.error("podcastos-voice-ad error:", e);
    return posJson({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});
