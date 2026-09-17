import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { adminClient, posCors, posJson, requireUser } from "../_shared/posAuth.ts";

/** Built-in female narration voice (Lovable AI, no voice cloning plan needed). */
const DEFAULT_VOICE = "shimmer";
const FEMALE_VOICES = ["shimmer", "nova", "coral", "sage", "alloy"];
const SARAH_VOICE_ID = "EXAVITQu4vr4xnSDxMaL";
const BUCKET = "podcastos-media";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: posCors });

  try {
    const userId = await requireUser(req);
    if (!userId) return posJson({ error: "Not signed in" }, 401);

    const body = await req.json().catch(() => ({}));
    const script = String(body.script ?? "").trim();
    const name = String(body.name ?? "Podcast ad").trim().slice(0, 80) || "Podcast ad";
    const openingCue = body.purpose === "opening_highlights";
    const requested = String(body.voice ?? body.voice_id ?? DEFAULT_VOICE).trim();
    const voice = FEMALE_VOICES.includes(requested) ? requested : DEFAULT_VOICE;
    const kind = body.kind === "stinger" ? "stinger" : "commercial";

    if (!script) return posJson({ error: "Script is required" }, 400);
    if (script.length > 4000) return posJson({ error: "Script must be under 4000 characters" }, 400);

    const admin = adminClient();
    if (openingCue) {
      const { data: cached } = await admin
        .from("pos_show_assets")
        .select("*")
        .eq("user_id", userId)
        .eq("kind", "stinger")
        .eq("name", "Today on the podcast")
        .maybeSingle();
      if (cached) return posJson({ asset: cached, cached: true });
    }

    const elevenLabsKey = Deno.env.get("ELEVENLABS_API_KEY");
    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!elevenLabsKey && !apiKey) return posJson({ error: "AI voice is not configured yet." }, 500);
    const tts = openingCue && elevenLabsKey
      ? await fetch(
          `https://api.elevenlabs.io/v1/text-to-speech/${SARAH_VOICE_ID}?output_format=mp3_44100_128`,
          {
            method: "POST",
            headers: { "xi-api-key": elevenLabsKey, "Content-Type": "application/json" },
            body: JSON.stringify({
              text: script,
              model_id: "eleven_multilingual_v2",
              voice_settings: { stability: 0.65, similarity_boost: 0.75, style: 0.35, use_speaker_boost: true },
            }),
          },
        )
      : await fetch("https://ai.gateway.lovable.dev/v1/audio/speech", {
          method: "POST",
          headers: { Authorization: `Bearer ${apiKey!}`, "Content-Type": "application/json" },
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
        kind: openingCue ? "stinger" : kind,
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
