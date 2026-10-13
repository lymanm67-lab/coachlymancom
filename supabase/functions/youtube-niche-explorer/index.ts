import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";

const FN = "youtube-niche-explorer";
const DAILY_LIMIT = 100;
const YT = "https://www.googleapis.com/youtube/v3";
const MAX_NICHES = 8;

const Body = z.object({ topic: z.string().trim().min(2).max(80) });
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

async function yt(path: string, params: Record<string, string>, key: string) {
  const r = await fetch(`${YT}/${path}?${new URLSearchParams({ ...params, key })}`);
  if (!r.ok) throw new Error(`YouTube ${path} failed [${r.status}]: ${(await r.text()).slice(0, 200)}`);
  return r.json();
}
async function suggest(q: string): Promise<string[]> {
  try {
    const r = await fetch(`https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&hl=en&gl=us&q=${encodeURIComponent(q)}`);
    return r.ok ? ((await r.json())[1] ?? []) : [];
  } catch { return []; }
}
const median = (a: number[]) => {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y), m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const ASCII = /^[\x20-\x7E]+$/;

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
    const topic = parsed.data.topic.toLowerCase();

    const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${FN}|v2|${topic}`))))
      .map((b) => b.toString(16).padStart(2, "0")).join("");
    const { data: cached } = await admin.from("ai_response_cache").select("response, expires_at").eq("cache_key", hash).maybeSingle();
    if (cached && new Date(cached.expires_at).getTime() > Date.now() && (cached.response as any)?.niches) {
      return json({ niches: (cached.response as any).niches, cached: true });
    }
    const { data: used } = await admin.rpc("get_daily_ai_usage", { _user_id: u.user.id });
    if (Number(used ?? 0) >= DAILY_LIMIT) return json({ error: "Daily limit reached (100). Try again tomorrow." }, 429);
    const key = Deno.env.get("YOUTUBE_API_KEY");
    if (!key) return json({ error: "YouTube API key is not configured" }, 500);

    // 1. Related niches from real YouTube autocomplete
    const seeds = [topic, `${topic} for`, `${topic} how to`, `${topic} tips`];
    const lists = await Promise.all(seeds.map(suggest));
    const seen = new Set<string>();
    const candidates: string[] = [];
    for (const s of lists.flat()) {
      const k = s.toLowerCase().trim();
      if (k === topic || seen.has(k) || !ASCII.test(k) || k.split(" ").length < 2) continue;
      seen.add(k); candidates.push(k);
      if (candidates.length >= MAX_NICHES) break;
    }
    if (!candidates.length) return json({ niches: [], cached: false });

    // 2. For each niche: demand (recent top-video views + autocomplete depth) vs coverage (total videos)
    const after = new Date(Date.now() - 90 * 864e5).toISOString();
    const niches = [];
    for (const n of candidates) {
      try {
        const [search, sub] = await Promise.all([
          yt("search", { part: "id", type: "video", q: n, order: "viewCount", publishedAfter: after, maxResults: "5", relevanceLanguage: "en", regionCode: "US" }, key),
          suggest(n),
        ]);
        const ids = (search.items ?? []).map((i: any) => i.id?.videoId).filter(Boolean);
        let views: number[] = [];
        if (ids.length) {
          const v = await yt("videos", { part: "statistics", id: ids.join(",") }, key);
          views = (v.items ?? []).map((x: any) => Number(x.statistics.viewCount ?? 0));
        }
        const medViews = median(views);
        const coverage = Number(search.pageInfo?.totalResults ?? 0);
        const demand = clamp((Math.log10(medViews + 1) / 7.5) * 80 + (sub.length / 10) * 20);
        const saturation = clamp((Math.log10(coverage + 1) / 6) * 100);
        const opportunity = clamp(demand * 0.65 + (100 - saturation) * 0.35);
        niches.push({ niche: n, demand, saturation, opportunity, medianViews: Math.round(medViews), coverage, searches: sub.length, topVideoId: ids[0] ?? null });
      } catch (e) { console.warn("niche failed", n, e); }
    }
    niches.sort((a, b) => b.opportunity - a.opportunity);

    await admin.from("ai_response_cache").upsert({ cache_key: hash, function_name: FN, model: "youtube-data-v3", response: { niches } }, { onConflict: "cache_key" });
    await admin.from("ai_usage_log").insert({ user_id: u.user.id, function_name: FN, model: "youtube-data-v3", call_count: 1, cache_hit: false });
    return json({ niches, cached: false });
  } catch (e) {
    console.error(e);
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});
