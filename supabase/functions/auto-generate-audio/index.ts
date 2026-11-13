import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const VOICE_ID = "gyXGf6WExgNvq2dyemv3";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");
    if (!ELEVENLABS_API_KEY) throw new Error("ELEVENLABS_API_KEY not configured");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceKey);

    const { blog_post_id } = await req.json();
    if (!blog_post_id) throw new Error("blog_post_id required");

    // Get the blog post
    const { data: post, error: postError } = await adminClient
      .from("blog_posts")
      .select("id, title, content, category, excerpt")
      .eq("id", blog_post_id)
      .single();

    if (postError || !post) throw new Error("Blog post not found");

    // Check if audio already exists for this post
    const { data: existing } = await adminClient
      .from("audio_tracks")
      .select("id")
      .eq("source_content_id", blog_post_id)
      .eq("source_content_type", "blog_post")
      .maybeSingle();

    if (existing) {
      return new Response(
        JSON.stringify({ success: true, message: "Audio already exists", track_id: existing.id }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Strip HTML tags from content
    const plainText = post.content
      .replace(/<[^>]*>/g, " ")
      .replace(/&[^;]+;/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    // Truncate to 5000 chars for ElevenLabs limit
    const textForTTS = plainText.length > 5000 ? plainText.substring(0, 4990) + "..." : plainText;

    console.log(`Auto-generating audio for blog: ${post.title}`);

    const ttsRes = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": ELEVENLABS_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: textForTTS,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.78,
            similarity_boost: 0.65,
            style: 0.10,
            use_speaker_boost: false,
          },
        }),
      }
    );

    if (!ttsRes.ok) {
      const err = await ttsRes.text();
      throw new Error(`ElevenLabs error: ${err}`);
    }

    const audioBytes = new Uint8Array(await ttsRes.arrayBuffer());
    const slug = post.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const fileName = `audio-library/blog/${slug}.mp3`;

    await adminClient.storage.from("ai-images").upload(fileName, audioBytes, {
      contentType: "audio/mpeg",
      upsert: true,
    });

    const { data: publicUrl } = adminClient.storage.from("ai-images").getPublicUrl(fileName);
    const estimatedDuration = Math.round((textForTTS.length / 5 / 150) * 60);

    // Map blog category to audio category
    const categoryMap: Record<string, string> = {
      leadership: "leadership",
      faith: "faith",
      compliance: "compliance",
      coaching: "coaching",
      default: "leadership",
    };

    const catSlug = categoryMap[post.category?.toLowerCase()] || categoryMap.default;
    const { data: category } = await adminClient
      .from("audio_categories")
      .select("id")
      .eq("slug", catSlug)
      .maybeSingle();

    // Create audio track
    const { data: track, error: trackError } = await adminClient
      .from("audio_tracks")
      .insert({
        title: post.title,
        slug: slug,
        description: post.excerpt || `Audio version of "${post.title}"`,
        audio_url: publicUrl.publicUrl,
        duration_seconds: estimatedDuration,
        content_type: "lesson",
        access_tier: "standard",
        is_published: true,
        category_id: category?.id || null,
        source_content_id: blog_post_id,
        source_content_type: "blog_post",
        transcript: textForTTS,
      })
      .select("id")
      .single();

    if (trackError) throw new Error(`Track creation error: ${trackError.message}`);

    console.log(`Audio track created: ${track.id}`);

    return new Response(
      JSON.stringify({ success: true, track_id: track.id, audio_url: publicUrl.publicUrl }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error(e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
