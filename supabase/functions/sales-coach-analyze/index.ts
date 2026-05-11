import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders, createAIGuard } from "../_shared/aiGuard.ts";

const MODEL = "google/gemini-2.5-pro";

const RUBRIC_TOOL = {
  type: "function",
  function: {
    name: "score_call",
    description: "Score a sales call transcript across the COD rubric and return actionable feedback.",
    parameters: {
      type: "object",
      properties: {
        rubric_scores: {
          type: "object",
          properties: {
            rapport: { type: "number", minimum: 0, maximum: 10 },
            discovery: { type: "number", minimum: 0, maximum: 10 },
            objection_handling: { type: "number", minimum: 0, maximum: 10 },
            close_strength: { type: "number", minimum: 0, maximum: 10 },
            talk_ratio: { type: "number", minimum: 0, maximum: 10, description: "10 = closer talked the right amount; 0 = monopolized or barely spoke." },
          },
          required: ["rapport", "discovery", "objection_handling", "close_strength", "talk_ratio"],
          additionalProperties: false,
        },
        overall_score: { type: "number", minimum: 0, maximum: 10 },
        feedback: { type: "string", description: "Direct, specific feedback. 3 paragraphs max. No therapy-speak." },
        next_drill: { type: "string", description: "One concrete drill the closer should run before the next call." },
        close_outcome: { type: "string", enum: ["closed_won", "closed_lost", "follow_up", "no_show", "unknown"] },
      },
      required: ["rubric_scores", "overall_score", "feedback", "next_drill", "close_outcome"],
      additionalProperties: false,
    },
  },
};

const SYSTEM = `You are an elite sales call analyst trained on the Clients on Demand (COD) methodology.

Score every call across:
- Rapport (warmth, mirroring, presence)
- Discovery (pain mining, decision criteria, budget)
- Objection Handling (acknowledge, isolate, reframe)
- Close Strength (clarity of ask, silence after, no negotiating against self)
- Talk Ratio (closer should talk ~30-40% in discovery, more during close)

Be direct. Like a hands-on sales coach giving locker-room feedback to a closer who wants to win. No fluff. No therapy-speak. Reference specific moments from the transcript when possible.`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const { transcript, closer_name, call_outcome_hint } = await req.json();
    if (!transcript || typeof transcript !== "string" || transcript.length < 50) {
      return new Response(JSON.stringify({ error: "Transcript too short (min 50 chars)" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (transcript.length > 60000) {
      return new Response(JSON.stringify({ error: "Transcript too long (max ~60k chars)" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const guard = await createAIGuard({ req, functionName: "sales-coach-analyze", model: MODEL, allowAnon: false });
    if (guard.quotaExceeded) return guard.quotaResponse!;

    const userPrompt = `Closer: ${closer_name || "Unknown"}\nOutcome hint: ${call_outcome_hint || "unknown"}\n\nTRANSCRIPT:\n${transcript}`;
    const cacheKey = { transcript, closer_name, call_outcome_hint };

    const cached = await guard.getCached(cacheKey);
    if (cached) {
      await guard.logUsage(true);
      return guard.cachedResponse(cached);
    }

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: userPrompt },
        ],
        tools: [RUBRIC_TOOL],
        tool_choice: { type: "function", function: { name: "score_call" } },
      }),
    });

    if (!resp.ok) {
      if (resp.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Try again shortly." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (resp.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Add funds in Settings > Workspace > Usage." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const txt = await resp.text();
      console.error("AI gateway error:", resp.status, txt);
      throw new Error(`AI gateway error: ${resp.status}`);
    }

    const data = await resp.json();
    const tool = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!tool?.function?.arguments) {
      console.error("No tool call returned:", JSON.stringify(data).slice(0, 500));
      throw new Error("AI did not return structured analysis");
    }

    const parsed = JSON.parse(tool.function.arguments);

    await guard.saveCache(cacheKey, parsed);
    await guard.logUsage(false);

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("sales-coach-analyze error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
