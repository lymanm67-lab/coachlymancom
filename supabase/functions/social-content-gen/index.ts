import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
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
    const { topic, tone: __rawTone } = await req.json();
    const TONES = ["professional", "inspirational", "casual", "educational", "bold", "friendly", "authoritative", "conversational", "storytelling"];
    const tone = TONES.includes(String(__rawTone ?? "").toLowerCase()) ? String(__rawTone).toLowerCase() : "professional";
    if (!topic || typeof topic !== "string") {
      return new Response(JSON.stringify({ error: "Topic is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const model = "google/gemini-3-flash-preview";
    const guard = await createAIGuard({ req, functionName: "social-content-gen", model });
    if (guard.quotaExceeded) return guard.quotaResponse!;

    const cacheKey = { topic, tone };
    const cached = await guard.getCached(cacheKey);
    if (cached) {
      await guard.logUsage(true);
      return guard.cachedResponse(cached);
    }

    const systemPrompt = `You are a social media content strategist for Coach Lyman, a leadership coach, compliance expert, and author of the Focused Driven™ framework. Generate platform-optimized social media posts.

Given a topic and tone, create posts for Facebook, Instagram, and LinkedIn.

Rules:
- Facebook: conversational, storytelling, 1-3 paragraphs, 2-5 hashtags
- Instagram: visual-first language, emoji-rich, compelling hook, 20-30 relevant hashtags
- LinkedIn: professional thought leadership, data/insight-driven, 3-5 hashtags
- Always include a call-to-action
- Reference Coach Lyman's expertise naturally
- Match the requested tone: ${tone || "professional"}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Create social media posts about: ${topic}` },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "generate_social_posts",
              description: "Generate platform-optimized social media posts for Facebook, Instagram, and LinkedIn",
              parameters: {
                type: "object",
                properties: {
                  facebook: {
                    type: "object",
                    properties: {
                      caption: { type: "string", description: "The Facebook post text" },
                      hashtags: { type: "array", items: { type: "string" }, description: "2-5 hashtags with # prefix" },
                    },
                    required: ["caption", "hashtags"],
                  },
                  instagram: {
                    type: "object",
                    properties: {
                      caption: { type: "string", description: "The Instagram caption" },
                      hashtags: { type: "array", items: { type: "string" }, description: "20-30 hashtags with # prefix" },
                    },
                    required: ["caption", "hashtags"],
                  },
                  linkedin: {
                    type: "object",
                    properties: {
                      caption: { type: "string", description: "The LinkedIn post text" },
                      hashtags: { type: "array", items: { type: "string" }, description: "3-5 hashtags with # prefix" },
                    },
                    required: ["caption", "hashtags"],
                  },
                },
                required: ["facebook", "instagram", "linkedin"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "generate_social_posts" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again shortly." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI usage limit reached. Please add credits." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("AI service unavailable");
    }

    const data = await response.json();
    await guard.logUsage(false);
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) throw new Error("No tool call in response");

    const result = JSON.parse(toolCall.function.arguments);
    await guard.saveCache(cacheKey, { result });

    return new Response(JSON.stringify({ result }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("social-content-gen error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
