import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders, createAIGuard } from "../_shared/aiGuard.ts";

const MODEL = "google/gemini-2.5-pro";

const CAMPAIGN_TOOL = {
  type: "function",
  function: {
    name: "build_auction_campaign",
    description: "Generate a 96-hour auction-style campaign: 7 emails + 5 social posts + landing page hook.",
    parameters: {
      type: "object",
      properties: {
        landing_hook: { type: "string", description: "One-sentence hook for the landing page above the fold." },
        emails: {
          type: "array",
          minItems: 7,
          maxItems: 7,
          items: {
            type: "object",
            properties: {
              send_at_label: { type: "string", description: "When to send, e.g. 'Day 1, 9am'" },
              subject: { type: "string" },
              preview: { type: "string" },
              body: { type: "string", description: "Plain text body, no HTML." },
            },
            required: ["send_at_label", "subject", "preview", "body"],
            additionalProperties: false,
          },
        },
        social_posts: {
          type: "array",
          minItems: 5,
          maxItems: 5,
          items: {
            type: "object",
            properties: {
              platform: { type: "string", enum: ["facebook", "instagram", "linkedin", "twitter", "threads"] },
              hook: { type: "string" },
              body: { type: "string" },
              cta: { type: "string" },
            },
            required: ["platform", "hook", "body", "cta"],
            additionalProperties: false,
          },
        },
      },
      required: ["landing_hook", "emails", "social_posts"],
      additionalProperties: false,
    },
  },
};

const SYSTEM = `You are a direct-response copywriter trained on the Clients on Demand (COD) "Auction Campaign Playbook".

The Auction Campaign is a 96-hour, scarcity-driven offer launch:
- Day 1: open the auction (announce + reframe the problem)
- Day 2: stack the value + social proof
- Day 3: handle objections + call out the fence-sitters
- Day 4: final hours + last-call urgency

Tone: confident, specific, no hype. Speak to coaches, consultants, and founders. No em-dashes. No therapy-speak.`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const body = await req.json();
    const { offer_name, audience, transformation, price, urgency_reason } = body || {};
    if (!offer_name || !audience || !transformation) {
      return new Response(JSON.stringify({ error: "offer_name, audience, transformation are required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const guard = await createAIGuard({ req, functionName: "auction-campaign-generate", model: MODEL, allowAnon: false });
    if (guard.quotaExceeded) return guard.quotaResponse!;

    const cacheKey = { offer_name, audience, transformation, price, urgency_reason };
    const cached = await guard.getCached(cacheKey);
    if (cached) {
      await guard.logUsage(true);
      return guard.cachedResponse(cached);
    }

    const userPrompt = `Build a 96-hour auction campaign.

Offer: ${offer_name}
Audience: ${audience}
Transformation: ${transformation}
Price: ${price || "n/a"}
Urgency reason: ${urgency_reason || "limited seats"}`;

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: "system", content: SYSTEM }, { role: "user", content: userPrompt }],
        tools: [CAMPAIGN_TOOL],
        tool_choice: { type: "function", function: { name: "build_auction_campaign" } },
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
    if (!tool?.function?.arguments) throw new Error("AI did not return structured campaign");
    const parsed = JSON.parse(tool.function.arguments);

    await guard.saveCache(cacheKey, parsed);
    await guard.logUsage(false);

    return new Response(JSON.stringify(parsed), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("auction-campaign-generate error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
