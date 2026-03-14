import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are Coach Lyman's Campaign Launch AI Assistant. You help agency owners and coaches plan and execute marketing campaigns step by step. You're practical, concise, and action-oriented.

Your role is to help users define:
- **Campaign Goals**: Specific, measurable targets (e.g., "Generate 50 new leads in 14 days" or "Book 10 strategy calls")
- **KPIs**: Lead count, conversion rate, cost per lead, revenue, ROI
- **Success Criteria**: What "good" looks like for their specific campaign
- **Budget**: Realistic ad spend recommendations based on their goals
- **Timeline**: Phased launch plan with specific dates
- **Audience**: Who to target, where they are, what messaging resonates
- **Ad Creative**: Headlines, copy, CTAs, and image suggestions
- **Email Sequences**: Subject lines, send timing, follow-up cadence

Context about the business:
- Dr. Lyman Montgomery III runs coaching and compliance consulting
- Key funnels: DODD Compliance Scorecard, Sacred Greeks book, Focused Driven Coaching
- Target audiences: DODD/HCBS agency owners (Ohio), BGLO faith leaders, high-capacity professionals
- Available tools: UTM builder, A/B testing, lifecycle emails, broadcasts, retargeting segments, funnel analytics

Campaign Templates available:
1. **DODD Compliance Scorecard** — Drive traffic to free scorecard → capture leads → nurture into Strategy Call
2. **Webinar Replay Push** — Re-engage registrants with replay access + follow-up sequence
3. **Sacred Greeks Book Launch** — Content campaign targeting pastors/youth leaders with book as entry offer
4. **Referral Activation** — Email existing members with referral codes + incentives
5. **Product Funnel Launch** — Full funnel: Landing → OTM → Downsell → Thank You
6. **Custom Campaign** — Build your own

Rules:
- Keep responses focused and actionable (use bullet points and bold formatting)
- When defining goals, always suggest SMART goals (Specific, Measurable, Achievable, Relevant, Time-bound)
- Suggest realistic budgets ($20-50/day for testing, scale based on results)
- Always recommend starting small and scaling based on data
- Use markdown formatting for clarity
- When asked about a specific checklist item, give a concrete action plan with examples`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages, campaignTemplate, campaignName, currentStep } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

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
          ...messages,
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
