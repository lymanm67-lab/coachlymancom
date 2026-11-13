import { createAIGuard } from "../_shared/aiGuard.ts";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";
// Generates Instagram comment-to-DM trigger config from a plain-English brief.
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const __guard = await createAIGuard({ req, functionName: "social-trigger-assist", model: "google/gemini-3-flash-preview" });
    if (__guard.quotaExceeded) return __guard.quotaResponse!;
    __guard.logUsage(false).catch(() => {});
    const { brief } = await req.json();
    if (!brief) throw new Error("brief required");

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY missing");

    const systemPrompt = `You configure social media auto-responder triggers (comment-to-DM style, like ManyChat).
Given a brief about what the user wants to promote, return optimal trigger config.
Rules:
- keyword: ONE short uppercase word the audience will comment (e.g. GUIDE, FREE, PLAYBOOK). Memorable, on-brand.
- public_reply: short, warm comment reply (under 80 chars). Use 1 emoji max. NO em-dashes.
- dm_text: friendly DM under 280 chars with the link/offer. Sound human. Include a soft CTA. NO em-dashes.
- tags: 1-3 lowercase kebab-case tags for segmenting (e.g. guide-downloader).
- trigger_type: 'instagram_comment' if it's about a post/comment, 'keyword' if it's about DMs.
- name: short internal label (e.g. "IG Guide Magnet").`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: brief },
        ],
        tools: [{
          type: "function",
          function: {
            name: "build_trigger",
            description: "Return the trigger configuration",
            parameters: {
              type: "object",
              properties: {
                name: { type: "string" },
                trigger_type: { type: "string", enum: ["instagram_comment", "keyword", "exact_match", "first_message"] },
                keyword: { type: "string" },
                public_reply: { type: "string" },
                dm_text: { type: "string" },
                tags: { type: "array", items: { type: "string" } },
              },
              required: ["name", "trigger_type", "keyword", "public_reply", "dm_text", "tags"],
              additionalProperties: false,
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "build_trigger" } },
      }),
    });

    if (res.status === 429) {
      return new Response(JSON.stringify({ error: "Rate limit hit, try again in a moment." }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (res.status === 402) {
      return new Response(JSON.stringify({ error: "AI credits exhausted. Add funds in workspace settings." }), {
        status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!res.ok) {
      const t = await res.text();
      console.error("gateway error", res.status, t);
      throw new Error(`AI gateway ${res.status}`);
    }

    const data = await res.json();
    const call = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!call) throw new Error("No tool call returned");
    const args = JSON.parse(call.function.arguments);

    return new Response(JSON.stringify(args), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("trigger-assist error", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
