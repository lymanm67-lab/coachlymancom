import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";

const FN = "youtube-title-score";
const DAILY_LIMIT = 100;
const MODEL = "google/gemini-3-flash-preview";

const Body = z.object({
  title: z.string().trim().min(3).max(150),
  tags: z.string().max(1000).default(""),
  description: z.string().max(5000).default(""),
  keyword: z.string().trim().max(100).default(""),
});
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const auth = req.headers.get("Authorization");
    if (!auth) return json({ error: "Unauthorized" }, 401);
    const url = Deno.env.get("SUPABASE_URL")!;
    const uc = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
    const { data: u } = await uc.auth.getUser();
    if (!u?.user) return json({ error: "Unauthorized" }, 401);
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: isAdmin } = await admin.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
    if (!isAdmin) return json({ error: "Admins only" }, 403);

    const parsed = Body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
    const { title, tags, description, keyword } = parsed.data;

    const raw = `${FN}|${JSON.stringify(parsed.data)}`;
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw))))
      .map((b) => b.toString(16).padStart(2, "0")).join("");
    const { data: cached } = await admin.from("ai_response_cache").select("response, expires_at").eq("cache_key", hash).maybeSingle();
    if (cached && new Date(cached.expires_at).getTime() > Date.now() && (cached.response as any)?.result) {
      return json({ ...(cached.response as any).result, cached: true });
    }
    const { data: used } = await admin.rpc("get_daily_ai_usage", { _user_id: u.user.id });
    if (Number(used ?? 0) >= DAILY_LIMIT) return json({ error: "Daily AI limit reached. Try again tomorrow." }, 429);

    // Real search demand signal: YouTube autocomplete suggestions for the main keyword
    const seed = keyword || title.split(/\s+/).slice(0, 3).join(" ");
    let suggestions: string[] = [];
    try {
      const r = await fetch(`https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q=${encodeURIComponent(seed)}`);
      if (r.ok) suggestions = ((await r.json())[1] ?? []).slice(0, 10);
    } catch { /* optional */ }

    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) return json({ error: "AI is not configured" }, 500);
    const r = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: "You are a YouTube SEO and packaging expert for Dr. Lyman Montgomery, who coaches entrepreneurs and founders. Score honestly. Never use em-dashes or en-dashes." },
          { role: "user", content: `Title: ${title}\nTags: ${tags || "(none)"}\nDescription: ${description.slice(0, 2000) || "(none)"}\nTarget keyword: ${seed}\nWhat people actually type into YouTube search for this keyword: ${suggestions.join(" | ") || "(unavailable)"}\n\nScore 0 to 100 overall, plus subscores for search match, curiosity/click appeal, clarity, and tags/description. Give 3 to 5 concrete tips and 3 better title options.` },
        ],
        tools: [{ type: "function", function: { name: "score", parameters: { type: "object", properties: {
          overall: { type: "number" },
          subscores: { type: "object", properties: { search: { type: "number" }, curiosity: { type: "number" }, clarity: { type: "number" }, metadata: { type: "number" } }, required: ["search", "curiosity", "clarity", "metadata"] },
          tips: { type: "array", items: { type: "string" } },
          titles: { type: "array", items: { type: "string" } },
          suggestedTags: { type: "array", items: { type: "string" } },
        }, required: ["overall", "subscores", "tips", "titles", "suggestedTags"] } } }],
        tool_choice: { type: "function", function: { name: "score" } },
      }),
    });
    if (r.status === 429) return json({ error: "AI is busy. Try again in a minute." }, 429);
    if (r.status === 402) return json({ error: "AI credits are used up. Add credits in Workspace settings." }, 402);
    if (!r.ok) { console.error("AI failed", r.status, await r.text()); return json({ error: "AI request failed" }, 500); }
    const j = await r.json();
    const args = j.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    if (!args) return json({ error: "AI returned no score" }, 500);
    const result = { ...JSON.parse(args), searches: suggestions };
    await admin.from("ai_response_cache").upsert({ cache_key: hash, function_name: FN, model: MODEL, response: { result } }, { onConflict: "cache_key" });
    await admin.from("ai_usage_log").insert({ user_id: u.user.id, function_name: FN, model: MODEL, call_count: 1, cache_hit: false });
    return json({ ...result, cached: false });
  } catch (e) {
    console.error(e);
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});
