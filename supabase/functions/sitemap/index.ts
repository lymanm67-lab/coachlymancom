import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SITE_URL = "https://www.coachlyman.com";
const JELLYPOD_URL = "https://sacredgreeks.jellypod.com";

const STATIC_PAGES = [
  { loc: "/", priority: "1.0", changefreq: "weekly" },
  { loc: "/start", priority: "0.9", changefreq: "weekly" },
  { loc: "/i-will-challenge", priority: "0.8", changefreq: "weekly" },
  { loc: "/dodd-webinar", priority: "0.8", changefreq: "weekly" },
  { loc: "/blog", priority: "0.9", changefreq: "daily" },
  { loc: "/products", priority: "0.9", changefreq: "weekly" },
  { loc: "/training", priority: "0.9", changefreq: "weekly" },
  { loc: "/pricing", priority: "0.9", changefreq: "weekly" },
  { loc: "/gifts", priority: "0.8", changefreq: "monthly" },
  { loc: "/sacred-greeks", priority: "0.8", changefreq: "monthly" },
  { loc: "/sacred-not-sinful", priority: "0.8", changefreq: "monthly" },
  { loc: "/focus-driven-coaching", priority: "0.8", changefreq: "monthly" },
  { loc: "/coaching-for-coaches", priority: "0.8", changefreq: "monthly" },
  { loc: "/focused-driven-compliance", priority: "0.8", changefreq: "monthly" },
  { loc: "/compliance-scorecard", priority: "0.8", changefreq: "monthly" },
  { loc: "/compliance-accelerator", priority: "0.8", changefreq: "monthly" },
  { loc: "/membership", priority: "0.8", changefreq: "monthly" },
  { loc: "/strategy-call", priority: "0.7", changefreq: "monthly" },
  { loc: "/free-guide", priority: "0.7", changefreq: "monthly" },
  { loc: "/quizzes", priority: "0.7", changefreq: "monthly" },
  { loc: "/leadership-assessment", priority: "0.7", changefreq: "monthly" },
  { loc: "/results", priority: "0.7", changefreq: "monthly" },
  { loc: "/podcast", priority: "0.7", changefreq: "weekly" },
  { loc: "/i-will-framework", priority: "0.9", changefreq: "monthly" },
  { loc: "/books", priority: "0.7", changefreq: "monthly" },
  { loc: "/books/focused-driven-millionaire", priority: "0.8", changefreq: "monthly" },
  { loc: "/press", priority: "0.7", changefreq: "monthly" },
  { loc: "/roi-calculator", priority: "0.7", changefreq: "monthly" },
  { loc: "/example-articles", priority: "0.7", changefreq: "monthly" },
  { loc: "/find-your-market", priority: "0.8", changefreq: "monthly" },
  { loc: "/market-report-2026", priority: "0.8", changefreq: "monthly" },
  { loc: "/reviews/submit", priority: "0.6", changefreq: "monthly" },
  { loc: "/audio-library", priority: "0.7", changefreq: "weekly" },
  { loc: "/webinar", priority: "0.7", changefreq: "monthly" },
  { loc: "/prism-budget", priority: "0.8", changefreq: "monthly" },
  { loc: "/ebook/i-cant-to-i-will", priority: "0.8", changefreq: "monthly" },
  { loc: "/ebook/sacred-greeks-field-guide", priority: "0.8", changefreq: "monthly" },
  { loc: "/ebook/coachs-first-90-days", priority: "0.8", changefreq: "monthly" },
  { loc: "/ebook/mask-you-wear-at-work", priority: "0.8", changefreq: "monthly" },
  { loc: "/ebook/proof-pastoral-guide", priority: "0.8", changefreq: "monthly" },
  { loc: "/faqs", priority: "0.6", changefreq: "monthly" },
  { loc: "/rejection-advantage", priority: "0.8", changefreq: "monthly" },
  { loc: "/rejection-advantage/assessment", priority: "0.7", changefreq: "monthly" },
  { loc: "/rejection-advantage/value-score", priority: "0.7", changefreq: "monthly" },
  { loc: "/rejection-advantage/scenarios", priority: "0.7", changefreq: "monthly" },
  { loc: "/rejection-advantage/cold-leads", priority: "0.7", changefreq: "monthly" },
  { loc: "/leadership-coaching", priority: "0.8", changefreq: "monthly" },
  { loc: "/compliance-training", priority: "0.8", changefreq: "monthly" },
  { loc: "/rejection-resilience", priority: "0.8", changefreq: "monthly" },
  { loc: "/why-coach-lyman", priority: "0.7", changefreq: "monthly" },
  { loc: "/case-studies", priority: "0.7", changefreq: "monthly" },
  { loc: "/free-tools", priority: "0.7", changefreq: "monthly" },
  { loc: "/enterprise", priority: "0.8", changefreq: "monthly" },
  { loc: "/certification", priority: "0.8", changefreq: "monthly" },
  { loc: "/success", priority: "0.7", changefreq: "weekly" },
  { loc: "/price-sheet", priority: "0.7", changefreq: "monthly" },
  { loc: "/ebn", priority: "0.9", changefreq: "weekly" },
  { loc: "/ebn/start", priority: "0.8", changefreq: "monthly" },
  { loc: "/ebn/join", priority: "0.8", changefreq: "monthly" },
  { loc: "/ebn/agendas", priority: "0.8", changefreq: "weekly" },
  { loc: "/ebn/events", priority: "0.8", changefreq: "weekly" },
  { loc: "/ebn/photos", priority: "0.7", changefreq: "weekly" },
  { loc: "/ebn/videos", priority: "0.7", changefreq: "weekly" },
  { loc: "/ebn/tbar", priority: "0.9", changefreq: "weekly" },
  { loc: "/ebn/tbar/survey", priority: "0.7", changefreq: "monthly" },
  { loc: "/ebn/tbar-committee", priority: "0.7", changefreq: "monthly" },
  { loc: "/ebn/faq", priority: "0.6", changefreq: "monthly" },
  { loc: "/ebn/businesses", priority: "0.7", changefreq: "monthly" },
  { loc: "/ebn/scholarship", priority: "0.7", changefreq: "monthly" },
  { loc: "/ebn/benefits", priority: "0.7", changefreq: "monthly" },
  { loc: "/ebn/affiliates", priority: "0.7", changefreq: "monthly" },
  { loc: "/ebn/history", priority: "0.7", changefreq: "monthly" },
  { loc: "/ebn/documents", priority: "0.6", changefreq: "weekly" },
  { loc: "/ebn/volunteer", priority: "0.6", changefreq: "monthly" },
  { loc: "/ebn/text-reminders", priority: "0.6", changefreq: "monthly" },
  { loc: "/privacy-policy", priority: "0.3", changefreq: "yearly" },
  { loc: "/terms-of-service", priority: "0.3", changefreq: "yearly" },
];

