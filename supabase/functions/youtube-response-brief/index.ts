// Generates a full response production brief for a YouTube video
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.0";
import { createAIGuard } from "../_shared/aiGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const YT_API_KEY = Deno.env.get("YOUTUBE_API_KEY")!;
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;

async function fetchVideoMeta(videoId: string) {
  const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${videoId}&key=${YT_API_KEY}`;
  const r = await fetch(url);
  const j = await r.json();
  return j.items?.[0];
}

async function fetchTopComments(videoId: string) {
  try {
    const __guard = await createAIGuard({ req, functionName: "youtube-response-brief", model: "google/gemini-3-flash-preview" });
    if (__guard.quotaExceeded) return __guard.quotaResponse!;
    __guard.logUsage(false).catch(() => {});
    const url = `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=${videoId}&maxResults=20&order=relevance&key=${YT_API_KEY}`;
    const r = await fetch(url);
    const j = await r.json();
    return (j.items || [])
      .map((it: any) => it.snippet?.topLevelComment?.snippet?.textDisplay)
      .filter(Boolean)
      .slice(0, 20);
  } catch { return []; }
}

const SYSTEM = `You are Coach Lyman's elite YouTube response strategist. You produce shootable response briefs that help him go viral by responding to other creators' videos with biblical authority, DODD compliance expertise, or coaching wisdom — depending on the profile.

You return ONE JSON object using the produce_brief tool with these keys:
- summary: 3-sentence plain-English summary of the source video
- core_claim: the main argument the source creator made (1 sentence)
- audience_pulse: what viewers in the comments are feeling/saying (2 sentences)
- weakness: where the source video is wrong, weak, or incomplete — your opening (2 sentences)
- why_respond: cultural/spiritual/compliance stakes (2 sentences)
- why_you: why Coach Lyman's voice specifically matters here (1 sentence)
- silence_risk: who fills the vacuum if you stay silent (1 sentence)
- urgency: "Today" | "This Week" | "This Month" with 1-line reason
- script: { hook: string (first 7 sec, pattern interrupt), bridge: string, point_1: string, point_2: string, point_3: string, receipts: string[] (scripture/data/regs/stories to cite), cta: string }
- length_recommendation: "Short (60s)" | "Standard (3-5 min)" | "Deep Dive (10+ min)"
- hooks: string[] (5 alternative 7-second opening lines to A/B test)
- titles: string[] (3 SEO + curiosity title formulas)
- thumbnail_concepts: [{ headline: string (2-5 words MAX), visual: string (description) }] (3 concepts)
- pinned_comment: string (draft to seed engagement)
- avoid: { words: string[] (demonetization/shadowban triggers), tone_traps: string[], legal_risks: string[], naming_rules: string (when to name vs not), format_mistakes: string[] }
- amplification: { post_time: string, repurpose_plan: string[] (Short/Reel/TikTok/X/Email), hashtags: string[], comment_hijack_targets: string[] }
- chapters: [{ timestamp: string (MM:SS, starts at 00:00), title: string (3-7 words) }] — 5-8 chapters mapped to the script (Hook, Bridge, Point 1, Point 2, Point 3, Receipts, CTA, etc.). First chapter MUST be 00:00.
- youtube_description: string — full publish-ready description (200-400 words). Include: 1-paragraph hook/summary, "⏱ CHAPTERS" section listing every chapter as "MM:SS Title" on its own line, links block (CoachLyman.com, books, free guide), 3-line call-to-action (Subscribe / Comment / Share), then a hashtag line. No em-dashes.
- tags: string[] — 15-20 lowercase YouTube SEO tags (mix broad + long-tail + brand). No # symbols.`;

const briefSchema = {
  name: "produce_brief",
  description: "Return the structured response brief.",
  parameters: {
    type: "object",
    properties: {
      summary: { type: "string" },
      core_claim: { type: "string" },
      audience_pulse: { type: "string" },
      weakness: { type: "string" },
      why_respond: { type: "string" },
      why_you: { type: "string" },
      silence_risk: { type: "string" },
      urgency: { type: "string" },
      script: {
        type: "object",
        properties: {
          hook: { type: "string" },
          bridge: { type: "string" },
          point_1: { type: "string" },
          point_2: { type: "string" },
          point_3: { type: "string" },
          receipts: { type: "array", items: { type: "string" } },
          cta: { type: "string" },
        },
        required: ["hook", "bridge", "point_1", "point_2", "point_3", "receipts", "cta"],
      },
      length_recommendation: { type: "string" },
      hooks: { type: "array", items: { type: "string" } },
      titles: { type: "array", items: { type: "string" } },
      thumbnail_concepts: {
        type: "array",
        items: {
          type: "object",
          properties: {
            headline: { type: "string" },
            visual: { type: "string" },
          },
          required: ["headline", "visual"],
        },
      },
      pinned_comment: { type: "string" },
      avoid: {
        type: "object",
        properties: {
          words: { type: "array", items: { type: "string" } },
          tone_traps: { type: "array", items: { type: "string" } },
          legal_risks: { type: "array", items: { type: "string" } },
          naming_rules: { type: "string" },
          format_mistakes: { type: "array", items: { type: "string" } },
        },
        required: ["words", "tone_traps", "legal_risks", "naming_rules", "format_mistakes"],
      },
      amplification: {
        type: "object",
        properties: {
          post_time: { type: "string" },
          repurpose_plan: { type: "array", items: { type: "string" } },
          hashtags: { type: "array", items: { type: "string" } },
          comment_hijack_targets: { type: "array", items: { type: "string" } },
        },
        required: ["post_time", "repurpose_plan", "hashtags", "comment_hijack_targets"],
      },
      chapters: {
        type: "array",
        items: {
          type: "object",
          properties: {
            timestamp: { type: "string" },
            title: { type: "string" },
          },
          required: ["timestamp", "title"],
        },
      },
      youtube_description: { type: "string" },
      tags: { type: "array", items: { type: "string" } },
    },
    required: ["summary", "core_claim", "audience_pulse", "weakness", "why_respond", "why_you", "silence_risk", "urgency", "script", "length_recommendation", "hooks", "titles", "thumbnail_concepts", "pinned_comment", "avoid", "amplification", "chapters", "youtube_description", "tags"],
  },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const auth = req.headers.get("Authorization");
    if (!auth) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { video_id, profile, force_refresh, video_meta } = await req.json();
    if (!video_id) return new Response(JSON.stringify({ error: "video_id required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    // Cache check
    if (!force_refresh) {
      const { data: cached } = await supabase.from("yt_response_briefs").select("*").eq("user_id", user.id).eq("video_id", video_id).maybeSingle();
      if (cached) return new Response(JSON.stringify({ cached: true, brief: cached.brief_json, thumbnail_url: cached.thumbnail_url, thumbnail_prompt: cached.thumbnail_prompt, thumbnail_hook: cached.thumbnail_hook }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const meta = await fetchVideoMeta(video_id);
    const comments = await fetchTopComments(video_id);

    const title = meta?.snippet?.title || video_meta?.title || "Unknown";
    const description = meta?.snippet?.description?.slice(0, 1500) || "";
    const channel = meta?.snippet?.channelTitle || video_meta?.channel || "Unknown";
    const stats = meta?.statistics || {};

    const userPrompt = `PROFILE: ${profile}
VIDEO TITLE: ${title}
CHANNEL: ${channel}
VIEWS: ${stats.viewCount || "?"} | LIKES: ${stats.likeCount || "?"} | COMMENTS: ${stats.commentCount || "?"}
DESCRIPTION: ${description}

TOP 20 COMMENTS:
${comments.map((c: string, i: number) => `${i + 1}. ${c.replace(/<[^>]+>/g, "").slice(0, 300)}`).join("\n")}

Produce the full response brief. Be specific, shootable, and viral-minded. Receipts must reference real scripture, real DODD regs, or real frameworks (whichever fits the profile).`;

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [{ role: "system", content: SYSTEM }, { role: "user", content: userPrompt }],
        tools: [{ type: "function", function: briefSchema }],
        tool_choice: { type: "function", function: { name: "produce_brief" } },
      }),
    });

    if (aiResp.status === 429) return new Response(JSON.stringify({ error: "RATE_LIMIT" }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    if (aiResp.status === 402) return new Response(JSON.stringify({ error: "PAYMENT_REQUIRED" }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    if (!aiResp.ok) {
      const t = await aiResp.text();
      console.error("AI error", t);
      return new Response(JSON.stringify({ error: "AI generation failed" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const aiJson = await aiResp.json();
    const toolCall = aiJson.choices?.[0]?.message?.tool_calls?.[0];
    const brief = JSON.parse(toolCall.function.arguments);

    // Persist
    await supabase.from("yt_response_briefs").upsert({
      user_id: user.id,
      video_id,
      profile,
      brief_json: brief,
    }, { onConflict: "user_id,video_id" });

    return new Response(JSON.stringify({ cached: false, brief, video_title: title, channel }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e: any) {
    console.error("brief error", e);
    return new Response(JSON.stringify({ error: e.message || "Unknown error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
