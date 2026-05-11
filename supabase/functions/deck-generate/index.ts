import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders, createAIGuard } from "../_shared/aiGuard.ts";

const MODEL = "google/gemini-2.5-pro";

const DECK_TOOL = {
  type: "function",
  function: {
    name: "build_deck",
    description: "Build a conversion-optimized slide deck from an outline. 8-15 slides, NotebookLM + Codia AI style.",
    parameters: {
      type: "object",
      properties: {
        title: { type: "string" },
        subtitle: { type: "string" },
        slides: {
          type: "array",
          minItems: 8,
          maxItems: 15,
          items: {
            type: "object",
            properties: {
              type: { type: "string", enum: ["title", "section", "stat", "bullets", "quote", "framework", "cta"] },
              headline: { type: "string" },
              subhead: { type: "string" },
              bullets: { type: "array", items: { type: "string" }, maxItems: 5 },
              note: { type: "string", description: "Speaker note." },
            },
            required: ["type", "headline"],
            additionalProperties: false,
          },
        },
      },
      required: ["title", "slides"],
      additionalProperties: false,
    },
  },
};

const SYSTEM = `You are a deck designer trained on the COD "NotebookLM + Codia AI" workflow.
Build conversion-focused decks: one idea per slide, large headlines, scannable bullets, no walls of text.
Mix slide types: title, section dividers, stat slides, bullet slides, quote slides, framework slides, CTA.
Avoid em-dashes. Plain language.`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const { outline, audience, goal } = await req.json();
    if (!outline || typeof outline !== "string" || outline.length < 30) {
      return new Response(JSON.stringify({ error: "outline required (min 30 chars)" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const guard = await createAIGuard({ req, functionName: "deck-generate", model: MODEL, allowAnon: false });
    if (guard.quotaExceeded) return guard.quotaResponse!;

    const cacheKey = { outline, audience, goal };
    const cached = await guard.getCached(cacheKey);
    if (cached) {
      await guard.logUsage(true);
      return guard.cachedResponse(cached);
    }

    const userPrompt = `Outline:\n${outline}\n\nAudience: ${audience || "coaches and consultants"}\nGoal: ${goal || "drive booked calls"}`;

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: "system", content: SYSTEM }, { role: "user", content: userPrompt }],
        tools: [DECK_TOOL],
        tool_choice: { type: "function", function: { name: "build_deck" } },
      }),
    });

    if (!resp.ok) {
      if (resp.status === 429) return new Response(JSON.stringify({ error: "Rate limited" }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (resp.status === 402) return new Response(JSON.stringify({ error: "AI credits exhausted" }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      const txt = await resp.text();
      console.error("AI gateway error:", resp.status, txt);
      throw new Error(`AI gateway error: ${resp.status}`);
    }

    const data = await resp.json();
    const tool = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!tool?.function?.arguments) throw new Error("AI did not return structured deck");
    const parsed = JSON.parse(tool.function.arguments);

    await guard.saveCache(cacheKey, parsed);
    await guard.logUsage(false);

    return new Response(JSON.stringify(parsed), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("deck-generate error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
