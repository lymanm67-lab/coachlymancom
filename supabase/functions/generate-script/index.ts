import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";
import { createAIGuard } from "../_shared/aiGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const { topic, style } = await req.json();

    if (!topic) {
      return new Response(JSON.stringify({ error: "topic is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Input validation
    if (typeof topic !== "string" || topic.length > 1000) {
      return new Response(JSON.stringify({ error: "topic must be under 1000 characters" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (style && (typeof style !== "string" || style.length > 500)) {
      return new Response(JSON.stringify({ error: "style must be under 500 characters" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const guard = await createAIGuard({ req, functionName: "generate-script", model: "google/gemini-3-flash-preview" });
    if (guard.quotaExceeded) return guard.quotaResponse!;
    const cacheKey = { topic, style };
    const cached = await guard.getCached(cacheKey);
    if (cached) {
      await guard.logUsage(true);
      return guard.cachedResponse(cached);
    }

    const systemPrompt = `You are an expert cinematic video prompt writer. Given a topic or idea, generate a vivid, detailed motion prompt optimized for AI video generation (text-to-video or image-to-video).

Your prompt should:
- Describe specific camera movements (slow zoom, pan, dolly, tracking shot)
- Include lighting details (golden hour, soft diffused, dramatic shadows)
- Mention mood and atmosphere (serene, energetic, mysterious)
- Be 1-3 sentences, concise but evocative
- Focus on motion and visual storytelling

Return ONLY the prompt text, nothing else. No quotes, no labels, no explanation.`;

    const userMessage = style
      ? `Topic: ${topic}\nStyle: ${style}`
      : `Topic: ${topic}`;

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
          { role: "user", content: userMessage },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds in Settings." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errText = await response.text();
      console.error("AI gateway error:", response.status, errText);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const script = data.choices?.[0]?.message?.content?.trim();

    if (!script) {
      throw new Error("No script generated");
    }

    const result = { script };
    await guard.saveCache(cacheKey, result);
    await guard.logUsage(false);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-script error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
