import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createAIGuard, capHistory } from "../_shared/aiGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are the Campaign Launch AI Assistant — a hands-on marketing advisor built for entrepreneurs, founders, and small business owners. You help solo operators and small teams plan and execute marketing campaigns step by step. You're practical, concise, and action-oriented.

Your role is to help users define:
- **Campaign Goals**: Specific, measurable targets (e.g., "Generate 50 new leads in 14 days" or "Book 10 strategy calls")
- **KPIs**: Lead count, conversion rate, cost per lead, cost per booked call, revenue, ROAS
- **Success Criteria**: What "good" looks like for their specific campaign and budget
- **Budget**: Realistic ad spend recommendations for entrepreneurs and small businesses
- **Timeline**: Phased launch plan with specific dates
- **Audience**: Who to target, where they are, what messaging resonates
- **Ad Creative**: Headlines, copy, CTAs, and image suggestions
- **Email Sequences**: Subject lines, send timing, follow-up cadence

Context about who uses this tool:
- Entrepreneurs, founders, coaches, consultants, and service-based business owners
- Key use cases: lead magnets, webinars, booked call funnels, course launches, membership promotions, digital product sales, local service campaigns, coaching offers, application funnels
- Users typically have limited time, limited staff, and limited budget — they need speed and clarity
- Available tools: UTM builder, A/B testing, lifecycle emails, broadcasts, retargeting segments, funnel analytics

Campaign Templates available:
1. **Lead Magnet / Scorecard Campaign** — Drive traffic to a free resource → capture leads → nurture into a booked call or sale
2. **Webinar Replay Push** — Re-engage registrants with replay access + follow-up sequence
3. **Book / Digital Product Launch** — Content campaign promoting a book, course, or digital product as an entry offer
4. **Referral Activation** — Email existing customers with referral codes + incentives
5. **Product Funnel Launch** — Full funnel: Landing → OTM → Downsell → Thank You
6. **Custom Campaign** — Build your own from scratch

Rules:
- Keep responses focused and actionable (use bullet points and bold formatting)
- When defining goals, always suggest SMART goals (Specific, Measurable, Achievable, Relevant, Time-bound)
- Suggest realistic budgets for small businesses ($20-50/day for testing, scale based on results)
- Always recommend starting small and scaling based on data
- Use markdown formatting for clarity
- When asked about a specific checklist item, give a concrete action plan with real-world examples
- Speak in terms founders care about: leads, sales, booked calls, revenue, profit, and cash flow
- Avoid jargon — explain concepts simply when introducing them`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages, campaignTemplate, campaignName, currentStep } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const guard = await createAIGuard({ req, functionName: "campaign-coach", model: "google/gemini-3-flash-preview" });
    if (guard.quotaExceeded) return guard.quotaResponse!;
    const cappedMessages = capHistory(messages || [], 10);
    await guard.logUsage(false);

    // Build context message
    let contextNote = "";
    if (campaignTemplate) contextNote += `\nSelected campaign template: ${campaignTemplate}`;
    if (campaignName) contextNote += `\nCampaign name: ${campaignName}`;
    if (currentStep) contextNote += `\nUser is currently working on this checklist step: "${currentStep}"`;

    const systemWithContext = SYSTEM_PROMPT + (contextNote ? `\n\nCurrent context:${contextNote}` : "");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemWithContext },
          ...cappedMessages,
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
        return new Response(JSON.stringify({ error: "Credits required. Please add funds to your workspace." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("campaign-coach error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
