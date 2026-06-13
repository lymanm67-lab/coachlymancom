import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const DEFAULT_SITE = "https://www.coachlyman.com";
const DEFAULT_COVER = `${DEFAULT_SITE}/podcast-cover.png`;

function xmlEscape(s: string | null | undefined): string {
  if (!s) return "";
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: { "Access-Control-Allow-Origin": "*" } });
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const [settingsRes, epsRes] = await Promise.all([
      admin.from("podcast_settings").select("*").eq("id", 1).maybeSingle(),
      admin.from("iwill_episodes").select("*").eq("status", "published").order("published_at", { ascending: false }).limit(500),
    ]);

    const s: any = settingsRes.data ?? {};
    const site = s.site_url || `${DEFAULT_SITE}/podcast/i-cant-to-i-will`;
    const feedUrl = `${DEFAULT_SITE}/functions/v1/podcast-rss`;
    const cover = s.cover_url || DEFAULT_COVER;

    const items = (epsRes.data ?? []).map((e: any) => {
      const url = `${DEFAULT_SITE}/podcast/i-cant-to-i-will/${e.slug}`;
      const pub = new Date(e.published_at || e.created_at).toUTCString();
      const enclosure = e.audio_url ? `<enclosure url="${xmlEscape(e.audio_url)}" type="audio/mpeg" length="0"/>` : "";
      const duration = e.duration_seconds ? `<itunes:duration>${e.duration_seconds}</itunes:duration>` : "";
      return `
    <item>
      <title>${xmlEscape(e.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${pub}</pubDate>
      <description><![CDATA[${e.description || ""}]]></description>
      <itunes:summary><![CDATA[${e.description || ""}]]></itunes:summary>
      ${e.episode_number != null ? `<itunes:episode>${e.episode_number}</itunes:episode>` : ""}
      ${e.guest_name ? `<itunes:author>${xmlEscape(e.guest_name)}</itunes:author>` : ""}
      <itunes:image href="${xmlEscape(e.cover_image_url || cover)}"/>
      ${duration}
      ${enclosure}
    </item>`;
    }).join("\n");

    const subCat = s.subcategory ? `<itunes:category text="${xmlEscape(s.subcategory)}"/>` : "";

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xmlEscape(s.title || "From I Can't to I Will Podcast")}</title>
    <link>${site}</link>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml"/>
    <language>${xmlEscape(s.language || "en-us")}</language>
    <copyright>${xmlEscape(s.copyright || "Copyright Focused Driven Coaching")}</copyright>
    <itunes:author>${xmlEscape(s.author || "Dr. Lyman A. Montgomery")}</itunes:author>
    <itunes:summary>${xmlEscape(s.description || "")}</itunes:summary>
    <description>${xmlEscape(s.description || "")}</description>
    <itunes:owner>
      <itunes:name>${xmlEscape(s.owner_name || "Dr. Lyman A. Montgomery")}</itunes:name>
      <itunes:email>${xmlEscape(s.owner_email || "hello@coachlyman.com")}</itunes:email>
    </itunes:owner>
    <itunes:image href="${cover}"/>
    <itunes:category text="${xmlEscape(s.category || "Business")}">
      ${subCat}
    </itunes:category>
    <itunes:explicit>${s.explicit ? "true" : "false"}</itunes:explicit>
${items}
  </channel>
</rss>`;

    return new Response(xml, {
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch (e: any) {
    return new Response(`<!-- error: ${e.message} -->`, { status: 500, headers: { "Content-Type": "application/xml" } });
  }
});
