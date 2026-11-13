import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { createAIGuard } from "../_shared/aiGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPTS: Record<string, string> = {
  "outreach-email": "You are an elite cold-outreach copywriter. Write a concise, warm, specific cold pitch email (under 150 words) tailored to the platform and brand lane. No em dashes. Subject line on first line.",
  "dm-script": "Write a short LinkedIn or Instagram DM (under 70 words) that opens a real conversation. Friendly, specific, no pitch on first message. No em dashes.",
  "follow-up": "Write 3 progressively shorter follow-up messages, numbered 1, 2, 3. Polite, value-driven, never pushy. No em dashes.",
  "guest-pitch": "Write a podcast guest pitch with: hook, 3 episode topic angles, why this audience needs it, social proof bullet, soft CTA. Under 200 words. No em dashes.",
  "webinar-proposal": "Draft a webinar/workshop proposal for an association or community: title, audience outcome, 3 key takeaways, format, and bio blurb. No em dashes.",
  "audience-fit-summary": "Analyze the opportunity. Output: (1) Why this audience matches in 2 sentences. (2) Recommended hook. (3) 3 key teaching points. (4) Best CTA. (5) Best lead magnet to offer. Markdown bullets. No em dashes.",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);try {
    const __guard = await createAIGuard({ req, functionName: "bopa-ai", model: "google/gemini-3-flash-preview" });
    if (__guard.quotaExceeded) return __guard.quotaResponse!;
    __guard.logUsage(false).catch(() => {});
    const { type, opportunity, brandLane, offers } = await req.json();
    const sys = SYSTEM_PROMPTS[type];
    if (!sys) {
      return new Response(JSON.stringify({ error: "Unknown type" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const userPrompt = `Opportunity:\n${JSON.stringify(opportunity, null, 2)}\n\nBrand lane: ${brandLane?.name ?? "n/a"}\nAvailable offers: ${JSON.stringify(offers ?? [])}`;

    // Auth + quota check
    const authHeader = req.headers.get("Authorization");
    let userId: string | null = null;
    if (authHeader) {
      const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
        global: { headers: { Authorization: authHeader } },
      });
      const { data: { user } } = await supabase.auth.getUser();
      userId = user?.id ?? null;
      if (userId) {
        const { data: usage } = await supabase.rpc("get_daily_ai_usage", { _user_id: userId });
        if ((usage ?? 0) >= 100) {
          return new Response(JSON.stringify({ error: "Daily AI quota reached (100/day)" }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        }
      }
    }

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [{ role: "system", content: sys }, { role: "user", content: userPrompt }],
      }),
    });

    if (!aiResp.ok) {
      if (aiResp.status === 429) return new Response(JSON.stringify({ error: "Rate limit, try again shortly." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (aiResp.status === 402) return new Response(JSON.stringify({ error: "AI credits exhausted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      const t = await aiResp.text();
      console.error("AI error", aiResp.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const json = await aiResp.json();
    const content = json.choices?.[0]?.message?.content ?? "";

    // Log usage
    if (userId) {
      const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
      await supabase.from("ai_usage_log").insert({ user_id: userId, function_name: "bopa-ai", model: "google/gemini-3-flash-preview", cache_hit: false, call_count: 1 });
    }

    return new Response(JSON.stringify({ content }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("bopa-ai error", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
