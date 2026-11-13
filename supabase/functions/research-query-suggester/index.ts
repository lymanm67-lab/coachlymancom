import { createAIGuard } from "../_shared/aiGuard.ts";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";
// Generates 8 AI-powered query suggestions for the Research Hub.
// Modes:
//   "preset"   → niche-specific evergreen queries based on profile/topic
//   "trending" → time-sensitive queries based on what's happening RIGHT NOW

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

type Body = {
  context: "opportunity_engine" | "ai_research" | "market_research";
  profile?: "sacred_greeks" | "dodd" | "custom" | string;
  topic?: string;
  mode?: "preset" | "trending";
};

const profileBlurb = (profile?: string, topic?: string) => {
  if (profile === "sacred_greeks") {
    return "Sacred Greeks: Christian audience debating Black Greek-Letter Organizations (BGLOs / Divine Nine), renouncement testimonies, oaths, rituals, faith vs fraternity identity. Anchor terms: fraternity, sorority, BGLO, Divine Nine, renounce, denounce, Christian, ex-member.";
  }
  if (profile === "dodd") {
    return "DODD compliance, Ohio Medicaid waiver providers, EVV, audits, citations, DSP training, billing errors. Anchor terms: DODD, EVV, citation, audit, plan of correction, provider.";
  }
  return topic || "general business coaching, leadership, and content marketing";
};

const buildSystemPrompt = (ctx: string, mode: string, niche: string) => {
  const useCase = ctx === "opportunity_engine"
    ? "YouTube search query that surfaces videos to respond to with a content brief"
    : ctx === "ai_research"
    ? "deep research question for an AI like ChatGPT or Perplexity"
    : "market research question";

  const modeRule = mode === "trending"
    ? "Focus on TIMELY angles: news cycles, recent controversies, viral testimonies, breaking events, this-month topics. Make queries feel like they were written today."
    : "Focus on EVERGREEN, high-value queries that consistently surface relevant content. Cover the full spectrum of the niche.";

  return `You are a content research strategist. Generate exactly 8 ${useCase} suggestions for this niche:

${niche}

${modeRule}

Rules:
- 3-7 words each (short queries rank better on YouTube/AI search)
- Each query MUST contain at least one anchor term from the niche so it stays on-topic
- No duplicates. Vary the angle (testimony, expose, theology, history, contrast, news, leader-name, etc.)
- No quotes, no numbering, no explanation`;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const __guard = await createAIGuard({ req, functionName: "research-query-suggester", model: "google/gemini-3-flash-preview" });
    if (__guard.quotaExceeded) return __guard.quotaResponse!;
    __guard.logUsage(false).catch(() => {});
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const body: Body = await req.json();
    const ctx = body.context || "opportunity_engine";
    const mode = body.mode || "preset";
    const niche = profileBlurb(body.profile, body.topic);

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: buildSystemPrompt(ctx, mode, niche) },
          { role: "user", content: "Generate the 8 suggestions now." },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "submit_suggestions",
              description: "Return exactly 8 query suggestions",
              parameters: {
                type: "object",
                properties: {
                  suggestions: {
                    type: "array",
                    minItems: 8,
                    maxItems: 8,
                    items: { type: "string" },
                  },
                },
                required: ["suggestions"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "submit_suggestions" } },
      }),
    });

    if (aiRes.status === 429) {
      return new Response(JSON.stringify({ error: "RATE_LIMIT" }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (aiRes.status === 402) {
      return new Response(JSON.stringify({ error: "PAYMENT_REQUIRED" }), {
        status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!aiRes.ok) {
      const t = await aiRes.text();
      throw new Error(`AI gateway error: ${t}`);
    }

    const json = await aiRes.json();
    const args = json?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    if (!args) throw new Error("No tool call returned");
    const parsed = JSON.parse(args);
    const suggestions: string[] = (parsed.suggestions || []).slice(0, 8);

    return new Response(JSON.stringify({ suggestions, mode, profile: body.profile }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("query-suggester error:", e?.message || e);
    return new Response(JSON.stringify({ error: e?.message || "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
