// Generates a structured magazine outline from a topic prompt using Lovable AI.
// Returns JSON pages that the client renders to images for the flipbook system.
import { createAIGuard, corsHeaders } from "../_shared/aiGuard.ts";

const MODEL = "google/gemini-3-flash-preview";

interface PageJson {
  type: "cover" | "toc" | "article" | "quote" | "cta" | "back";
  title?: string;
  subtitle?: string;
  body?: string;
  quote?: string;
  attribution?: string;
  bullets?: string[];
  cta_text?: string;
  cta_url?: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json();
    const topic = String(body.topic || "").trim();
    const pageCount = Math.max(4, Math.min(20, Number(body.pageCount) || 8));
    const pillar = ["faith", "compliance", "coaching"].includes(body.pillar) ? body.pillar : "coaching";
    const tone = String(body.tone || "authoritative, motivating").slice(0, 200);
    const ctaUrl = String(body.ctaUrl || "https://www.coachlyman.com").slice(0, 500);

    if (!topic || topic.length < 3) {
      return new Response(JSON.stringify({ error: "topic is required (min 3 chars)" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const guard = await createAIGuard({ req, functionName: "flipbook-generate", model: MODEL, allowAnon: false });
    if (guard.quotaExceeded) return guard.quotaResponse!;

    const cacheKey = { topic, pageCount, pillar, tone };
    const cached = await guard.getCached(cacheKey);
    if (cached) {
      await guard.logUsage(true);
      return guard.cachedResponse(cached);
    }

    const system = `You are a senior magazine editor writing for entrepreneurs and founders.
Write in a ${tone} voice. Pillar focus: ${pillar}.
HARD RULES:
- NEVER use em-dashes (—) or en-dashes (–). Use commas, periods, or colons instead.
- Plain language, no jargon, no fluff.
- Short paragraphs (2 to 4 sentences max).
- Output a complete magazine of exactly ${pageCount} pages.
- Page 1 must be type "cover" with a punchy title and subtitle.
- Page 2 must be type "toc" listing the article titles.
- Include 1 to 2 "quote" pages with a memorable line and attribution.
- Final page must be type "cta" with a clear next step pointing to ${ctaUrl}.
- All other pages should be "article" with title, body (200 to 350 words), and 3 to 5 bullets of key takeaways.`;

    const user = `Topic: ${topic}

Generate the full magazine JSON now.`;

    const tools = [
      {
        type: "function",
        function: {
          name: "publish_magazine",
          description: "Publish the structured magazine pages.",
          parameters: {
            type: "object",
            properties: {
              title: { type: "string" },
              subtitle: { type: "string" },
              pages: {
                type: "array",
                minItems: pageCount,
                maxItems: pageCount,
                items: {
                  type: "object",
                  properties: {
                    type: { type: "string", enum: ["cover", "toc", "article", "quote", "cta", "back"] },
                    title: { type: "string" },
                    subtitle: { type: "string" },
                    body: { type: "string" },
                    quote: { type: "string" },
                    attribution: { type: "string" },
                    bullets: { type: "array", items: { type: "string" } },
                    cta_text: { type: "string" },
                    cta_url: { type: "string" },
                  },
                  required: ["type"],
                  additionalProperties: false,
                },
              },
            },
            required: ["title", "pages"],
            additionalProperties: false,
          },
        },
      },
    ];

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${Deno.env.get("LOVABLE_API_KEY")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        tools,
        tool_choice: { type: "function", function: { name: "publish_magazine" } },
      }),
    });

    if (!aiResp.ok) {
      const errText = await aiResp.text();
      console.error("AI gateway error", aiResp.status, errText);
      if (aiResp.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit reached, try again shortly." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResp.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Add funds in workspace settings." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ error: "AI generation failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiData = await aiResp.json();
    const toolCall = aiData?.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) {
      return new Response(JSON.stringify({ error: "AI returned no structured output" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let parsed: { title: string; subtitle?: string; pages: PageJson[] };
    try {
      parsed = JSON.parse(toolCall.function.arguments);
    } catch {
      return new Response(JSON.stringify({ error: "Failed to parse AI output" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Sanitize: strip dashes from all text fields
    const stripDashes = (s?: string) => (s ? s.replace(/[—–]/g, ", ").replace(/\s{2,}/g, " ").trim() : s);
    parsed.title = stripDashes(parsed.title) || parsed.title;
    parsed.subtitle = stripDashes(parsed.subtitle);
    parsed.pages = (parsed.pages || []).map((p) => ({
      ...p,
      title: stripDashes(p.title),
      subtitle: stripDashes(p.subtitle),
      body: stripDashes(p.body),
      quote: stripDashes(p.quote),
      attribution: stripDashes(p.attribution),
      bullets: p.bullets?.map((b) => stripDashes(b) || b),
    }));

    const result = { title: parsed.title, subtitle: parsed.subtitle, pillar, pages: parsed.pages };
    await guard.saveCache(cacheKey, result);
    await guard.logUsage(false);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("flipbook-generate error", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
