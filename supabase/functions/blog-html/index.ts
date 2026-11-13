import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  try {
    const url = new URL(req.url);
    // Extract slug from path: /blog-html/my-post-slug
    const slug = url.pathname.split("/").pop();

    if (!slug) {
      return new Response("Missing slug", { status: 400 });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: post, error } = await supabase
      .from("blog_posts")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (error || !post) {
      return new Response("Post not found", { status: 404 });
    }

    // Convert markdown content to HTML
    const contentHtml = markdownToHtml(post.content);

    const publishedDate = post.published_at
      ? new Date(post.published_at).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "";

    const canonicalUrl = `https://www.coachlyman.com/blog/${post.slug}`;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(post.seo_title || post.title)} | Dr. Lyman Montgomery</title>
  <meta name="description" content="${escapeHtml(post.seo_description || post.excerpt || "")}" />
  <link rel="canonical" href="${canonicalUrl}" />
  <meta property="og:title" content="${escapeHtml(post.seo_title || post.title)}" />
  <meta property="og:description" content="${escapeHtml(post.seo_description || post.excerpt || "")}" />
  <meta property="og:image" content="${post.image_url || "https://coachlyman.com/og-image.jpg"}" />
  <meta property="og:type" content="article" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="article:published_time" content="${post.published_at || post.created_at}" />
  <meta property="article:author" content="Dr. Lyman Montgomery" />
  <style>
    body { font-family: Georgia, serif; max-width: 720px; margin: 0 auto; padding: 2rem 1rem; color: #1a1a1a; line-height: 1.8; }
    h1 { font-size: 2.2rem; line-height: 1.2; margin-bottom: 0.5rem; }
    h2 { font-size: 1.6rem; margin-top: 2rem; }
    h3 { font-size: 1.3rem; margin-top: 1.5rem; }
    img { max-width: 100%; height: auto; border-radius: 8px; }
    .meta { color: #666; font-size: 0.9rem; margin-bottom: 2rem; }
    .category { display: inline-block; background: #f0f0f0; padding: 2px 10px; border-radius: 4px; font-size: 0.8rem; margin-bottom: 1rem; }
    a { color: #1a73e8; }
    blockquote { border-left: 3px solid #ccc; padding-left: 1rem; margin-left: 0; color: #555; }
    .footer-note { margin-top: 3rem; padding-top: 1.5rem; border-top: 1px solid #eee; font-size: 0.85rem; color: #666; }
  </style>
</head>
<body>
  <article>
    ${post.image_url ? `<img src="${post.image_url}" alt="${escapeHtml(post.title)}" />` : ""}
    <span class="category">${escapeHtml(post.category)}</span>
    <h1>${escapeHtml(post.title)}</h1>
    <div class="meta">
      ${publishedDate ? `<time>${publishedDate}</time> · ` : ""}By Dr. Lyman Montgomery
    </div>
    ${contentHtml}
    <div class="footer-note">
      <p>Originally published at <a href="${canonicalUrl}">CoachLyman.com</a></p>
    </div>
  </article>
</body>
</html>`;

    return new Response(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err) {
    console.error("blog-html error:", err);
    return new Response("Server error", { status: 500 });
  }
});

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function markdownToHtml(md: string): string {
  const lines = md.split("\n");
  const result: string[] = [];
  let inList = false;
  let listType = "";

  for (const line of lines) {
    // Close list if we're no longer in one
    if (inList && !line.startsWith("- ") && !/^\d+\.\s/.test(line)) {
      result.push(listType === "ul" ? "</ul>" : "</ol>");
      inList = false;
    }

    if (line.startsWith("# ")) {
      // Skip H1 (title is rendered separately)
      continue;
    } else if (line.startsWith("## ")) {
      result.push(`<h2>${inlineMarkdown(line.slice(3))}</h2>`);
    } else if (line.startsWith("### ")) {
      result.push(`<h3>${inlineMarkdown(line.slice(4))}</h3>`);
    } else if (line.startsWith("- ")) {
      if (!inList || listType !== "ul") {
        if (inList) result.push("</ol>");
        result.push("<ul>");
        inList = true;
        listType = "ul";
      }
      result.push(`<li>${inlineMarkdown(line.slice(2))}</li>`);
    } else if (/^\d+\.\s/.test(line)) {
      if (!inList || listType !== "ol") {
        if (inList) result.push("</ul>");
        result.push("<ol>");
        inList = true;
        listType = "ol";
      }
      result.push(`<li>${inlineMarkdown(line.replace(/^\d+\.\s/, ""))}</li>`);
    } else if (line.trim() === "") {
      result.push("");
    } else {
      result.push(`<p>${inlineMarkdown(line)}</p>`);
    }
  }

  if (inList) {
    result.push(listType === "ul" ? "</ul>" : "</ol>");
  }

  return result.join("\n");
}

function inlineMarkdown(text: string): string {
  // Bold links **[text](url)**
  text = text.replace(/\*\*\[([^\]]+)\]\(([^)]+)\)\*\*/g, '<a href="$2"><strong>$1</strong></a>');
  // Regular links [text](url)
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
  // Bold **text**
  text = text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  // Italic *text*
  text = text.replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return text;
}
