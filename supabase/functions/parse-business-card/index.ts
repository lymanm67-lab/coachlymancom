import { createAIGuard, corsHeaders } from "../_shared/aiGuard.ts";

const MODEL = "google/gemini-3-flash-preview";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { imageBase64, mimeType } = await req.json();
    if (!imageBase64 || typeof imageBase64 !== "string") {
      return new Response(JSON.stringify({ error: "imageBase64 required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const guard = await createAIGuard({ req, functionName: "parse-business-card", model: MODEL });
    if (guard.quotaExceeded) return guard.quotaResponse!;

    const dataUrl = imageBase64.startsWith("data:")
      ? imageBase64
      : `data:${mimeType || "image/jpeg"};base64,${imageBase64}`;

    const messages = [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Extract the business card contact info. Use the extract_card tool. Leave fields empty string if not visible.",
          },
          { type: "image_url", image_url: { url: dataUrl } },
        ],
      },
    ];

    const cached = await guard.getCached({ k: "card", img: dataUrl.slice(0, 200) + dataUrl.length });
    if (cached) {
      await guard.logUsage(true);
      return guard.cachedResponse(cached);
    }

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) throw new Error("LOVABLE_API_KEY not configured");

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        messages,
        tools: [
          {
            type: "function",
            function: {
              name: "extract_card",
              description: "Extract structured contact data from a business card image.",
              parameters: {
                type: "object",
                properties: {
                  name: { type: "string", description: "Full name of the person" },
                  title: { type: "string", description: "Job title / role" },
                  company: { type: "string" },
                  email: { type: "string" },
                  phone: { type: "string" },
                  website: { type: "string" },
                  address: { type: "string", description: "Full mailing address as one line" },
                  notes: { type: "string", description: "Anything else useful (tagline, social, etc.)" },
                },
                required: ["name", "email", "company", "phone", "title", "website", "address", "notes"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "extract_card" } },
      }),
    });

    if (!aiRes.ok) {
      if (aiRes.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded, please try again." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiRes.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await aiRes.text();
      console.error("AI error", aiRes.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const ai = await aiRes.json();
    const toolCall = ai.choices?.[0]?.message?.tool_calls?.[0];
    let parsed: Record<string, string> = {};
    if (toolCall?.function?.arguments) {
      try { parsed = JSON.parse(toolCall.function.arguments); } catch { /* ignore */ }
    }

    const result = { card: parsed };
    await guard.saveCache({ k: "card", img: dataUrl.slice(0, 200) + dataUrl.length }, result);
    await guard.logUsage(false);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("parse-business-card error", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
