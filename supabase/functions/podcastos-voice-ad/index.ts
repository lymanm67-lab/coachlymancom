import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { adminClient, posCors, posJson, requireUser } from "../_shared/posAuth.ts";

/** Default cloned voice for Dr. Lyman Montgomery. */
const DEFAULT_VOICE = "gyXGf6WExgNvq2dyemv3";
const BUCKET = "podcastos-media";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: posCors });

  try {
    const userId = await requireUser(req);
    if (!userId) return posJson({ error: "Not signed in" }, 401);

    const apiKey = Deno.env.get("ELEVENLABS_API_KEY")?.trim();
    if (!apiKey) return posJson({ error: "Voice cloning is not connected yet." }, 400);
    if (!apiKey.startsWith("sk_")) {
      return posJson(
        {
          error:
            "The saved ElevenLabs key looks like a key ID, not a key. Open ElevenLabs, create or rotate an API key, and save the value that starts with sk_.",
        },
        400,
      );
    }

    const body = await req.json().catch(() => ({}));
    const script = String(body.script ?? "").trim();
    const name = String(body.name ?? "Podcast ad").trim().slice(0, 80) || "Podcast ad";
    const voiceId = String(body.voice_id ?? DEFAULT_VOICE).trim() || DEFAULT_VOICE;
    const kind = body.kind === "stinger" ? "stinger" : "commercial";

    if (!script) return posJson({ error: "Script is required" }, 400);
    if (script.length > 4000) return posJson({ error: "Script must be under 4000 characters" }, 400);

    const tts = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: { "xi-api-key": apiKey, "Content-Type": "application/json" },
        body: JSON.stringify({
          text: script,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.8,
            style: 0.45,
            use_speaker_boost: true,
          },
        }),
      },
    );

    if (!tts.ok) {
      const details = await tts.text().catch(() => "");
      console.error(`ElevenLabs failed [${tts.status}]: ${details}`);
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
