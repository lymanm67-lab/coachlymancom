import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: posts } = await supabase
      .from("blog_posts")
      .select("title, slug, excerpt, category, published_at, image_url")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(50);

    const items = (posts || [])
      .map(
        (p) => `    <item>
      <title><![CDATA[${p.title}]]></title>
      <link>https://coachlyman.com/blog/${p.slug}</link>
      <guid isPermaLink="true">https://coachlyman.com/blog/${p.slug}</guid>
      <description><![CDATA[${p.excerpt || ""}]]></description>
      <category>${p.category}</category>
      <pubDate>${new Date(p.published_at || Date.now()).toUTCString()}</pubDate>
      ${p.image_url ? `<enclosure url="${p.image_url}" type="image/jpeg" />` : ""}
    </item>`
      )
      .join("\n");

    const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Dr. Lyman Montgomery | CoachLyman.com Blog</title>
    <link>https://coachlyman.com/blog</link>
    <description>Leadership coaching, compliance consulting, faith integration, and personal growth insights from Dr. Lyman Montgomery.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="https://coachlyman.com/rss" rel="self" type="application/rss+xml" />
    <image>
      <url>https://coachlyman.com/favicon.png</url>
      <title>CoachLyman.com</title>
      <link>https://coachlyman.com</link>
    </image>
${items}
  </channel>
</rss>`;

    return new Response(rss, {
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    console.error("RSS error:", error);
    return new Response("RSS feed error", { status: 500 });
  }
});
