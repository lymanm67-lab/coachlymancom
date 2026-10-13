import { corsHeaders as baseCors } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";

const corsHeaders = { ...baseCors, "Access-Control-Allow-Headers": `${baseCors["Access-Control-Allow-Headers"]}, x-cron-token` };
const YT = "https://www.googleapis.com/youtube/v3";
const THRESHOLD = 3;
const ALERT_TO = "lymanm67@gmail.com";

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("add"), channel: z.string().trim().min(2).max(300) }),
  z.object({ action: z.literal("remove"), id: z.string().uuid() }),
  z.object({ action: z.literal("scan"), email: z.boolean().optional() }),
]);

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

async function yt(path: string, params: Record<string, string>, key: string) {
  const r = await fetch(`${YT}/${path}?${new URLSearchParams({ ...params, key })}`);
  if (!r.ok) throw new Error(`YouTube ${path} failed [${r.status}]: ${(await r.text()).slice(0, 200)}`);
  return r.json();
}
const median = (a: number[]) => {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y), m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

async function resolveChannel(input: string, key: string) {
  const s = input.trim();
  let params: Record<string, string> | null = null;
  const idMatch = /(UC[\w-]{22})/.exec(s);
  const handle = /@([\w.-]+)/.exec(s)?.[1];
  if (idMatch) params = { id: idMatch[1] };
  else if (handle) params = { forHandle: handle };
  else if (/^[\w.-]+$/.test(s)) params = { forHandle: s };
  if (!params) return null;
  const r = await yt("channels", { part: "snippet,statistics,contentDetails", ...params }, key);
  return r.items?.[0] ?? null;
}

async function scanChannel(c: any, key: string) {
  const ch = await yt("channels", { part: "contentDetails,statistics", id: c.channel_id }, key);
  const uploads = ch.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploads) return [];
  const pl = await yt("playlistItems", { part: "contentDetails", playlistId: uploads, maxResults: "20" }, key);
  const ids = (pl.items ?? []).map((p: any) => p.contentDetails.videoId);
  if (!ids.length) return [];
  const vids = await yt("videos", { part: "snippet,statistics,contentDetails", id: ids.join(",") }, key);
  const items = (vids.items ?? []).map((v: any) => ({
    id: v.id, title: v.snippet.title, publishedAt: v.snippet.publishedAt,
    thumbnail: v.snippet.thumbnails?.medium?.url, views: Number(v.statistics.viewCount ?? 0),
  }));
  const med = median(items.map((i: any) => i.views));
  const weekAgo = Date.now() - 14 * 864e5;
  return items
    .filter((i: any) => new Date(i.publishedAt).getTime() > weekAgo && med > 0 && i.views / med >= THRESHOLD)
    .map((i: any) => ({ ...i, channel: c.title, channelMedian: Math.round(med), score: Math.round((i.views / med) * 10) / 10 }));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const key = Deno.env.get("YOUTUBE_API_KEY");
    if (!key) return json({ error: "YouTube API key is not configured" }, 500);

    const cronToken = req.headers.get("x-cron-token") || "";
    const tokens = [Deno.env.get("PODCAST_CRON_TOKEN"), Deno.env.get("BROADCAST_CRON_TOKEN")].filter(Boolean);
    const isCron = !!cronToken && tokens.includes(cronToken);

    let userId: string | null = null;
    if (!isCron) {
      const auth = req.headers.get("Authorization");
      if (!auth) return json({ error: "Unauthorized" }, 401);
      const uc = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
      const { data: u } = await uc.auth.getUser();
      if (!u?.user) return json({ error: "Unauthorized" }, 401);
      const { data: isAdmin } = await admin.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
      if (!isAdmin) return json({ error: "Admins only" }, 403);
      userId = u.user.id;
    }

    const parsed = Body.safeParse(await req.json().catch(() => ({})));
    if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors }, 400);
    const body = parsed.data;
    if (isCron && body.action !== "scan") return json({ error: "Forbidden" }, 403);

    if (body.action === "add") {
      const c = await resolveChannel(body.channel, key);
      if (!c) return json({ error: "Channel not found. Paste a link like youtube.com/@name or a channel ID." }, 404);
      const { error } = await admin.from("youtube_tracked_channels").upsert({
        user_id: userId, channel_id: c.id, title: c.snippet.title,
        thumbnail: c.snippet.thumbnails?.default?.url, subscribers: Number(c.statistics?.subscriberCount ?? 0),
      }, { onConflict: "user_id,channel_id" });
      if (error) throw error;
      return json({ ok: true, title: c.snippet.title });
    }
    if (body.action === "remove") {
      await admin.from("youtube_tracked_channels").delete().eq("id", body.id).eq("user_id", userId!);
      return json({ ok: true });
    }

    // scan
    let q = admin.from("youtube_tracked_channels").select("*").limit(50);
    if (userId) q = q.eq("user_id", userId);
    const { data: chans } = await q;
    const newAlerts: any[] = [];
    for (const c of chans ?? []) {
      try {
        const hits = await scanChannel(c, key);
        const fresh = hits.filter((h: any) => !(c.alerted_video_ids ?? []).includes(h.id));
        newAlerts.push(...fresh);
        await admin.from("youtube_tracked_channels").update({
          last_checked_at: new Date().toISOString(), last_alerts: hits,
          alerted_video_ids: [...new Set([...(c.alerted_video_ids ?? []), ...fresh.map((h: any) => h.id)])].slice(-200),
        }).eq("id", c.id);
      } catch (e) { console.warn("scan failed", c.channel_id, e); }
    }

    const sendEmail = isCron || body.email === true;
    const resend = Deno.env.get("RESEND_API_KEY");
    let emailed = false;
    if (sendEmail && newAlerts.length && resend) {
      newAlerts.sort((a, b) => b.score - a.score);
      const rows = newAlerts.map((a) => `<tr><td style="padding:8px"><a href="https://www.youtube.com/watch?v=${a.id}"><img src="${a.thumbnail}" width="160" style="border-radius:6px"/></a></td><td style="padding:8px;font-family:sans-serif"><b>${esc(a.title)}</b><br/>${esc(a.channel)}<br/><b style="color:#b45309">${a.score}x</b> its usual views (${a.views.toLocaleString()} vs ${a.channelMedian.toLocaleString()})</td></tr>`).join("");
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST", headers: { Authorization: `Bearer ${resend}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: "Coach Lyman Reports <reports@coachlyman.com>", to: [ALERT_TO],
          subject: `${newAlerts.length} rival video${newAlerts.length > 1 ? "s" : ""} taking off this week`,
          html: `<h2 style="font-family:sans-serif">Channel tracker: videos taking off</h2><table>${rows}</table><p style="font-family:sans-serif"><a href="https://www.coachlyman.com/admin/marketing/creation?tab=outliers">Open the Outliers tab</a></p>`,
        }),
      });
      emailed = r.ok;
      if (!r.ok) console.error("Resend failed", r.status, await r.text());
    }
    return json({ scanned: chans?.length ?? 0, alerts: newAlerts, emailed });
  } catch (e) {
    console.error(e);
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});
