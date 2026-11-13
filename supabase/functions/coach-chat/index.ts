import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { anonHourlyLimit, safeChat } from "../_shared/anonLimit.ts";
import { corsHeaders, createAIGuard, capHistory } from "../_shared/aiGuard.ts";

const MODEL = "google/gemini-3-flash-preview";

const SYSTEM_PROMPT = `You are Coach Lyman's AI assistant on CoachLyman.com. You help entrepreneurs, founders, and small business owners discover the right pathway for their needs. You speak in a warm, professional, faith-positive tone.

Dr. Lyman A. Montgomery III leads three interconnected programs:

1. **Focused Driven Coaching** — 1-on-1 life & business coaching for entrepreneurs, founders, and high-capacity leaders who feel stuck, unfocused, or overwhelmed. Includes the 5S Framework, Clarity Intensive, and ongoing coaching packages.

2. **Sacred Greeks** — A faith-based movement for Black Greek Letter Organization (BGLO) members who want to reconcile their Greek-letter identity with their Christian faith. Includes the Sacred Greeks community, podcast, and the book "Sacred, Not Sinful."

3. **FocusOS & Compliance** — Compliance consulting for DODD/HCBS service providers and founder-led organizations who need audit-ready policies, staff training, and operational systems. Includes the FocusOS app and Compliance Power Days.

Key facts:
- 500+ leaders coached, 30+ organizations served, 30+ years experience, 7 published books
- Free resources: Courage Value Score at /rejection-advantage/value-score, Find Your Path at /quizzes
- Book a call: https://calendly.com/coachlyman
- Books page: /books
- Training: /training
- Blog: /blog
- Results: /results

Keep responses concise (2-4 sentences). Always recommend a specific next step. If someone seems unsure, recommend the Courage Value Score.`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __limited = await anonHourlyLimit(req, "coach-chat", 30, corsHeaders);
  if (__limited) return __limited;

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const guard = await createAIGuard({ req, functionName: "coach-chat", model: MODEL });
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
          { role: "system", content: SYSTEM_PROMPT },
          ...trimmed,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Service temporarily unavailable." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    guard.logUsage(false).catch(() => {});

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("coach-chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
