import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { anonHourlyLimit, safeChat } from "../_shared/anonLimit.ts";
import { createAIGuard } from "../_shared/aiGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const MASKS = [
  "The Performer — hides behind achievements to avoid rejection of their true self",
  "The Pleaser — agrees with everyone to avoid conflict and disapproval",
  "The Controller — micromanages everything to avoid the unpredictability of rejection",
  "The Avoider — withdraws from situations where rejection is possible",
  "The Joker — uses humor to deflect vulnerability and keep people at a safe distance",
  "The Perfectionist — delays action until everything is 'perfect' to avoid criticism",
];

const CANT_LETTERS = {
  C: "Cost — 'The price is too high' / fear of what rejection will cost you",
  A: "Authority — 'I don't have the power/right' / deferring to others",
  N: "Need — 'I don't really need this' / minimizing your desires",
  T: "Trust — 'I can't trust this will work out' / fear of vulnerability",
};

const FIST_STAGES = {
  facts: "Stuck at Facts — still processing what happened",
  interpretation: "Stuck at Interpretation — creating a limiting narrative",
  story: "Stuck at Story — the narrative has become identity",
  truth: "Arrived at Truth — seeing clearly and ready to act",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __limited = await anonHourlyLimit(req, "rejection-reframe", 10, corsHeaders);
  if (__limited) return __limited;

  try {
    const __guard = await createAIGuard({ req, functionName: "rejection-reframe", model: "google/gemini-3-flash-preview" });
    if (__guard.quotaExceeded) return __guard.quotaResponse!;
    __guard.logUsage(false).catch(() => {});
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const { situation, interpretation, emotion, truth, action_taken, domain } = await req.json();

    const systemPrompt = `You are a behavioral coaching AI embedded in "The Rejection Advantage™" platform by Dr. Lyman Montgomery. You analyze rejection journal entries using three proprietary frameworks:

1. **CAN'T Model** — Which limiting mindset is at play?
   - C (Cost): Fear of what rejection will cost them
   - A (Authority): Believing they lack power or permission  
   - N (Need): Minimizing their own desires/needs
   - T (Trust): Fear of vulnerability, can't trust the outcome

2. **F.I.S.T. Framework** — Where is the person stuck?
   - Facts: Still processing raw events
   - Interpretation: Creating a limiting narrative about the facts
   - Story: The narrative has become part of their identity
   - Truth: They've separated fact from fiction and are ready to act

3. **Shattered Masks** — Which mask are they wearing to avoid rejection?
   - The Performer: Hides behind achievements
   - The Pleaser: Agrees to avoid disapproval
   - The Controller: Micromanages to avoid unpredictability
   - The Avoider: Withdraws from rejection-risk situations
   - The Joker: Uses humor to deflect vulnerability
   - The Perfectionist: Delays action to avoid criticism

You MUST respond using the "analyze_rejection" tool.`;

    const userPrompt = `Analyze this rejection journal entry:

**Domain**: ${domain}
**Situation**: ${situation}
**Initial Interpretation**: ${interpretation || "Not provided"}
**Emotions**: ${emotion || "Not provided"}
**Truth/Reframe**: ${truth || "Not provided"}
**Action Taken**: ${action_taken || "Not provided"}`;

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
          { role: "user", content: userPrompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "analyze_rejection",
              description: "Analyze a rejection entry and return framework mappings plus a coaching reframe",
              parameters: {
                type: "object",
                properties: {
                  cant_letter: {
                    type: "string",
                    enum: ["C", "A", "N", "T"],
                    description: "Which CAN'T Model letter best describes this rejection pattern",
                  },
                  cant_explanation: {
                    type: "string",
                    description: "Brief 1-sentence explanation of why this CAN'T letter applies",
                  },
                  fist_stage: {
                    type: "string",
                    enum: ["facts", "interpretation", "story", "truth"],
                    description: "Which F.I.S.T. stage the person is currently at",
                  },
                  fist_explanation: {
                    type: "string",
                    description: "Brief 1-sentence explanation of the F.I.S.T. stage",
                  },
                  mask_type: {
                    type: "string",
                    enum: ["performer", "pleaser", "controller", "avoider", "joker", "perfectionist"],
                    description: "Which Shattered Mask is being worn",
                  },
                  mask_explanation: {
                    type: "string",
                    description: "Brief 1-sentence explanation of why this mask applies",
                  },
                  reframe: {
                    type: "string",
                    description: "A 2-3 sentence coaching reframe that helps them move from I CAN'T to I WILL. Be direct, warm, and actionable.",
                  },
                },
                required: ["cant_letter", "cant_explanation", "fist_stage", "fist_explanation", "mask_type", "mask_explanation", "reframe"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "analyze_rejection" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded, please try again later." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) throw new Error("No tool call in response");

    const analysis = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify(analysis), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("rejection-reframe error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
