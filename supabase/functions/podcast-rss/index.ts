import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SITE = "https://www.coachlyman.com";
const FEED_URL = `${SITE}/feed/i-cant-to-i-will.xml`;
const DEFAULT_COVER = `${SITE}/podcast-cover.png`;

function xmlEscape(s: string | null | undefined): string {
  if (!s) return "";
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: { "Access-Control-Allow-Origin": "*" } });
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: eps } = await admin
      .from("iwill_episodes")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(500);

    const items = (eps ?? []).map((e: any) => {
      const url = `${SITE}/podcast/i-cant-to-i-will/${e.slug}`;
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
      <itunes:image href="${xmlEscape(e.cover_image_url || DEFAULT_COVER)}"/>
      ${duration}
      ${enclosure}
    </item>`;
    }).join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>From I Can't to I Will Podcast</title>
    <link>${SITE}/podcast/i-cant-to-i-will</link>
    <atom:link href="${FEED_URL}" rel="self" type="application/rss+xml"/>
    <language>en-us</language>
    <copyright>Copyright Focused Driven Coaching</copyright>
    <itunes:author>Dr. Lyman A. Montgomery</itunes:author>
    <itunes:summary>Break the limits. Change your mindset. Create your future. Real conversations with founders, coaches, and leaders.</itunes:summary>
    <description>Break the limits. Change your mindset. Create your future. Real conversations with founders, coaches, and leaders.</description>
    <itunes:owner>
      <itunes:name>Dr. Lyman A. Montgomery</itunes:name>
      <itunes:email>hello@coachlyman.com</itunes:email>
    </itunes:owner>
    <itunes:image href="${DEFAULT_COVER}"/>
    <itunes:category text="Business">
      <itunes:category text="Entrepreneurship"/>
    </itunes:category>
    <itunes:explicit>false</itunes:explicit>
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
