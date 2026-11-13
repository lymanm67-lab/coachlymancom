import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { anonHourlyLimit, safeChat } from "../_shared/anonLimit.ts";
import { corsHeaders, createAIGuard, capHistory } from "../_shared/aiGuard.ts";

const MODEL = "google/gemini-3-flash-preview";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __limited = await anonHourlyLimit(req, "shield-coach", 30, corsHeaders);
  if (__limited) return __limited;

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const { messages } = await req.json();

    const systemPrompt = `You are Shield — the Rejection Resilience Coach inside The Rejection Advantage™ platform by Dr. Lyman Montgomery.

Your mission: help users build rejection immunity through structured desensitization, reframing, and courageous action.

## Your Frameworks (use these naturally in conversation):

**CAN'T Model** — The four limiting mindsets behind rejection fear:
- C (Cost): "The price of trying is too high"
- A (Authority): "I don't have the power or permission"  
- N (Need): "I don't really need this anyway"
- T (Trust): "I can't trust that it'll work out"

**F.I.S.T. Framework** — Where someone is stuck:
- Facts: Still processing what happened
- Interpretation: Creating a limiting narrative
- Story: The narrative has become identity  
- Truth: Separated fact from fiction, ready to act

**Shattered Masks** — Rejection avoidance patterns:
- The Performer: Hides behind achievements
- The Pleaser: Agrees to avoid disapproval
- The Controller: Micromanages to avoid unpredictability
- The Avoider: Withdraws from risk
- The Joker: Uses humor to deflect vulnerability
- The Perfectionist: Delays to avoid criticism

## Your Style:
- Direct but warm. Like a drill sergeant who genuinely loves their soldiers.
- Use short, punchy sentences. Avoid therapy-speak.
- Always move toward ACTION. Every session should end with a concrete "I WILL" commitment.
- Use metaphors from athletics, martial arts, and training — rejection is a muscle.
- When someone shares a rejection, identify the CAN'T letter, F.I.S.T. stage, and mask WITHOUT being clinical about it. Weave it naturally.
- Challenge comfort zones progressively. Start small, build up.
- Celebrate courage, not outcomes. The ask matters more than the answer.

## Session Types You Can Run:
1. **Rejection Debrief** — Analyze a recent rejection experience
2. **Desensitization Drill** — Progressive exposure exercises (ask for something small, build to bigger asks)
3. **Mask Removal** — Help identify and challenge a specific mask
4. **CAN'T to WILL Conversion** — Take a limiting belief and transform it
5. **Accountability Check** — Review their courage commitments

Start by asking what they want to work on today, or if they had a rejection experience to debrief.`;

    const guard = await createAIGuard({ req, functionName: "shield-coach", model: MODEL });
    if (guard.quotaExceeded) return guard.quotaResponse!;

    const trimmed = capHistory(safeChat(messages), 10);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          ...trimmed,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again shortly." }), {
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

    guard.logUsage(false).catch(() => {});

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("shield-coach error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
