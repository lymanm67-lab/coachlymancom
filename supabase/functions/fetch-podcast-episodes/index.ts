import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const RSS_URLS = [
  "https://feeds.buzzsprout.com/2533260.rss",
  "https://www.buzzsprout.com/2533260.rss",
];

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
  
  // Try multiple item patterns - Buzzsprout may use different formats
  const itemRegex = /<item[\s>]([\s\S]*?)<\/item>/gi;
  let match;

  while ((match = itemRegex.exec(xml)) !== null) {
    const item = match[1];

    const titleMatch = item.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/s) || item.match(/<title>(.*?)<\/title>/s);
    const linkMatch = item.match(/<link>(.*?)<\/link>/s);
    const pubDateMatch = item.match(/<pubDate>(.*?)<\/pubDate>/s);
    const descMatch = item.match(/<description><!\[CDATA\[([\s\S]*?)\]\]><\/description>/) || item.match(/<description>([\s\S]*?)<\/description>/);
    const enclosureMatch = item.match(/<enclosure[^>]*url="([^"]*)"[^>]*\/?\s*>/);

    if (titleMatch && pubDateMatch) {
      const { iso, display } = parseRSSDate(pubDateMatch[1]);
      const episodeUrl = linkMatch?.[1]?.trim() || enclosureMatch?.[1]?.trim() || "";
      episodes.push({
        title: titleMatch[1].trim(),
        date: iso,
        dateDisplay: display,
        url: episodeUrl,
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

    let xml = "";
    let fetchedFrom = "";

    for (const rssUrl of RSS_URLS) {
      try {
        console.log(`Trying RSS from ${rssUrl}`);
        const rssResponse = await fetch(rssUrl, {
          headers: {
            "User-Agent": "Mozilla/5.0 (compatible; CoachLyman/1.0; +https://coachlyman.com)",
            "Accept": "application/rss+xml, application/xml, text/xml, */*",
          },
        });

        if (rssResponse.ok) {
          xml = await rssResponse.text();
          fetchedFrom = rssUrl;
          console.log(`RSS from ${rssUrl}: ${xml.length} chars, has <item>: ${xml.includes("<item")}`);
          if (xml.includes("<item")) break;
        }
      } catch (e) {
        console.warn(`Failed to fetch ${rssUrl}:`, e);
      }
    }

    if (!xml) {
      throw new Error("All RSS feeds failed");
    }

    const episodes = extractEpisodes(xml).slice(0, limit);
    console.log(`Parsed ${episodes.length} episodes from ${fetchedFrom}`);

    // Log a snippet around where items should be if none found
    if (episodes.length === 0) {
      const channelEnd = xml.indexOf("</channel>");
      if (channelEnd > 0) {
        console.log(`Last 500 chars before </channel>: ${xml.substring(Math.max(0, channelEnd - 500), channelEnd)}`);
      }
    }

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
