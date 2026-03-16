import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const VOICE_ID = "gyXGf6WExgNvq2dyemv3"; // Lyman Montgomery clone

/**
 * Split text into chunks at sentence boundaries, respecting max char limit.
 * Returns chunks with previous/next context for request stitching.
 */
function splitTextIntoChunks(text: string, maxChars = 4500): { text: string; previous_text: string; next_text: string }[] {
  const sentences = text.match(/[^.!?]+[.!?]+[\s]*/g) || [text];
  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    if (current.length + sentence.length > maxChars && current.length > 0) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current += sentence;
    }
  }
  if (current.trim()) chunks.push(current.trim());

  // Build context-aware chunks for request stitching
  return chunks.map((chunk, i) => {
    // Get last 2 sentences of previous chunk for context
    const prevChunk = i > 0 ? chunks[i - 1] : "";
    const prevSentences = prevChunk.match(/[^.!?]+[.!?]+[\s]*/g) || [];
    const previous_text = prevSentences.slice(-2).join("").trim();

    // Get first 2 sentences of next chunk for context
    const nextChunk = i < chunks.length - 1 ? chunks[i + 1] : "";
    const nextSentences = nextChunk.match(/[^.!?]+[.!?]+[\s]*/g) || [];
    const next_text = nextSentences.slice(0, 2).join("").trim();

    return { text: chunk, previous_text, next_text };
  });
}

/**
 * Concatenate multiple MP3 buffers.
 * Simple concatenation works for CBR MP3 streams from the same source.
 */
function concatAudioBuffers(buffers: Uint8Array[]): Uint8Array {
  const totalLength = buffers.reduce((sum, b) => sum + b.length, 0);
  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const buf of buffers) {
    result.set(buf, offset);
    offset += buf.length;
  }
  return result;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");
    if (!ELEVENLABS_API_KEY) throw new Error("ELEVENLABS_API_KEY not configured");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceKey);

    // Auth check
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Not authenticated");
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await adminClient.auth.getUser(token);
    if (authError || !user) throw new Error("Invalid auth token");

    // Check admin role
    const { data: roleData } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleData) throw new Error("Admin access required");

    const { chapters, series_id, book_title, book_description, access_tier, category_id } = await req.json();
    if (!chapters || !Array.isArray(chapters) || chapters.length === 0) {
      throw new Error("chapters array is required");
    }
    if (!book_title) throw new Error("book_title is required");

    console.log(`Generating audiobook: "${book_title}" with ${chapters.length} chapters`);

    // Create or use existing series
    let finalSeriesId = series_id;
    if (!finalSeriesId) {
      const slug = book_title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const { data: newSeries, error: seriesError } = await adminClient
        .from("audio_series")
        .insert({
          title: book_title,
          slug,
          description: book_description || `Audiobook: ${book_title}`,
          category_id: category_id || null,
          access_tier: access_tier || "premium",
          is_published: true,
        })
        .select("id")
        .single();
      if (seriesError) throw new Error(`Series creation error: ${seriesError.message}`);
      finalSeriesId = newSeries.id;
    }

    const results: { chapter_title: string; track_id: string; audio_url: string; duration_seconds: number }[] = [];

    for (let i = 0; i < chapters.length; i++) {
      const chapter = chapters[i];
      const chapterTitle = chapter.title || `Chapter ${i + 1}`;
      const chapterText = chapter.text;

      if (!chapterText) {
        console.log(`Skipping empty chapter: ${chapterTitle}`);
        continue;
      }

      console.log(`Processing chapter ${i + 1}/${chapters.length}: "${chapterTitle}" (${chapterText.length} chars)`);

      // Split into chunks with stitching context
      const chunks = splitTextIntoChunks(chapterText);
      console.log(`  Split into ${chunks.length} chunk(s)`);

      const audioSegments: Uint8Array[] = [];

      for (let j = 0; j < chunks.length; j++) {
        const chunk = chunks[j];
        console.log(`  Generating chunk ${j + 1}/${chunks.length} (${chunk.text.length} chars)`);

        const body: any = {
          text: chunk.text,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.78,
            similarity_boost: 0.65,
            style: 0.10,
            use_speaker_boost: false,
          },
        };

        // Add stitching context
        if (chunk.previous_text) body.previous_text = chunk.previous_text;
        if (chunk.next_text) body.next_text = chunk.next_text;

        const ttsRes = await fetch(
          `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`,
          {
            method: "POST",
            headers: {
              "xi-api-key": ELEVENLABS_API_KEY,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
          }
        );

        if (!ttsRes.ok) {
          const err = await ttsRes.text();
          throw new Error(`ElevenLabs error on chapter "${chapterTitle}" chunk ${j + 1}: ${err}`);
        }

        audioSegments.push(new Uint8Array(await ttsRes.arrayBuffer()));

        // Brief pause between requests to avoid rate limits
        if (j < chunks.length - 1) {
          await new Promise((r) => setTimeout(r, 500));
        }
      }

      // Concatenate all segments for this chapter
      const finalAudio = chunks.length === 1 ? audioSegments[0] : concatAudioBuffers(audioSegments);

      // Upload
      const slug = chapterTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const fileName = `audio-library/audiobooks/${slug}-${Date.now()}.mp3`;

      const { error: uploadError } = await adminClient.storage
        .from("ai-images")
        .upload(fileName, finalAudio, { contentType: "audio/mpeg", upsert: true });

      if (uploadError) throw new Error(`Upload error: ${uploadError.message}`);

      const { data: publicUrl } = adminClient.storage.from("ai-images").getPublicUrl(fileName);
      const estimatedDuration = Math.round((chapterText.length / 5 / 150) * 60);

      // Create track record
      const { data: track, error: trackError } = await adminClient
        .from("audio_tracks")
        .insert({
          title: chapterTitle,
          slug: `${slug}-${Date.now()}`,
          description: `${book_title} — ${chapterTitle}`,
          audio_url: publicUrl.publicUrl,
          duration_seconds: estimatedDuration,
          content_type: "audiobook_chapter",
          access_tier: access_tier || "premium",
          is_published: true,
          category_id: category_id || null,
          series_id: finalSeriesId,
          track_number: i + 1,
          transcript: chapterText,
        })
        .select("id")
        .single();

      if (trackError) throw new Error(`Track creation error: ${trackError.message}`);

      results.push({
        chapter_title: chapterTitle,
        track_id: track.id,
        audio_url: publicUrl.publicUrl,
        duration_seconds: estimatedDuration,
      });

      console.log(`  ✓ Chapter complete: ${publicUrl.publicUrl} (~${estimatedDuration}s)`);

      // Pause between chapters
      if (i < chapters.length - 1) {
        await new Promise((r) => setTimeout(r, 1000));
      }
    }

    // Update series metadata
    const totalDuration = results.reduce((sum, r) => sum + r.duration_seconds, 0);
    await adminClient
      .from("audio_series")
      .update({
        track_count: results.length,
        total_duration_seconds: totalDuration,
      })
      .eq("id", finalSeriesId);

    console.log(`Audiobook complete: ${results.length} chapters, ~${totalDuration}s total`);

    return new Response(
      JSON.stringify({
        success: true,
        series_id: finalSeriesId,
        chapters: results,
        total_duration_seconds: totalDuration,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error(e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
