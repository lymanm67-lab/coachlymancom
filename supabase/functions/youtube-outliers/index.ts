import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";

const FN = "youtube-outliers";
const DAILY_LIMIT = 100;
const YT = "https://www.googleapis.com/youtube/v3";

const Body = z.object({
  topic: z.string().trim().min(2).max(100),
  window: z.enum(["week", "month", "quarter"]),
  minScore: z.number().min(1).max(20),
});

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

async function yt(path: string, params: Record<string, string>, key: string) {
  const qs = new URLSearchParams({ ...params, key });
  const r = await fetch(`${YT}/${path}?${qs}`);
  if (!r.ok) {
    const t = await r.text();
    console.error(`YouTube ${path} failed [${r.status}]: ${t}`);
    throw new Error(`YouTube ${path} failed [${r.status}]: ${t.slice(0, 300)}`);
  }
  return r.json();
}

const median = (a: number[]) => {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

const EN_REGIONS = new Set(["US", "GB", "CA", "AU", "IE", "NZ"]);

// ISO 8601 duration (PT#H#M#S) to seconds
const isoDuration = (d: string) => {
  const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d ?? "");
  return m ? Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) : 0;
};

const isShort = (v: any) => {
  const secs = isoDuration(v.contentDetails?.duration ?? "");
  const url = `https://www.youtube.com/watch?v=${v.id}`;
  return (secs > 0 && secs <= 60) || (v.snippet?.description ?? "").includes("youtube.com/shorts/") || url.includes("/shorts/");
};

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
    const { topic, window, minScore } = parsed.data;

    const key = Deno.env.get("YOUTUBE_API_KEY");
    if (!key) return json({ error: "YouTube API key is not configured" }, 500);

    const raw = `${FN}|en-noshorts|${JSON.stringify({ topic: topic.toLowerCase(), window })}`;
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw))))
      .map((b) => b.toString(16).padStart(2, "0")).join("");

    const { data: cached } = await admin.from("ai_response_cache").select("response, expires_at").eq("cache_key", hash).maybeSingle();
    let all: any[] | null = null;
    let cacheHit = false;
    if (cached && new Date(cached.expires_at).getTime() > Date.now()) {
      all = (cached.response as any)?.videos ?? null;
      cacheHit = !!all;
    }

    if (!all) {
      const { data: used } = await admin.rpc("get_daily_ai_usage", { _user_id: u.user.id });
      if (Number(used ?? 0) >= DAILY_LIMIT) return json({ error: "Daily limit reached (100). Try again tomorrow." }, 429);

      const days = window === "week" ? 7 : window === "month" ? 30 : 90;
      const after = new Date(Date.now() - days * 864e5).toISOString();
      const search = await yt("search", {
        part: "snippet", type: "video", order: "viewCount", q: topic,
        publishedAfter: after, maxResults: "25", relevanceLanguage: "en", regionCode: "US",
      }, key);
      const ids: string[] = (search.items ?? []).map((i: any) => i.id?.videoId).filter(Boolean);
      if (!ids.length) {
        all = [];
      } else {
        const vids = await yt("videos", { part: "snippet,statistics,contentDetails", id: ids.join(",") }, key);
        const longForm = (vids.items ?? []).filter((v: any) => !isShort(v));
        const chIds = [...new Set<string>(longForm.map((v: any) => v.snippet.channelId))];
        const chans = await yt("channels", { part: "contentDetails,snippet,statistics", id: chIds.join(",") }, key);
        const medians: Record<string, { median: number; title: string; subs: number }> = {};
        for (const c of chans.items ?? []) {
          const country = c.snippet?.country;
          if (country && !EN_REGIONS.has(country)) continue; // keep channels with no country set
          let med = 0;
          try {
            const pl = await yt("playlistItems", { part: "contentDetails", playlistId: c.contentDetails.relatedPlaylists.uploads, maxResults: "15" }, key);
            const recent = (pl.items ?? []).map((p: any) => p.contentDetails.videoId);
            if (recent.length) {
              const rv = await yt("videos", { part: "statistics", id: recent.join(",") }, key);
              med = median((rv.items ?? []).map((x: any) => Number(x.statistics.viewCount ?? 0)));
            }
          } catch (e) { console.warn("median failed", c.id, e); }
          medians[c.id] = { median: med, title: c.snippet.title, subs: Number(c.statistics?.subscriberCount ?? 0) };
        }
        all = longForm.filter((v: any) => medians[v.snippet.channelId]).map((v: any) => {
          const views = Number(v.statistics.viewCount ?? 0);
          const m = medians[v.snippet.channelId]?.median ?? 0;
          return {
            id: v.id,
            title: v.snippet.title,
            channel: v.snippet.channelTitle,
            channelId: v.snippet.channelId,
            subscribers: medians[v.snippet.channelId]?.subs ?? 0,
            thumbnail: v.snippet.thumbnails?.high?.url ?? v.snippet.thumbnails?.medium?.url,
            publishedAt: v.snippet.publishedAt,
            views,
            channelMedian: Math.round(m),
            score: m > 0 ? Math.round((views / m) * 10) / 10 : 0,
          };
        });
      }
      await admin.from("ai_response_cache").upsert({ cache_key: hash, function_name: FN, model: "youtube-data-v3", response: { videos: all } }, { onConflict: "cache_key" });
    }

    await admin.from("ai_usage_log").insert({ user_id: u.user.id, function_name: FN, model: "youtube-data-v3", call_count: 1, cache_hit: cacheHit });

    const videos = (all ?? []).filter((v) => v.score >= minScore).sort((a, b) => b.score - a.score);
    return json({ videos, scanned: all?.length ?? 0, cached: cacheHit });
  } catch (e) {
    console.error(e);
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});
