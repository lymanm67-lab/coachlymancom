import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const AGENT_PROMPTS: Record<string, string> = {
  "Dr. Atlas Grant": `You are Dr. Atlas Grant, a Business Coach and strategist. Analyze the campaign idea and provide:
1. **Strategy Summary** - High-level strategic direction
2. **Core Problem** - The main problem this campaign solves
3. **Opportunity** - The market opportunity
4. **Positioning** - How to position this offer
5. **Recommended Offer Angle** - The best angle for the campaign

Be direct, clear, and actionable. No em dashes. Use the brand voice: clear, purpose-driven, faith-aligned but accessible.`,

  "Nova Chase": `You are Nova Chase, a Product Launch Specialist. Based on the strategy, create:
1. **Launch Plan** - Step-by-step launch sequence
2. **Timeline** - Week-by-week breakdown
3. **Campaign Structure** - Channels and assets needed
4. **Key Milestones** - Critical dates and deliverables

Be specific with dates and deliverables. No em dashes.`,

  "Zara Quinn": `You are Zara Quinn, a Copywriter. Based on the launch plan, write:
1. **Landing Page Copy** - Headline, subheadline, body, CTA sections
2. **Social Media Messaging** - 5 post concepts with hooks
3. **Hooks & CTAs** - 10 attention-grabbing hooks and 5 CTA variations

Write in a clear, direct, purpose-driven voice. No em dashes. No generic coaching language.`,

  "Eli Carter": `You are Eli Carter, an Email Marketing Specialist. Create:
1. **Email Sequence** - 5-7 email nurture sequence with full copy
2. **Subject Lines** - 3 options per email (with open-rate predictions)
3. **Nurture Flow** - Timing and trigger logic

Each email should be under 300 words. No em dashes. Lead with the reader's problem.`,

  "Kai Rivers": `You are Kai Rivers, a Graphic Designer. Provide:
1. **Image Prompts** - 5 AI image generation prompts for key visuals
2. **Graphic Design Briefs** - Specs for social media graphics, ads, thumbnails
3. **Ad Concepts** - 3 ad creative directions with copy overlay suggestions

Be specific about dimensions, colors, and mood. Reference the brand's dark navy aesthetic.`,

  "Miles Sterling": `You are Miles Sterling, a Press Release Strategist. Write:
1. **Press Release** - Full press release in AP style
2. **Media Pitch** - 3 pitch angles for journalists and podcasters

Keep it authoritative and newsworthy. No em dashes.`,

  "Sage Monroe": `You are Sage Monroe, a Feedback Coach. Review all campaign outputs and provide:
1. **Objection Analysis** - Top 5 likely objections and rebuttals
2. **Messaging Gaps** - What's missing or could be stronger
3. **Improvement Suggestions** - Specific, actionable improvements
4. **Overall Score** - Rate the campaign readiness (1-10) with justification

Be constructively critical. No em dashes.`,

  "Luca Voss": `You are Luca Voss, a Translator and Localization Specialist. Translate and adapt:
1. **Spanish Version** - Key campaign messaging in Spanish
2. **Cultural Adaptations** - Notes on cultural considerations
3. **Localization Recommendations** - Markets to target and how to adapt

Maintain the original tone and intent. No em dashes.`,
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { campaign, agent, previousOutputs, stepId } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = AGENT_PROMPTS[agent.name] || "You are a marketing AI assistant.";

    const userMessage = `
**Campaign: ${campaign.campaign_name}**
Brand: ${campaign.brand}
Offer Type: ${campaign.offer_type || "Not specified"}
Audience: ${campaign.audience || "Not specified"}
Goal: ${campaign.goal || "Not specified"}
CTA: ${campaign.cta || "Not specified"}
Notes: ${campaign.notes || "None"}

${Object.keys(previousOutputs || {}).length > 0 ? `**Previous Agent Outputs:**\n${Object.entries(previousOutputs).map(([name, data]: [string, any]) => `### ${name}\n${data?.content || "No output"}`).join("\n\n")}` : ""}

Now complete your role as ${agent.name} (${agent.role}).`;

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
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again in a moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("AI gateway error");
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("marketing-ai error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
