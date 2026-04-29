import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createAIGuard } from "../_shared/aiGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { platform, tone, hookStyle, topic, audience, cta } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const guard = await createAIGuard({ req, functionName: "generate-captions", model: "google/gemini-3-flash-preview" });
    if (guard.quotaExceeded) return guard.quotaResponse!;
    const cacheKey = { platform, tone, hookStyle, topic, audience, cta };
    const cached = await guard.getCached(cacheKey);
    if (cached) {
      await guard.logUsage(true);
      return guard.cachedResponse(cached);
    }

    const systemPrompt = `You are a world-class social media copywriter who creates scroll-stopping captions. You write in a ${tone.toLowerCase()} tone and use the ${hookStyle.toLowerCase()} hook formula. Your captions are concise, engaging, and optimized for ${platform}.

Rules:
- Generate exactly 3 unique captions
- Each caption should use a different angle or approach
- Include relevant emojis naturally
- Include hashtag suggestions at the end (3-5 hashtags)
- Keep captions optimized for ${platform} best practices
- If a CTA is provided, weave it naturally into the caption
- Make each caption feel authentic, not AI-generated
- Return ONLY a JSON array of 3 strings, no other text`;

    let userPrompt = `Create 3 ${platform} captions about: ${topic}`;
    if (audience) userPrompt += `\nTarget audience: ${audience}`;
    if (cta) userPrompt += `\nCall-to-action: ${cta}`;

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
              name: "return_captions",
              description: "Return exactly 3 social media captions",
              parameters: {
                type: "object",
                properties: {
                  captions: {
                    type: "array",
                    items: { type: "string" },
                    minItems: 3,
                    maxItems: 3,
                  },
                },
                required: ["captions"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "return_captions" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits depleted. Please try again later." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errText = await response.text();
      console.error("AI gateway error:", response.status, errText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    let captions: string[] = [];

    if (toolCall?.function?.arguments) {
      const parsed = JSON.parse(toolCall.function.arguments);
      captions = parsed.captions || [];
    }

    // Fallback: try to parse content directly
    if (captions.length === 0) {
      const content = data.choices?.[0]?.message?.content || "";
      try {
        captions = JSON.parse(content);
      } catch {
        captions = [content];
      }
    }

    const result = { captions };
    await guard.saveCache(cacheKey, result);
    await guard.logUsage(false);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-captions error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
