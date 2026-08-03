import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function sha256(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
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

    const { transcript = "", title = "", guest = "", description = "" } = await req.json();
    const input = `${title}|${guest}|${transcript}|${description}`.slice(0, 80000);
    if (input.length < 20) {
      return new Response(JSON.stringify({ error: "Need transcript or description" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const cacheKey = await sha256(`podcast-notes:${input}`);
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: cached } = await admin.from("ai_response_cache").select("response").eq("cache_key", cacheKey).gt("expires_at", new Date().toISOString()).maybeSingle();
    if (cached?.response) {
      await admin.from("ai_usage_log").insert({ user_id: userId, feature: "podcast-generate-notes", call_count: 1, cache_hit: true });
      return new Response(JSON.stringify(cached.response), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const today = new Date().toISOString().slice(0, 10);
    const { data: usage } = await admin.from("ai_usage_log").select("call_count").eq("user_id", userId).eq("usage_date", today).eq("cache_hit", false);
    const total = (usage ?? []).reduce((s: number, r: any) => s + (r.call_count || 0), 0);
    if (total >= 100) {
      return new Response(JSON.stringify({ error: "Daily AI quota exceeded (100/day)" }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) return new Response(JSON.stringify({ error: "AI not configured" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Lovable-API-Key": LOVABLE_API_KEY },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: "You generate podcast show notes for the 'From I CANT to I WILL Podcast' podcast hosted by Dr. Lyman A. Montgomery. Write in plain American English. Never use em-dashes or en-dashes. Reply with valid JSON only." },
          { role: "user", content: `Episode title: ${title}\nGuest: ${guest}\nDescription: ${description}\n\nTranscript:\n${transcript.slice(0, 60000)}\n\nReturn JSON with: show_notes_md (markdown with sections: Summary, Key Takeaways as 5 bullets, Quotable Moments as 3 bullets, Resources Mentioned), chapters (array of {timestamp, title} up to 8 items, timestamp like 00:00), seo_title (under 60 chars), seo_description (under 160 chars).` },
        ],
        response_format: { type: "json_object" },
      }),
    });
    if (!aiRes.ok) {
      const txt = await aiRes.text();
      return new Response(JSON.stringify({ error: "AI request failed", detail: txt }), { status: aiRes.status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const aiJson = await aiRes.json();
    const parsed = JSON.parse(aiJson.choices[0].message.content);

    await admin.from("ai_response_cache").insert({ cache_key: cacheKey, response: parsed, expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() });
    await admin.from("ai_usage_log").insert({ user_id: userId, feature: "podcast-generate-notes", call_count: 1, cache_hit: false });

    return new Response(JSON.stringify(parsed), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
