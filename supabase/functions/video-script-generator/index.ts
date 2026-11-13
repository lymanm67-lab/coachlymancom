import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createAIGuard } from "../_shared/aiGuard.ts";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const { action, topic, niche, post_id } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const guard = await createAIGuard({ req, functionName: "video-script-generator", model: "google/gemini-3-flash-preview" });
    if (guard.quotaExceeded) return guard.quotaResponse!;
    const cacheKey = { action, topic, niche, post_id };
    const cached = await guard.getCached(cacheKey);
    if (cached) {
      await guard.logUsage(true);
      return guard.cachedResponse(cached);
    }

    const systemPrompt = `You are Dr. Lyman Montgomery's video content strategist. Create engaging video scripts for YouTube and social media that position Dr. Lyman as a thought leader in leadership coaching, DODD compliance, and faith-based identity.

Dr. Lyman's brand pillars:
- Sacred Greeks: Faith & fraternity identity for pastors/youth leaders. Book: "Sacred, Not Sinful"
- Focused Driven Compliance: DODD agency compliance for agency leaders
- Focused Driven Lifestyle Coaching: Coaching for emerging coaches. Book: "Shattered Masks"

Script requirements:
- Opening hook (first 5 seconds to grab attention)
- Clear structure with timestamps
- Call-to-action directing to CoachLyman.com
- Conversational, authoritative tone
- 3-5 minutes speaking length (600-900 words)
- Include suggested B-roll descriptions
- YouTube title, description, and tags`;

    let prompt = "";
    let postContent = "";

    if (action === "blog_to_script" && post_id) {
      const { data: post } = await supabase
        .from("blog_posts")
        .select("title, content, category, excerpt, target_keyword")
        .eq("id", post_id)
        .single();

      if (!post) throw new Error("Post not found");
      postContent = post.content.substring(0, 6000);

      prompt = `Convert this blog post into a compelling YouTube video script:

TITLE: ${post.title}
CATEGORY: ${post.category}
KEYWORD: ${post.target_keyword || ""}
EXCERPT: ${post.excerpt || ""}

BLOG CONTENT:
${postContent}

Create a video script that covers the key points but in a more conversational, on-camera delivery style. Include B-roll suggestions and timestamps.`;
    } else if (action === "standalone") {
      if (!topic) throw new Error("topic is required for standalone scripts");
      const nicheContext = niche === "Sacred Greeks"
        ? "Focus on faith, fraternity identity, and Greek-letter organizations. Reference the book 'Sacred, Not Sinful'."
        : niche === "Focused Driven Compliance"
        ? "Focus on DODD agency compliance, HR best practices, and regulatory requirements."
        : "Focus on life coaching, personal development, and emerging coach strategies. Reference the book 'Shattered Masks'.";

      prompt = `Create a YouTube video script on this topic:

TOPIC: ${topic}
NICHE: ${niche || "Focused Driven Lifestyle Coaching"}
CONTEXT: ${nicheContext}

Generate a complete video script with hook, main content, and CTA.`;
    } else {
      throw new Error("Invalid action. Use 'blog_to_script' or 'standalone'");
    }

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt },
        ],
        tools: [{
          type: "function",
          function: {
            name: "create_video_script",
            description: "Return a structured video script",
            parameters: {
              type: "object",
              properties: {
                youtube_title: { type: "string", description: "Optimized YouTube title" },
                youtube_description: { type: "string", description: "YouTube description with links" },
                thumbnail_text: { type: "string", description: "Bold text overlay for thumbnail" },
                hook: { type: "string", description: "Opening 5-second hook" },
                script: { type: "string", description: "Full script with timestamps and B-roll notes" },
                tags: { type: "array", items: { type: "string" }, description: "YouTube tags" },
                estimated_duration: { type: "string", description: "Estimated video length" },
              },
              required: ["youtube_title", "youtube_description", "thumbnail_text", "hook", "script", "tags", "estimated_duration"],
              additionalProperties: false,
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "create_video_script" } },
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Try again shortly." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResponse.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Add funds in Settings." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI gateway error: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    let parsed: any;

    if (toolCall) {
      parsed = JSON.parse(toolCall.function.arguments);
    } else {
      let raw = aiData.choices?.[0]?.message?.content || "";
      raw = raw.replace(/^```json\s*\n?/i, "").replace(/\n?```\s*$/i, "").trim();
      parsed = JSON.parse(raw);
    }

    await guard.saveCache(cacheKey, parsed);
    await guard.logUsage(false);

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("video-script-generator error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
