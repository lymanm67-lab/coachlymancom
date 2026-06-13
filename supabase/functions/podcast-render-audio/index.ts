import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const DEFAULT_VOICE = "gyXGf6WExgNvq2dyemv3"; // Lyman clone
const DEFAULT_COHOST = "EXAVITQu4vr4xnSDxMaL"; // Sarah

async function tts(text: string, voiceId: string, apiKey: string, prevText?: string, nextText?: string): Promise<Uint8Array> {
  const body: any = {
    text,
    model_id: "eleven_multilingual_v2",
    voice_settings: { stability: 0.65, similarity_boost: 0.75, style: 0.25, use_speaker_boost: true },
  };
  if (prevText) body.previous_text = prevText;
  if (nextText) body.next_text = nextText;

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
    { method: "POST", headers: { "xi-api-key": apiKey, "Content-Type": "application/json" }, body: JSON.stringify(body) },
  );
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${await res.text()}`);
  return new Uint8Array(await res.arrayBuffer());
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((s, p) => s + p.length, 0);
  const out = new Uint8Array(total);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

function estimateDuration(bytes: number): number {
  // mp3 128kbps = 16000 bytes/sec
  return Math.round(bytes / 16000);
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");
    if (!ELEVENLABS_API_KEY) throw new Error("ELEVENLABS_API_KEY not configured");

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const { data: { user } } = await admin.auth.getUser(authHeader.replace("Bearer ", ""));
    if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const { data: roleData } = await admin.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle();
    if (!roleData) return new Response(JSON.stringify({ error: "Admin required" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { episode_id } = await req.json();
    if (!episode_id) return new Response(JSON.stringify({ error: "episode_id required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { data: episode, error: epErr } = await admin.from("podcast_episodes").select("*, podcast_shows(*)").eq("id", episode_id).maybeSingle();
    if (epErr || !episode) throw new Error("Episode not found");

    const show = episode.podcast_shows;
    const script = episode.script;
    if (!script || !Array.isArray(script.segments) || !script.segments.length) {
      throw new Error("Episode has no script. Generate the script first.");
    }

    const hostVoice = show?.default_voice_id || DEFAULT_VOICE;
    const cohostVoice = show?.cohost_voice_id || DEFAULT_COHOST;

    const segments = script.segments as Array<{ speaker: string; text: string }>;
    console.log(`Rendering ${segments.length} segments for episode ${episode_id}`);

    const chunks: Uint8Array[] = [];
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      const voice = seg.speaker === "cohost" ? cohostVoice : hostVoice;
      const prev = segments[i - 1]?.text;
      const next = segments[i + 1]?.text;
      const audio = await tts(seg.text, voice, ELEVENLABS_API_KEY, prev, next);
      chunks.push(audio);
      console.log(`Segment ${i + 1}/${segments.length} rendered (${audio.length} bytes)`);
    }

    // Optional intro/outro fetched and prepended/appended
    if (show?.intro_audio_url) {
      try {
        const r = await fetch(show.intro_audio_url);
        if (r.ok) chunks.unshift(new Uint8Array(await r.arrayBuffer()));
      } catch (e) { console.warn("intro fetch failed:", e); }
    }
    if (show?.outro_audio_url) {
      try {
        const r = await fetch(show.outro_audio_url);
        if (r.ok) chunks.push(new Uint8Array(await r.arrayBuffer()));
      } catch (e) { console.warn("outro fetch failed:", e); }
    }

    const merged = concatBytes(chunks);
    const fileName = `podcast/${show.slug}/${episode.slug}-${Date.now()}.mp3`;

    const { error: upErr } = await admin.storage.from("ai-images").upload(fileName, merged, {
      contentType: "audio/mpeg",
      upsert: true,
    });
    if (upErr) throw new Error(`Upload failed: ${upErr.message}`);

    const { data: pub } = admin.storage.from("ai-images").getPublicUrl(fileName);
    const duration = estimateDuration(merged.length);

    await admin.from("podcast_episodes").update({
      audio_url: pub.publicUrl,
      duration_seconds: duration,
      file_size_bytes: merged.length,
    }).eq("id", episode_id);

    return new Response(JSON.stringify({
      success: true,
      audio_url: pub.publicUrl,
      duration_seconds: duration,
      file_size_bytes: merged.length,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("podcast-render-audio error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
