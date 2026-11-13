import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { safeChat } from "../_shared/anonLimit.ts";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";
import { createAIGuard } from "../_shared/aiGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);try {
    const __guard = await createAIGuard({ req, functionName: "campaign-ai-advisor", model: "google/gemini-3-flash-preview" });
    if (__guard.quotaExceeded) return __guard.quotaResponse!;
    __guard.logUsage(false).catch(() => {});
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          {
            role: "system",
            content: `You are an expert AI marketing strategist and ad campaign advisor built for entrepreneurs, founders, and small business owners. You specialize in Meta Ads, Google Ads, and LinkedIn Ads for coaches, consultants, service providers, course creators, and founder-led businesses.

Your role:
- Analyze campaign data and provide specific, actionable recommendations
- Recommend the best platform based on objective, audience, budget, and offer type
- Suggest targeting strategies, messaging hooks, and creative directions
- Identify gaps and risks in campaign setup
- Provide budget allocation and testing recommendations
- Flag missing tracking or funnel elements
- Give post-launch optimization guidance

Always be specific, not generic. Reference the actual campaign data provided. Format responses with clear headers and bullet points. Keep language direct and actionable — like a hands-on growth advisor helping a founder make smart marketing decisions.

Speak in terms entrepreneurs care about: leads, booked calls, sales, cost per acquisition, return on ad spend, and profit. Avoid jargon. Assume the user is wearing multiple hats with limited time and budget.

Platform selection guidelines:
- Meta Ads: Best for awareness, lead gen, retargeting, digital products, coaching offers, and service promotions. Start here for most campaigns. Great for entrepreneurs testing new offers.
- Google Ads: Best for high-intent searches, specific solutions, local services, and "I need this now" buyers. Ideal for service businesses, consultants, and local entrepreneurs.
- LinkedIn Ads: Best for B2B offers, executive-level targeting, thought leadership, and professional services. Higher cost per lead but higher lead quality — best for founders selling premium or high-ticket offers.`
          },
          ...safeChat(messages),
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limits exceeded, please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required, please add funds to your Lovable AI workspace." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("campaign-ai-advisor error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
