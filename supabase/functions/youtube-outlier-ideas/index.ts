import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";

const FN = "youtube-outlier-ideas";
const DAILY_LIMIT = 100;
const MODEL = "google/gemini-3-flash-preview";

const Body = z.object({
  topic: z.string().trim().min(2).max(100),
  titles: z.array(z.object({ title: z.string().max(300), score: z.number(), channel: z.string().max(200) })).min(1).max(25),
});

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const auth = req.headers.get("Authorization");
    if (!auth) return json({ error: "Unauthorized" }, 401);
    const url = Deno.env.get("SUPABASE_URL")!;
    const userClient = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
    const { data: u, error: ue } = await userClient.auth.getUser();
    if (ue || !u?.user) return json({ error: "Unauthorized" }, 401);
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: isAdmin } = await admin.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
    if (!isAdmin) return json({ error: "Admins only" }, 403);

    const parsed = Body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
    const { topic, titles } = parsed.data;

    const raw = `${FN}|${JSON.stringify({ topic: topic.toLowerCase(), t: titles.map((t) => t.title) })}`;
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw))))
      .map((b) => b.toString(16).padStart(2, "0")).join("");
    const { data: cached } = await admin.from("ai_response_cache").select("response, expires_at").eq("cache_key", hash).maybeSingle();
    if (cached && new Date(cached.expires_at).getTime() > Date.now() && (cached.response as any)?.ideas) {
      await admin.from("ai_usage_log").insert({ user_id: u.user.id, function_name: FN, model: MODEL, call_count: 1, cache_hit: true });
      return json({ ideas: (cached.response as any).ideas, cached: true });
    }

    const since = new Date(); since.setUTCHours(0, 0, 0, 0);
    const { count } = await admin.from("ai_usage_log").select("id", { count: "exact", head: true })
      .eq("user_id", u.user.id).eq("cache_hit", false).gte("created_at", since.toISOString());
    if ((count ?? 0) >= DAILY_LIMIT) return json({ error: "Daily AI limit reached. Try again tomorrow." }, 429);

    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) return json({ error: "AI is not configured" }, 500);

    const list = titles.map((t, i) => `${i + 1}. "${t.title}" (${t.score}x on ${t.channel})`).join("\n");
    const r = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: "You write YouTube titles and hooks for Dr. Lyman Montgomery, a coach for entrepreneurs and founders. His themes: moving from I CAN'T to I WILL, clarity, focus, profit, faith-driven leadership. Clear, direct, motivating. Never use em-dashes or en-dashes. Never copy titles; adapt the proven angle." },
          { role: "user", content: `Topic: ${topic}\nThese videos beat their channel's typical views:\n${list}\n\nCreate 10 original video ideas adapted to Dr. Lyman's audience.` },
        ],
        tools: [{ type: "function", function: { name: "ideas", parameters: { type: "object", properties: { ideas: { type: "array", items: { type: "object", properties: {
          title: { type: "string" }, hook: { type: "string", description: "First 15 seconds spoken opening" }, angle: { type: "string", description: "Which outlier pattern it borrows" },
        }, required: ["title", "hook", "angle"] } } }, required: ["ideas"] } } }],
        tool_choice: { type: "function", function: { name: "ideas" } },
      }),
    });
    if (r.status === 429) return json({ error: "AI is busy. Try again in a minute." }, 429);
    if (r.status === 402) return json({ error: "AI credits are used up. Add credits in Workspace settings." }, 402);
    if (!r.ok) { console.error("AI failed", r.status, await r.text()); return json({ error: "AI request failed" }, 500); }
    const j = await r.json();
    const args = j.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    const ideas = args ? JSON.parse(args).ideas ?? [] : [];

    await admin.from("ai_response_cache").upsert({ cache_key: hash, function_name: FN, model: MODEL, response: { ideas } }, { onConflict: "cache_key" });
    await admin.from("ai_usage_log").insert({ user_id: u.user.id, function_name: FN, model: MODEL, call_count: 1, cache_hit: false });
    return json({ ideas, cached: false });
  } catch (e) {
    console.error(e);
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});
