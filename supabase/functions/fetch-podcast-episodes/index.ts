import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const JELLYPOD_URL = "https://sacredgreeks.jellypod.com";

interface PodcastEpisode {
  title: string;
  date: string;
  dateDisplay: string;
  url: string;
  description?: string;
}

function parseDate(dateStr: string): { iso: string; display: string } {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return { iso: "", display: dateStr };
  const iso = d.toISOString().split("T")[0];
  const display = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  return { iso, display };
}

function extractEpisodesFromHTML(html: string): PodcastEpisode[] {
  const episodes: PodcastEpisode[] = [];

  // Match episode links with titles: <a href="/episodes/UUID">Title</a>
  // The Jellypod page has links like: <a ...href="/episodes/UUID"...>Title</a>
  // And dates appear before episode blocks

  // Strategy: find all episode URLs and titles from anchor tags
  const episodeLinkRegex = /href="(\/episodes\/[a-f0-9-]+)"[^>]*>([^<]+)</gi;
  const fullUrlRegex = /href="(https:\/\/sacredgreeks\.jellypod\.com\/episodes\/[a-f0-9-]+)"[^>]*>([^<]+)</gi;

  // Also try to extract dates - they appear as text like "March 3, 2026" before episode blocks
  const dateRegex = /(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+\d{4}/g;
  const dates = html.match(dateRegex) || [];

  const seenUrls = new Set<string>();
  let match;
  let dateIdx = 0;

  // Try full URLs first
  while ((match = fullUrlRegex.exec(html)) !== null) {
    const url = match[1].trim();
    const title = match[2].trim();
    if (seenUrls.has(url) || !title || title === "Watch Episode" || title.length < 5) continue;
    seenUrls.add(url);

    const dateStr = dates[dateIdx] || "";
    const { iso, display } = dateStr ? parseDate(dateStr) : { iso: "", display: "" };
    dateIdx++;

    episodes.push({ title, date: iso, dateDisplay: display, url });
  }

  // If no full URLs found, try relative
  if (episodes.length === 0) {
    while ((match = episodeLinkRegex.exec(html)) !== null) {
      const url = `${JELLYPOD_URL}${match[1].trim()}`;
      const title = match[2].trim();
      if (seenUrls.has(url) || !title || title === "Watch Episode" || title.length < 5) continue;
      seenUrls.add(url);

      const dateStr = dates[dateIdx] || "";
      const { iso, display } = dateStr ? parseDate(dateStr) : { iso: "", display: "" };
      dateIdx++;

      episodes.push({ title, date: iso, dateDisplay: display, url });
    }
  }

  return episodes;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const url = new URL(req.url);
    const limit = parseInt(url.searchParams.get("limit") || "20", 10);

    console.log(`Fetching podcast episodes from ${JELLYPOD_URL}`);
    const response = await fetch(JELLYPOD_URL, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; CoachLyman/1.0; +https://coachlyman.com)",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });

    if (!response.ok) {
      throw new Error(`Jellypod fetch failed: ${response.status}`);
    }

    const html = await response.text();
    console.log(`HTML response length: ${html.length} chars`);

    const episodes = extractEpisodesFromHTML(html).slice(0, limit);
    console.log(`Parsed ${episodes.length} episodes`);

    if (episodes.length > 0) {
      console.log(`First episode: ${episodes[0].title} (${episodes[0].date})`);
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
