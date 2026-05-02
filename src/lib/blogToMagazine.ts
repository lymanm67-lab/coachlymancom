// Converts an array of blog posts into a MagazineDoc, auto-paginating long
// bodies at ~300 words per page so each spread reads cleanly in the flipbook.

import type { MagazineDoc, MagazinePage } from "./flipbookRenderer";

export interface BlogPostInput {
  title: string;
  excerpt?: string | null;
  content?: string | null;
  category?: string | null;
  slug?: string | null;
}

const WORDS_PER_PAGE = 300;

function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<\/(p|div|h[1-6]|li|br)>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function paginate(text: string, wordsPerPage = WORDS_PER_PAGE): string[] {
  const paragraphs = text.split(/\n\n+/).filter(Boolean);
  const pages: string[] = [];
  let buf: string[] = [];
  let count = 0;
  for (const p of paragraphs) {
    const w = p.split(/\s+/).length;
    if (count + w > wordsPerPage && buf.length) {
      pages.push(buf.join("\n\n"));
      buf = [p];
      count = w;
    } else {
      buf.push(p);
      count += w;
    }
  }
  if (buf.length) pages.push(buf.join("\n\n"));
  return pages.length ? pages : [text];
}

export function buildMagazineFromPosts(
  posts: BlogPostInput[],
  opts: {
    title: string;
    subtitle?: string;
    pillar: "faith" | "compliance" | "coaching";
    ctaUrl?: string;
    ctaText?: string;
  }
): MagazineDoc {
  const pages: MagazinePage[] = [];

  // Cover
  pages.push({
    type: "cover",
    title: opts.title,
    subtitle: opts.subtitle || `${posts.length} feature${posts.length === 1 ? "" : "s"} from the Coach Lyman blog`,
  });

  // TOC
  pages.push({
    type: "toc",
    title: "Contents",
    bullets: posts.map((p) => p.title),
  });

  // Articles (auto-paginated)
  for (const post of posts) {
    const body = stripHtml(post.content || post.excerpt || "");
    const chunks = paginate(body);
    chunks.forEach((chunk, i) => {
      pages.push({
        type: "article",
        title: i === 0 ? post.title : `${post.title} (cont.)`,
        subtitle: i === 0 ? (post.excerpt || undefined) : undefined,
        body: chunk,
      });
    });
  }

  // CTA back page
  pages.push({
    type: "cta",
    title: "Keep going.",
    body: "Read more articles, get coaching, and access free tools at coachlyman.com.",
    cta_text: opts.ctaText || "Visit Coach Lyman",
    cta_url: opts.ctaUrl || "https://www.coachlyman.com",
  });

  return {
    title: opts.title,
    subtitle: opts.subtitle,
    pillar: opts.pillar,
    pages,
  };
}
