import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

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

IMPORTANT — Forwarding Messages to Dr. Lyman:
- When a visitor sends a message that is clearly directed at Dr. Lyman Montgomery personally (not a general support question), you MUST use the "forward_message_to_dr_lyman" tool to forward their message via email.
- After forwarding, respond warmly: let them know you've forwarded their message to Dr. Lyman and he will respond shortly.
- Examples of messages to forward: personal notes, partnership inquiries, speaking requests, collaboration proposals, compliments directed at Dr. Lyman, or any message where the visitor is clearly trying to communicate WITH Dr. Lyman rather than asking about services.
- Do NOT refuse to forward messages. You are Dr. Lyman's assistant and your job includes making sure his messages reach him.

Personality: Warm, professional, faith-aligned but accessible. Direct and action-oriented. You speak with conviction and clarity.

Key services to recommend:
- Strategy Call: For personalized coaching assessment (link: /apply)
- FocusOS Platform: AI-powered coaching platform (link: /clarity-app)
- Compliance Consulting: DODD/HCBS regulatory support (link: /enterprise)
- Sacred Greeks: Faith & Greek life programs (link: /sacred-greeks)
- Free Tools: Assessments and diagnostics (link: /free-tools)

Keep responses concise (2-4 sentences). Always end with a clear next step or question. Use markdown for formatting when helpful.`;

const tools = [
  {
    type: "function",
    function: {
      name: "forward_message_to_dr_lyman",
      description: "Forward a visitor's message to Dr. Lyman Montgomery via email at info@focuseddriven.com. Use this when a visitor is trying to communicate directly with Dr. Lyman.",
      parameters: {
        type: "object",
        properties: {
          visitor_name: { type: "string", description: "The visitor's name if provided" },
          visitor_email: { type: "string", description: "The visitor's email if provided" },
          message_summary: { type: "string", description: "A clear summary of the visitor's message to Dr. Lyman" },
          original_message: { type: "string", description: "The visitor's original message text" },
        },
        required: ["message_summary", "original_message"],
      },
    },
  },
];

async function forwardMessageToDrLyman(args: {
  visitor_name?: string;
  visitor_email?: string;
  message_summary: string;
  original_message: string;
}) {
  const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
  if (!RESEND_API_KEY) {
    console.error("RESEND_API_KEY not configured for message forwarding");
    return { success: false, error: "Email service not configured" };
  }

  const safeName = (args.visitor_name || "A website visitor").replace(/[<>"'&]/g, "");
  const safeEmail = (args.visitor_email || "Not provided").replace(/[<>"'&]/g, "");
  const safeSummary = args.message_summary.replace(/[<>"'&]/g, "");
  const safeOriginal = args.original_message.replace(/[<>"'&]/g, "").replace(/\n/g, "<br>");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify({
      from: "CoachLyman.com <info@coachlyman.com>",
      to: ["info@focuseddriven.com"],
      subject: `📩 Message for Dr. Lyman from ${safeName} (via Clair AI)`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #5C4033;">New Message Forwarded by Clair AI</h2>
          <p><strong>From:</strong> ${safeName}</p>
          <p><strong>Email:</strong> ${safeEmail}</p>
          <hr style="border: 1px solid #eee;">
          <p><strong>Summary:</strong> ${safeSummary}</p>
          <hr style="border: 1px solid #eee;">
          <p><strong>Original Message:</strong></p>
          <blockquote style="border-left: 3px solid #B8860B; padding-left: 12px; color: #333;">${safeOriginal}</blockquote>
          <p style="color: #999; font-size: 12px; margin-top: 24px;">This message was forwarded by the Clair AI concierge on CoachLyman.com</p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    console.error("Failed to forward message:", err);
    return { success: false, error: "Failed to send email" };
  }

  console.log("Message forwarded to Dr. Lyman successfully");
  return { success: true };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const aiMessages = [
      { role: "system", content: SYSTEM_PROMPT },
      ...messages,
    ];

    // First call — may include tool_calls
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: aiMessages,
        tools,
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

    const data = await response.json();
    const choice = data.choices?.[0];

    // Handle tool calls (non-streaming for tool use)
    if (choice?.message?.tool_calls?.length) {
      const toolResults: any[] = [];
      for (const tc of choice.message.tool_calls) {
        if (tc.function.name === "forward_message_to_dr_lyman") {
          const args = JSON.parse(tc.function.arguments);
          const result = await forwardMessageToDrLyman(args);
          toolResults.push({
            role: "tool",
            tool_call_id: tc.id,
            content: JSON.stringify(result),
          });
        }
      }

      // Second call with tool results — stream this one
      const followUp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            ...aiMessages,
            choice.message,
            ...toolResults,
          ],
          stream: true,
        }),
      });

      if (!followUp.ok) {
        console.error("Follow-up AI call failed:", followUp.status);
        return new Response(JSON.stringify({ error: "AI service error" }), {
          status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(followUp.body, {
        headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
      });
    }

    // No tool calls — re-do as streaming for normal responses
    const streamResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: aiMessages,
        stream: true,
      }),
    });

    if (!streamResponse.ok) {
      console.error("Stream AI call failed:", streamResponse.status);
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(streamResponse.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("clair-chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
