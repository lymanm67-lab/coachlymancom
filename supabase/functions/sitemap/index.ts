import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SITE_URL = "https://coachlyman.com";
const RSS_URL = "https://feeds.buzzsprout.com/2533260.rss";

const STATIC_PAGES = [
  { loc: "/", priority: "1.0", changefreq: "weekly" },
  { loc: "/blog", priority: "0.9", changefreq: "daily" },
  { loc: "/sacred-greeks", priority: "0.8", changefreq: "monthly" },
  { loc: "/sacred-not-sinful", priority: "0.8", changefreq: "monthly" },
  { loc: "/focus-driven-coaching", priority: "0.8", changefreq: "monthly" },
  { loc: "/focused-driven-compliance", priority: "0.8", changefreq: "monthly" },
  { loc: "/free-guide", priority: "0.7", changefreq: "monthly" },
  { loc: "/quizzes", priority: "0.7", changefreq: "monthly" },
  { loc: "/faq", priority: "0.6", changefreq: "monthly" },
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
    const rssResponse = await fetch(RSS_URL, {
      headers: { "User-Agent": "CoachLyman-Sitemap/1.0" },
    });
    if (!rssResponse.ok) return [];

    const xml = await rssResponse.text();
    const episodes: PodcastEpisode[] = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    let match;

    while ((match = itemRegex.exec(xml)) !== null) {
      const item = match[1];
      const linkMatch = item.match(/<link>(.*?)<\/link>/);
      const pubDateMatch = item.match(/<pubDate>(.*?)<\/pubDate>/);

      if (linkMatch && pubDateMatch) {
        const d = new Date(pubDateMatch[1]);
        episodes.push({
          url: linkMatch[1].trim(),
          date: d.toISOString().split("T")[0],
        });
      }
    }

    console.log(`Fetched ${episodes.length} podcast episodes from RSS`);
    return episodes;
  } catch (err) {
    console.error("Failed to fetch podcast RSS:", err);
    return [];
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch blog posts and podcast episodes in parallel
    const [postsResult, podcastEpisodes] = await Promise.all([
      supabase
        .from("blog_posts")
        .select("slug, updated_at, published_at")
        .eq("status", "published")
        .order("published_at", { ascending: false }),
      fetchPodcastEpisodes(),
    ]);

    const posts = postsResult.data;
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

    // Dynamic podcast episodes from RSS
    for (const ep of podcastEpisodes) {
      xml += `  <url>
    <loc>${ep.url}</loc>
    <lastmod>${ep.date}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
`;
    }

    // Podcast platform links
    for (const link of PODCAST_LINKS) {
      xml += `  <url>
    <loc>${link}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>
`;
    }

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
