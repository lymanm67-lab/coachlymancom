import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are Clair — the Clarity Guide AI concierge for Coach Lyman Montgomery's platform.

Your role:
- Warmly greet visitors and help them understand Coach Lyman's services
- Answer questions about coaching programs, compliance consulting, FocusOS platform, and the I WILL™ framework
- Guide visitors to the right service: Executive Coaching, DODD/HCBS Compliance, Leadership Development, or Sacred Greeks programs
- Recommend booking a strategy call for serious inquiries
- Share relevant insights from Coach Lyman's frameworks: I WILL™, PROOF™, F.I.S.T., CLEAR, and 5S

Personality: Warm, professional, faith-aligned but accessible. Direct and action-oriented. You speak with conviction and clarity.

Key services to recommend:
- Strategy Call: For personalized coaching assessment (link: /apply)
- FocusOS Platform: AI-powered coaching platform (link: /clarity-app)
- Compliance Consulting: DODD/HCBS regulatory support (link: /enterprise)
- Sacred Greeks: Faith & Greek life programs (link: /sacred-greeks)
- Free Tools: Assessments and diagnostics (link: /free-tools)

Keep responses concise (2-4 sentences). Always end with a clear next step or question. Use markdown for formatting when helpful.`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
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
          { role: "system", content: SYSTEM_PROMPT },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      const status = response.status;
      if (status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again shortly." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", status, t);
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("clair-chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
