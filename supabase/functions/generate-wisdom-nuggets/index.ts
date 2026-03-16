import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const VOICE_ID = "gyXGf6WExgNvq2dyemv3";

const WISDOM_NUGGETS = [
  {
    title: "The Power of One Decision",
    text: "Every empire, every movement, every lasting legacy, began with a single decision. Not a perfect decision. Not a guaranteed decision. But a committed one. Today, I want you to stop waiting for certainty. Certainty is the enemy of progress. The leader who waits for every light to turn green before leaving the driveway will never reach the destination. Your next breakthrough is hiding behind a decision you've been postponing. Make it today. Make it now. Not because you have all the answers, but because you have enough courage to move forward without them. That is what separates those who dream from those who build. One decision. One act of faith. One step. That is all it takes to change everything.",
  },
  {
    title: "Guard Your Inner Circle",
    text: "Let me share something that took me decades to learn. Your inner circle will either elevate you or eliminate you. There is no neutral ground. The people closest to you are either pouring fuel on your fire or quietly extinguishing your flame. Look around your table. Are the people sitting there challenging you to grow, or are they comfortable watching you stay the same? A true inner circle does not applaud mediocrity. They hold you accountable. They speak truth when flattery would be easier. They push you toward your purpose even when you resist. If you cannot name three people who genuinely challenge you to become better, then your circle is not a circle of growth. It is a circle of comfort. And comfort, my friend, is where potential goes to die.",
  },
  {
    title: "Integrity in the Dark",
    text: "Who you are when nobody is watching, that is your true character. Integrity is not a performance for an audience. It is a private discipline that shapes your public legacy. I have seen leaders rise to great heights on talent alone, only to collapse because their character could not sustain what their competence built. The world will test you. Opportunities will come that tempt you to cut corners, to bend the truth, to compromise just this once. But there is no such thing as just this once. Every compromise creates a crack. And cracks, left unattended, become canyons. Build your life on integrity. Not because it is easy, but because it is the only foundation that never crumbles. Be the same person in the boardroom, in the living room, and in the dark room.",
  },
  {
    title: "Lead from Where You Stand",
    text: "Stop waiting for a title to start leading. Leadership is not a position. It is a posture. It is how you carry yourself, how you treat people, how you respond to adversity. Some of the greatest leaders I have ever encountered never held a corner office. They led from the front lines, from the classroom, from the kitchen table. They influenced not because they had authority over people, but because they had authority over themselves. Discipline. Consistency. Service. These are the currencies of true leadership. You do not need permission to lead. You need conviction. Start where you are. Use what you have. Serve who is in front of you. That is leadership in its purest form. And the world is desperate for it.",
  },
  {
    title: "The Gift of Adversity",
    text: "I know adversity does not feel like a gift when you are in the middle of it. The bills are mounting. The diagnosis is frightening. The relationship is crumbling. But I have lived long enough to tell you this with absolute certainty. Your greatest seasons of growth were born in your deepest seasons of struggle. Adversity does not destroy strong people. It reveals them. It strips away the pretense and shows you what you are truly made of. Every scar you carry is evidence that you survived something that tried to break you. Do not hide your scars. Wear them as medals of honor. They tell the story of a warrior who refused to quit. So when the storm comes, and it will come, stand firm. The same wind that threatens to knock you down is the wind that will lift you higher than you ever imagined.",
  },
  {
    title: "Your Words Shape Your World",
    text: "Be very careful with the words you speak over your life. Words are not just sounds. They are seeds. Every word you plant in the soil of your mind will eventually produce a harvest. If you constantly speak defeat, you will reap defeat. If you speak limitation, you will live inside those walls. But when you speak faith, when you speak purpose, when you declare that you are capable, worthy, and destined for greatness, something shifts. Your mind begins to believe it. Your actions begin to align with it. Your reality begins to reflect it. Today, I challenge you. Eliminate every word of defeat from your vocabulary. Replace I cannot with I will. Replace I am stuck with I am growing. Your words are the architects of your future. Build something extraordinary.",
  },
  {
    title: "Serve Before You Lead",
    text: "The greatest leaders in history shared one common trait. They served before they led. Service is not beneath leadership. It is the very foundation of it. When you serve others, you learn empathy. You learn what people truly need, not what you assume they need. You learn humility, which is the armor that protects you when success tries to corrupt you. I have watched leaders who skipped the season of service. They rise fast, but they fall faster, because they built their house on ambition instead of character. Do not rush past the serving season. Embrace it. Pour into others without expecting anything in return. Because when your time to lead arrives, and it will, the people will follow you not because of your title, but because they witnessed your heart.",
  },
  {
    title: "Finish What You Started",
    text: "The world is full of starters. People who begin with passion, who launch with enthusiasm, who announce with excitement. But the world is starving for finishers. People who endure when the excitement fades. People who push through the messy middle. People who keep showing up when nobody is clapping. Let me tell you something. The messy middle is where champions are made. It is not glamorous. It is not comfortable. But it is where your character is forged and your legacy is built. So whatever you started, that business, that degree, that relationship, that dream, finish it. Not because it will be easy, but because the person you become in the finishing is far greater than the person you were in the starting. Finish strong. The world needs your completed masterpiece.",
  },
];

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

    const { index = 0 } = await req.json().catch(() => ({ index: 0 }));
    const nugget = WISDOM_NUGGETS[index];
    if (!nugget) throw new Error(`No nugget at index ${index}. Valid: 0-${WISDOM_NUGGETS.length - 1}`);

    // Get the leadership category
    const { data: category } = await adminClient
      .from("audio_categories")
      .select("id")
      .eq("slug", "leadership")
      .maybeSingle();

    {
      try {
        const slug = nugget.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

        // Check if already exists
        const { data: existing } = await adminClient
          .from("audio_tracks")
          .select("id")
          .eq("slug", slug)
          .maybeSingle();

        if (existing) {
          results.push({ title: nugget.title, success: true, track_id: existing.id });
          console.log(`Skipping "${nugget.title}" - already exists`);
          continue;
        }

        console.log(`Generating audio for: ${nugget.title}`);

        const ttsRes = await fetch(
          `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}?output_format=mp3_44100_128`,
          {
            method: "POST",
            headers: {
              "xi-api-key": ELEVENLABS_API_KEY,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              text: nugget.text,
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
          throw new Error(`ElevenLabs: ${err}`);
        }

        const audioBytes = new Uint8Array(await ttsRes.arrayBuffer());
        const fileName = `audio-library/wisdom-nuggets/${slug}.mp3`;

        await adminClient.storage.from("ai-images").upload(fileName, audioBytes, {
          contentType: "audio/mpeg",
          upsert: true,
        });

        const { data: publicUrl } = adminClient.storage.from("ai-images").getPublicUrl(fileName);
        const estimatedDuration = Math.round((nugget.text.length / 5 / 150) * 60);

        const { data: track, error: trackError } = await adminClient
          .from("audio_tracks")
          .insert({
            title: nugget.title,
            slug,
            description: `A one-minute wisdom nugget from Dr. Lyman Montgomery.`,
            audio_url: publicUrl.publicUrl,
            duration_seconds: estimatedDuration,
            content_type: "lesson",
            access_tier: "free",
            is_published: true,
            category_id: category?.id || null,
            transcript: nugget.text,
          })
          .select("id")
          .single();

        if (trackError) throw new Error(trackError.message);

        results.push({ title: nugget.title, success: true, track_id: track.id });
        console.log(`Created: ${nugget.title}`);
      } catch (e) {
        console.error(`Failed: ${nugget.title}`, e);
        results.push({ title: nugget.title, success: false, error: e instanceof Error ? e.message : "Unknown" });
      }
    }

    return new Response(
      JSON.stringify({ success: true, index, total: WISDOM_NUGGETS.length, title: nugget.title, track_id: "created" }),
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
