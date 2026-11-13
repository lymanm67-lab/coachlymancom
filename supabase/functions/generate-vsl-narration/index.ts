import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { encode as base64Encode } from "https://deno.land/std@0.168.0/encoding/base64.ts";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const { scriptText, voiceId = "gyXGf6WExgNvq2dyemv3", funnelSlug } = await req.json();
    const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    if (!ELEVENLABS_API_KEY) throw new Error("ELEVENLABS_API_KEY not configured");
    if (!scriptText) throw new Error("scriptText is required");
    if (!funnelSlug) throw new Error("funnelSlug is required");

    // Clean script text: remove stage directions, formatting
    const cleanText = scriptText
      .replace(/\[.*?\]/g, "") // Remove [HOOK — 0:00–0:15] style markers
      .replace(/═+/g, "") // Remove separator lines
      .replace(/🎬.*\n/g, "") // Remove title lines
      .replace(/Total runtime.*\n/g, "")
      .replace(/Author:.*\n/g, "")
      .replace(/Funnel:.*\n/g, "")
      .replace(/TELEPROMPTER NOTES:[\s\S]*$/g, "") // Remove notes at end
      .replace(/END CARD[\s\S]*$/g, "") // Remove end card
      .replace(/\n{3,}/g, "\n\n") // Collapse multiple newlines
      .replace(/"/g, "") // Remove smart quotes for cleaner TTS
      .replace(/"/g, "")
      .replace(/"/g, "")
      .trim();

    if (cleanText.length > 5000) {
      // Split into chunks for request stitching
      const chunks = splitIntoChunks(cleanText, 4500);
      const audioBuffers: Uint8Array[] = [];

      for (let i = 0; i < chunks.length; i++) {
        const response = await fetch(
          `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
          {
            method: "POST",
            headers: {
              "xi-api-key": ELEVENLABS_API_KEY,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              text: chunks[i],
              model_id: "eleven_multilingual_v2",
              previous_text: i > 0 ? chunks[i - 1].slice(-200) : undefined,
              next_text: i < chunks.length - 1 ? chunks[i + 1].slice(0, 200) : undefined,
              voice_settings: {
                stability: 0.78,
                similarity_boost: 0.65,
                style: 0.1,
                use_speaker_boost: false,
              },
            }),
          }
        );

        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`TTS chunk ${i} failed: ${response.status} ${errText}`);
        }

        const buffer = new Uint8Array(await response.arrayBuffer());
        audioBuffers.push(buffer);
      }

      // Concatenate all audio buffers
      const totalLength = audioBuffers.reduce((sum, buf) => sum + buf.length, 0);
      const combined = new Uint8Array(totalLength);
      let offset = 0;
      for (const buf of audioBuffers) {
        combined.set(buf, offset);
        offset += buf.length;
      }

      // Upload to storage
      const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
      const filePath = `vsl-narrations/${funnelSlug}-narration.mp3`;

      const { error: uploadError } = await supabase.storage
        .from("ai-images")
        .upload(filePath, combined, {
          contentType: "audio/mpeg",
          upsert: true,
        });

      if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

      const { data: urlData } = supabase.storage.from("ai-images").getPublicUrl(filePath);

      return new Response(
        JSON.stringify({ audioUrl: urlData.publicUrl, charCount: cleanText.length, chunks: chunks.length }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } else {
      // Single request
      const response = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
        {
          method: "POST",
          headers: {
            "xi-api-key": ELEVENLABS_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: cleanText,
            model_id: "eleven_multilingual_v2",
            voice_settings: {
              stability: 0.78,
              similarity_boost: 0.65,
              style: 0.1,
              use_speaker_boost: false,
            },
          }),
        }
      );

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`TTS failed: ${response.status} ${errText}`);
      }

      const audioBuffer = await response.arrayBuffer();

      // Upload to storage
      const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
      const filePath = `vsl-narrations/${funnelSlug}-narration.mp3`;

      const { error: uploadError } = await supabase.storage
        .from("ai-images")
        .upload(filePath, new Uint8Array(audioBuffer), {
          contentType: "audio/mpeg",
          upsert: true,
        });

      if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

      const { data: urlData } = supabase.storage.from("ai-images").getPublicUrl(filePath);

      return new Response(
        JSON.stringify({ audioUrl: urlData.publicUrl, charCount: cleanText.length, chunks: 1 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
  } catch (e) {
    console.error("generate-vsl-narration error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function splitIntoChunks(text: string, maxLen: number): string[] {
  const sentences = text.split(/(?<=[.!?])\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    if ((current + " " + sentence).length > maxLen && current) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current += (current ? " " : "") + sentence;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}
