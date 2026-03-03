import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const RSS_URL = "https://feeds.buzzsprout.com/2533260.rss";

interface PodcastEpisode {
  title: string;
  date: string;
  dateDisplay: string;
  url: string;
  description?: string;
}

function parseRSSDate(dateStr: string): { iso: string; display: string } {
  const d = new Date(dateStr);
  const iso = d.toISOString().split("T")[0];
  const display = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  return { iso, display };
}

function extractEpisodes(xml: string): PodcastEpisode[] {
  const episodes: PodcastEpisode[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;

  while ((match = itemRegex.exec(xml)) !== null) {
    const item = match[1];

    const titleMatch = item.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/) || item.match(/<title>(.*?)<\/title>/);
    const linkMatch = item.match(/<link>(.*?)<\/link>/);
    const pubDateMatch = item.match(/<pubDate>(.*?)<\/pubDate>/);
    const descMatch = item.match(/<description><!\[CDATA\[(.*?)\]\]><\/description>/) || item.match(/<description>(.*?)<\/description>/);

    if (titleMatch && pubDateMatch) {
      const { iso, display } = parseRSSDate(pubDateMatch[1]);
      episodes.push({
        title: titleMatch[1].trim(),
        date: iso,
        dateDisplay: display,
        url: linkMatch?.[1]?.trim() || "",
        description: descMatch?.[1]?.trim().replace(/<[^>]*>/g, "").substring(0, 200) || undefined,
      });
    }
  }

  return episodes;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const url = new URL(req.url);
    const limit = parseInt(url.searchParams.get("limit") || "20", 10);

    console.log(`Fetching podcast RSS from ${RSS_URL}`);
    const rssResponse = await fetch(RSS_URL, {
      headers: {
        "User-Agent": "CoachLyman-Sitemap/1.0",
        "Accept": "application/rss+xml, application/xml, text/xml, */*",
      },
    });

    if (!rssResponse.ok) {
      throw new Error(`RSS fetch failed: ${rssResponse.status}`);
    }

    const xml = await rssResponse.text();
    console.log(`RSS response length: ${xml.length} chars`);
    console.log(`Contains <item>: ${xml.includes("<item>")}`);
    console.log(`First 500 chars: ${xml.substring(0, 500)}`);

    const episodes = extractEpisodes(xml).slice(0, limit);

    console.log(`Parsed ${episodes.length} episodes from RSS`);

    return new Response(JSON.stringify({ success: true, episodes }), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=3600",
        ...corsHeaders,
      },
    });
  } catch (error) {
    console.error("Podcast fetch error:", error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