const PODCAST_LINKS = [
  "https://podcasts.apple.com/us/podcast/the-sacred-greeks-podcast/id1780377804",
  "https://open.spotify.com/show/6VTfgYuCZKkpbN1n4GxSaP",
  "https://www.buzzsprout.com/2533260",
];

interface PodcastEpisode {
  url: string;
  date: string;
}

async function fetchPodcastEpisodes(): Promise<PodcastEpisode[]> {
  try {
    const response = await fetch(JELLYPOD_URL, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; CoachLyman-Sitemap/1.0; +https://coachlyman.com)",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });
    if (!response.ok) return [];

    const html = await response.text();
    const episodes: PodcastEpisode[] = [];
    const seenUrls = new Set<string>();

    // Extract dates
    const dateRegex = /(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},\s+\d{4}/g;
    const dates = html.match(dateRegex) || [];

    // Extract episode URLs
    const fullUrlRegex = /href="(https:\/\/sacredgreeks\.jellypod\.com\/episodes\/[a-f0-9-]+)"[^>]*>([^<]+)</gi;
    let match;
    let dateIdx = 0;

    while ((match = fullUrlRegex.exec(html)) !== null) {
      const url = match[1].trim();
      const title = match[2].trim();
      if (seenUrls.has(url) || !title || title === "Watch Episode" || title.length < 5) continue;
      seenUrls.add(url);

      const dateStr = dates[dateIdx] || "";
      dateIdx++;
      const d = dateStr ? new Date(dateStr) : new Date();
      const iso = isNaN(d.getTime()) ? new Date().toISOString().split("T")[0] : d.toISOString().split("T")[0];

      episodes.push({ url, date: iso });
    }

    // Fallback: try relative URLs
    if (episodes.length === 0) {
      const relRegex = /href="(\/episodes\/[a-f0-9-]+)"[^>]*>([^<]+)</gi;
      dateIdx = 0;
      while ((match = relRegex.exec(html)) !== null) {
        const url = `${JELLYPOD_URL}${match[1].trim()}`;
        const title = match[2].trim();
        if (seenUrls.has(url) || !title || title === "Watch Episode" || title.length < 5) continue;
        seenUrls.add(url);

        const dateStr = dates[dateIdx] || "";
        dateIdx++;
        const d = dateStr ? new Date(dateStr) : new Date();
        const iso = isNaN(d.getTime()) ? new Date().toISOString().split("T")[0] : d.toISOString().split("T")[0];

        episodes.push({ url, date: iso });
      }
    }

    console.log(`Fetched ${episodes.length} podcast episodes from Jellypod`);
    return episodes;
  } catch (err) {
    console.error("Failed to fetch podcast episodes:", err);
    return [];
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch blog posts, funnels, and podcast episodes in parallel
    const [postsResult, funnelsResult, podcastEpisodes] = await Promise.all([
      supabase
        .from("blog_posts")
        .select("slug, updated_at, published_at")
        .eq("status", "published")
        .order("published_at", { ascending: false }),
      supabase
        .from("funnels")
        .select("slug, updated_at")
        .eq("is_active", true)
        .order("created_at", { ascending: true }),
      fetchPodcastEpisodes(),
    ]);

    const posts = postsResult.data;
    const funnels = funnelsResult.data;
    const today = new Date().toISOString().split("T")[0];

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
`;

    // Static pages
    for (const page of STATIC_PAGES) {
      xml += `  <url>
    <loc>${SITE_URL}${page.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>
`;
    }

    // Blog posts
    if (posts) {
      for (const post of posts) {
        const lastmod = (post.updated_at || post.published_at || today).split("T")[0];
        xml += `  <url>
    <loc>${SITE_URL}/blog/${post.slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
`;
      }
    }

    // Active funnels (landing pages only — OTM/downsell/thank-you are noindex)
    if (funnels) {
      for (const funnel of funnels) {
        const lastmod = (funnel.updated_at || today).split("T")[0];
        xml += `  <url>
    <loc>${SITE_URL}/funnel/${funnel.slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
`;
      }
    }

    // Published SEO landing pages
    const { data: landing } = await supabase
      .from("seo_landing_pages")
      .select("slug, updated_at")
      .eq("is_published", true);
    if (landing) {
      for (const lp of landing) {
        const lastmod = (lp.updated_at || today).split("T")[0];
        xml += `  <url>
    <loc>${SITE_URL}/l/${lp.slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
`;
      }
    }

    // External podcast URLs (Jellypod episodes, Apple/Spotify/Buzzsprout) intentionally

    // excluded — sitemaps must only list URLs on the same host (www.coachlyman.com).

    xml += `</urlset>`;

    return new Response(xml, {
      headers: {
        "Content-Type": "application/xml",
        "Cache-Control": "public, max-age=3600",
        ...corsHeaders,
      },
    });
  } catch (error) {
    console.error("Sitemap error:", error);
    return new Response("Error generating sitemap", { status: 500 });
  }
});
