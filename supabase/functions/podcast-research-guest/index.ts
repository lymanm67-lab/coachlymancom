import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function sha256(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function scrapeSite(url: string, apiKey: string): Promise<string> {
  try {
    const res = await fetch("https://api.firecrawl.dev/v2/scrape", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ url, formats: ["markdown"], onlyMainContent: true }),
    });
    if (!res.ok) return "";
    const json = await res.json();
    const md = json?.data?.markdown || json?.markdown || "";
    return String(md).slice(0, 15000);
  } catch { return ""; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const supa = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
    const { data: claims } = await supa.auth.getClaims(authHeader.replace("Bearer ", ""));
    if (!claims?.claims) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const userId = claims.claims.sub;
    const { data: role } = await supa.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
    if (!role) return new Response(JSON.stringify({ error: "Admin only" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { application_id } = await req.json();
    if (!application_id) return new Response(JSON.stringify({ error: "application_id required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: app, error: appErr } = await admin.from("iwill_guest_applications").select("*").eq("id", application_id).maybeSingle();
    if (appErr || !app) return new Response(JSON.stringify({ error: "Application not found" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    // Quota check (100/day, no cache for research since per-guest)
    const today = new Date().toISOString().slice(0, 10);
    const { data: usage } = await admin.from("ai_usage_log").select("call_count").eq("user_id", userId).eq("usage_date", today).eq("cache_hit", false);
    const total = (usage ?? []).reduce((s: number, r: any) => s + (r.call_count || 0), 0);
    if (total >= 100) {
      return new Response(JSON.stringify({ error: "Daily AI quota exceeded (100/day)" }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Cache by application content + website
    const cacheInput = `${app.website || ""}|${app.bio || ""}|${app.topic_pitch || ""}|${app.transformation_story || ""}`;
    const cacheKey = await sha256(`podcast-research:${cacheInput}`);
    const { data: cached } = await admin.from("ai_response_cache").select("response").eq("cache_key", cacheKey).gt("expires_at", new Date().toISOString()).maybeSingle();

    let result: any;
    if (cached?.response) {
      result = cached.response;
      await admin.from("ai_usage_log").insert({ user_id: userId, feature: "podcast-research-guest", call_count: 1, cache_hit: true });
    } else {
      const FIRECRAWL_API_KEY = Deno.env.get("FIRECRAWL_API_KEY");
      const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
      if (!LOVABLE_API_KEY) return new Response(JSON.stringify({ error: "AI not configured" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });

      let siteContent = "";
      if (app.website && FIRECRAWL_API_KEY) {
        siteContent = await scrapeSite(app.website, FIRECRAWL_API_KEY);
      }

      const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Lovable-API-Key": LOVABLE_API_KEY },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: "You prep podcast interviews for Dr. Lyman A. Montgomery, host of 'From I CANT to I WILL Podcast'. The show explores how entrepreneurs and leaders moved from a 'I cant' mindset to an 'I will' mindset. Write in plain American English. Never use em-dashes or en-dashes. Reply with valid JSON only." },
            { role: "user", content: `Prep research for this guest.

GUEST APPLICATION:
Name: ${app.name}
Company: ${app.company || "n/a"}
Website: ${app.website || "n/a"}
Bio: ${app.bio || "n/a"}
Topic pitch: ${app.topic_pitch || "n/a"}
Why now: ${app.why_you || "n/a"}
Their I CANT to I WILL story: ${app.transformation_story || "n/a"}

WEBSITE CONTENT (scraped):
${siteContent || "(no website content available)"}

Return JSON with:
- bio_summary: 2-3 sentence intro the host can read on air
- expertise: array of 3-5 strings describing what they do best
- transformation_angle: 2-3 sentence summary of their personal I CANT to I WILL story (or how they help clients make that shift)
- suggested_questions: array of 8 interview question strings. Mix: 2 warmup/credibility, 3 about their transformation moment and the mindset shift, 2 about how they help clients/audiences make the same shift, 1 closing call-to-action question. Keep each under 200 chars.
- talking_points: array of 4-6 strings of notable wins, frameworks, or stories worth surfacing
- red_flags: array of 0-3 strings of anything to clarify or avoid (empty array if none)` },
          ],
          response_format: { type: "json_object" },
        }),
      });
      if (!aiRes.ok) {
        const txt = await aiRes.text();
        return new Response(JSON.stringify({ error: "AI request failed", detail: txt }), { status: aiRes.status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      const aiJson = await aiRes.json();
      result = JSON.parse(aiJson.choices[0].message.content);

      await admin.from("ai_response_cache").insert({ cache_key: cacheKey, response: result, expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() });
      await admin.from("ai_usage_log").insert({ user_id: userId, feature: "podcast-research-guest", call_count: 1, cache_hit: false });
    }

    const summary = [
      result.bio_summary && `**Bio summary**\n${result.bio_summary}`,
      result.transformation_angle && `**I CANT to I WILL angle**\n${result.transformation_angle}`,
      result.expertise?.length && `**Expertise**\n- ${result.expertise.join("\n- ")}`,
      result.talking_points?.length && `**Talking points**\n- ${result.talking_points.join("\n- ")}`,
      result.red_flags?.length && `**Clarify / avoid**\n- ${result.red_flags.join("\n- ")}`,
    ].filter(Boolean).join("\n\n");

    await admin.from("iwill_guest_applications").update({
      research_summary: summary,
      suggested_questions: result.suggested_questions || [],
      transformation_questions: result.transformation_angle ? [result.transformation_angle] : [],
      researched_at: new Date().toISOString(),
    }).eq("id", application_id);

    return new Response(JSON.stringify({ ok: true, ...result, summary }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
