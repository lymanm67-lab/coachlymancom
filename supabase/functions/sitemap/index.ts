import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SITE_URL = "https://coachlyman.com";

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

const PODCAST_EPISODES = [
  { url: "https://sacredgreeks.jellypod.com/episodes/3551306b-4aa3-4662-b2e1-a708f88d22f7", date: "2026-01-27" },
  { url: "https://sacredgreeks.jellypod.com/episodes/ba2eed33-d0f1-40db-940e-7ef84a8ca134", date: "2025-12-24" },
  { url: "https://sacredgreeks.jellypod.com/episodes/76d49fea-389b-44a6-8e3f-6aaa9640ceca", date: "2025-12-08" },
  { url: "https://sacredgreeks.jellypod.com/episodes/5fbc676e-e457-4bbd-b52c-794d17316ee4", date: "2025-12-05" },
  { url: "https://sacredgreeks.jellypod.com/episodes/fc91c5f9-0f4a-4e15-a78a-8410cc4a1ca9", date: "2025-12-04" },
  { url: "https://sacredgreeks.jellypod.com/episodes/c28cfc27-d9c4-4267-bbc7-cdba3365902b", date: "2025-12-01" },
  { url: "https://sacredgreeks.jellypod.com/episodes/c0882ead-8780-4e5a-8dbf-24d45fc248fe", date: "2025-11-24" },
  { url: "https://sacredgreeks.jellypod.com/episodes/ccec6d75-2b89-4136-9c4a-71fd1eecd7b6", date: "2025-11-14" },
  { url: "https://sacredgreeks.jellypod.com/episodes/a532941a-361f-41ee-a238-367f3742458c", date: "2025-11-13" },
  { url: "https://sacredgreeks.jellypod.com/episodes/6f0e83c9-c43e-4573-8d3d-de0a6bf87037", date: "2025-09-01" },
  { url: "https://sacredgreeks.jellypod.com/episodes/396ae75e-da5f-4e3b-9935-a2f4b1f6196c", date: "2025-08-31" },
  { url: "https://sacredgreeks.jellypod.com/episodes/9c0d7bef-32b7-4372-bab9-b3e4268f78bb", date: "2025-08-29" },
];

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: posts } = await supabase
      .from("blog_posts")
      .select("slug, updated_at, published_at")
      .eq("status", "published")
      .order("published_at", { ascending: false });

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

    // Individual podcast episodes
    for (const ep of PODCAST_EPISODES) {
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
