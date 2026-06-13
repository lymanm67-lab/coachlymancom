import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const DAILY_QUOTA = 100;

async function sha256(s: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const { data: { user } } = await admin.auth.getUser(authHeader.replace("Bearer ", ""));
    if (!user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { data: roleData } = await admin.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle();
    if (!roleData) return new Response(JSON.stringify({ error: "Admin required" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const body = await req.json();
    const { topic, urls = [], extra = "", host_name = "Dr. Lyman Montgomery", show_title = "", style = "solo", target_minutes = 8 } = body;
    if (!topic && !urls.length) {
      return new Response(JSON.stringify({ error: "topic or urls required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Quota
    const today = new Date().toISOString().slice(0, 10);
    const { data: usageRows } = await admin.from("ai_usage_log").select("call_count").eq("user_id", user.id).eq("usage_date", today).eq("cache_hit", false);
    const used = (usageRows ?? []).reduce((s: number, r: any) => s + (r.call_count ?? 1), 0);
    if (used >= DAILY_QUOTA) {
      return new Response(JSON.stringify({ error: "Daily AI quota exceeded" }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Cache key
    const cacheKey = await sha256(JSON.stringify({ topic, urls, extra, host_name, show_title, style, target_minutes, v: 1 }));
    const { data: cached } = await admin.from("ai_response_cache").select("response").eq("cache_key", cacheKey).gt("expires_at", new Date().toISOString()).maybeSingle();
    if (cached?.response) {
      await admin.from("ai_usage_log").insert({ user_id: user.id, usage_date: today, call_count: 1, cache_hit: true, function_name: "podcast-generate-script" });
      return new Response(JSON.stringify({ script: cached.response, cached: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const styleInstruction = style === "dialogue"
      ? `Write the script as a two-person dialogue between HOST (${host_name}) and COHOST. Output JSON: { title, description, show_notes_md, segments: [{ speaker: "host"|"cohost", text }] }`
      : `Write a solo monologue hosted by ${host_name}. Output JSON: { title, description, show_notes_md, segments: [{ speaker: "host", text }] }`;

    const prompt = `You are a podcast scriptwriter for ${show_title || "a business podcast"}.
Target length: roughly ${target_minutes} minutes spoken (~${target_minutes * 150} words total).

Topic / brief: ${topic || "(see source URLs)"}
${urls.length ? `Source URLs to reference: ${urls.join(", ")}` : ""}
${extra ? `Additional context: ${extra}` : ""}

${styleInstruction}

Rules:
- Hook in the first 15 seconds.
- 3 to 6 segments. Each segment is one continuous spoken block.
- Conversational tone. Direct, motivating, no jargon.
- DO NOT use em-dashes or en-dashes. Use commas, periods, or colons.
- Spell out acronyms phonetically on first use.
- End with a clear call to action.
- title: under 70 chars. description: 1-2 sentences. show_notes_md: bulleted markdown with key points + CTA.

Return ONLY valid JSON, no markdown fences.`;

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      }),
    });

    if (!aiRes.ok) {
      const err = await aiRes.text();
      console.error("AI gateway error:", aiRes.status, err);
      return new Response(JSON.stringify({ error: `AI error: ${aiRes.status}` }), { status: aiRes.status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const aiJson = await aiRes.json();
    const content = aiJson.choices?.[0]?.message?.content || "{}";
    let script: any;
    try { script = JSON.parse(content); } catch { script = { title: "Untitled", description: "", segments: [{ speaker: "host", text: content }] }; }

    // Cache
    await admin.from("ai_response_cache").insert({
      cache_key: cacheKey,
      response: script,
      expires_at: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
      function_name: "podcast-generate-script",
    });
    await admin.from("ai_usage_log").insert({ user_id: user.id, usage_date: today, call_count: 1, cache_hit: false, function_name: "podcast-generate-script" });

    return new Response(JSON.stringify({ script, cached: false }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("podcast-generate-script error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
