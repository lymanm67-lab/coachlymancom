import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import newsletterHeaderImg from "@/assets/newsletter-header.png.asset.json";

interface IssueRow {
  slug: string;
  issue_number: string;
  issue_date: string;
  author: string;
  title_line1: string;
  title_line2: string;
  featured_image: string | null;
  featured_image_alt: string | null;
  excerpt: string;
  body_markdown: string;
  published: boolean;
  theme: string | null;
  think_md: string | null;
  act_md: string | null;
  lead_md: string | null;
  challenge_action: string | null;
  challenge_question: string | null;
  featured_resource_label: string | null;
  featured_resource_description: string | null;
  featured_resource_url: string | null;
  cta_label: string | null;
  cta_url: string | null;
}

// Minimal markdown -> HTML (paragraphs, **bold**, *italic*, headings, links)
function safeHref(raw: string): string {
  const trimmed = (raw || "").trim();
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed.replace(/"/g, "&quot;");
  if (trimmed.startsWith("/") || trimmed.startsWith("#")) return trimmed.replace(/"/g, "&quot;");
  return "#";
}

function renderMarkdown(md: string): string {
  if (!md) return "";
  const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c] || c));
  const blocks = md.split(/\n{2,}/);
  return blocks
    .map((blk) => {
      const t = blk.trim();
      if (!t) return "";
      let h: string | null = null;
      if (/^### /.test(t)) h = `<h3>${esc(t.replace(/^### /, ""))}</h3>`;
      else if (/^## /.test(t)) h = `<h2>${esc(t.replace(/^## /, ""))}</h2>`;
      else if (/^# /.test(t)) h = `<h1>${esc(t.replace(/^# /, ""))}</h1>`;
      else if (/^> /.test(t)) h = `<blockquote>${esc(t.replace(/^> /, ""))}</blockquote>`;
      else h = `<p>${esc(t).replace(/\n/g, "<br/>")}</p>`;
      return h;
    })
    .join("\n")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, text, href) => `<a href="${safeHref(href)}" target="_blank" rel="noopener noreferrer">${text}</a>`);
}


export default function NewsletterIssuePage() {
  const { slug } = useParams<{ slug: string }>();
  const [issue, setIssue] = useState<IssueRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    (async () => {
      if (!slug) return;
      const { data, error } = await supabase
        .from("newsletter_issues")
        .select("slug,issue_number,issue_date,author,title_line1,title_line2,featured_image,featured_image_alt,excerpt,body_markdown,published,theme,think_md,act_md,lead_md,challenge_action,challenge_question,featured_resource_label,featured_resource_description,featured_resource_url,cta_label,cta_url")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();
      setLoading(false);
      if (error || !data) {
        setNotFound(true);
        return;
      }
      setIssue(data as IssueRow);
    })();
  }, [slug]);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading…</div>;
  if (notFound || !issue) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-6">
        <h1 className="text-2xl font-bold">Issue not found</h1>
        <p className="text-muted-foreground">This newsletter issue may not be published yet.</p>
        <Link to="/i-will-letter"><Button>Back to The I WILL Letter</Button></Link>
      </div>
    );
  }

  const url = `https://www.coachlyman.com/newsletter/${issue.slug}`;
  const title = `${issue.title_line1} ${issue.title_line2}`.trim();

  return (
    <div className="min-h-screen" style={{ background: "#F8FAFC" }}>
      <Helmet>
        <title>{title} | I WILL Newsletter</title>
        <meta name="description" content={issue.excerpt.slice(0, 155)} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={issue.excerpt.slice(0, 200)} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="article" />
        {issue.featured_image && <meta property="og:image" content={issue.featured_image} />}
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Article",
          headline: title,
          author: { "@type": "Person", name: issue.author },
          datePublished: issue.issue_date,
          image: issue.featured_image,
        })}</script>
      </Helmet>

      {/* Branded header with I WILL image + acronym */}
      <header style={{ background: "linear-gradient(135deg,#030712,#0B1F3A 60%,#142a4a)", color: "#fff" }}>
        <div className="w-full">
          <img
            src={newsletterHeaderImg.url}
            alt="The I WILL Newsletter"
            className="w-full h-auto block"
          />
        </div>
        <div className="max-w-5xl mx-auto px-6 py-5">
          <div style={{ fontFamily: "'Inter',sans-serif", fontSize: 12.5, opacity: 0.85 }}>
            Issue #{issue.issue_number} • {issue.issue_date} • {issue.author}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1" style={{ fontFamily: "'Inter',sans-serif", fontSize: 12, letterSpacing: 1.5, fontWeight: 700 }}>
            {[
              ["I", "INTENTION", "#5EBFB6"],
              ["W", "WORTH", "#D4A93A"],
              ["I", "INTEGRITY", "#5EBFB6"],
              ["L", "LEARNING", "#D4A93A"],
              ["L", "LEVERAGE", "#5EBFB6"],
            ].map(([l, w, c]) => (
              <span key={w} style={{ color: c as string }}>
                <span style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 16, marginRight: 4 }}>{l}</span>
                {w}
              </span>
            ))}
          </div>
        </div>
      </header>

      <article className="max-w-3xl mx-auto px-6 py-10">
        <Link to="/i-will-letter" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" /> All issues
        </Link>

        <h1 className="text-4xl md:text-5xl font-bold leading-tight" style={{ fontFamily: "'Playfair Display', Georgia, serif", color: "#0B1F3A" }}>
          {issue.title_line1} <span style={{ color: "#D4A93A" }}>{issue.title_line2}</span>
        </h1>

        <div
          className="prose prose-lg max-w-none mt-8"
          style={{ fontFamily: "'Inter',sans-serif", color: "#1F2937", lineHeight: 1.75 }}
        >
          {issue.featured_image && (
            <img
              src={issue.featured_image}
              alt={issue.featured_image_alt || title}
              className="rounded-lg shadow-md issue-featured-img"
            />
          )}
          <div dangerouslySetInnerHTML={{ __html: renderMarkdown(issue.body_markdown || issue.excerpt) }} />
          <div style={{ clear: "both" }} />

          {issue.theme && (
            <div className="mt-10 p-5 rounded-lg" style={{ background: "linear-gradient(135deg,#0B1F3A,#0F766E)", color: "#fff" }}>
              <div style={{ fontSize: 12, letterSpacing: 1.8, color: "#D4A93A", fontWeight: 700 }}>THIS WEEK'S I WILL THEME</div>
              <div className="mt-2 text-xl" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>{issue.theme}</div>
            </div>
          )}

          {issue.think_md && (
            <section className="mt-8 pl-5" style={{ borderLeft: "4px solid #0F766E" }}>
              <div style={{ color: "#0F766E", fontWeight: 800, fontSize: 12.5, letterSpacing: 1.5 }}>I WILL THINK</div>
              <div className="mt-2" dangerouslySetInnerHTML={{ __html: renderMarkdown(issue.think_md) }} />
            </section>
          )}
          {issue.act_md && (
            <section className="mt-6 pl-5" style={{ borderLeft: "4px solid #D4A93A" }}>
              <div style={{ color: "#D4A93A", fontWeight: 800, fontSize: 12.5, letterSpacing: 1.5 }}>I WILL ACT</div>
              <div className="mt-2" dangerouslySetInnerHTML={{ __html: renderMarkdown(issue.act_md) }} />
            </section>
          )}
          {issue.lead_md && (
            <section className="mt-6 pl-5" style={{ borderLeft: "4px solid #0B1F3A" }}>
              <div style={{ color: "#0B1F3A", fontWeight: 800, fontSize: 12.5, letterSpacing: 1.5 }}>I WILL LEAD</div>
              <div className="mt-2" dangerouslySetInnerHTML={{ __html: renderMarkdown(issue.lead_md) }} />
            </section>
          )}

          {issue.challenge_action && issue.challenge_question && (
            <div className="mt-10 p-5 rounded-lg" style={{ background: "#D4A93A", color: "#030712" }}>
              <div style={{ fontWeight: 800, fontSize: 12.5, letterSpacing: 1.5, color: "#0B1F3A" }}>THE I WILL CHALLENGE</div>
              <p className="mt-2 text-lg" style={{ fontFamily: "'Playfair Display',Georgia,serif" }}><strong>Do:</strong> {issue.challenge_action}</p>
              <p className="mt-1 italic" style={{ fontFamily: "'Playfair Display',Georgia,serif" }}><strong>Ask:</strong> {issue.challenge_question}</p>
            </div>
          )}

          {issue.featured_resource_label && issue.featured_resource_url && (
            <div className="mt-8 p-5 rounded-lg border" style={{ borderColor: "#D4A93A" }}>
              <div style={{ color: "#0F766E", fontWeight: 700, fontSize: 12.5, letterSpacing: 1.5 }}>FEATURED RESOURCE</div>
              <div className="mt-2 text-lg font-semibold" style={{ color: "#0B1F3A" }}>{issue.featured_resource_label}</div>
              {issue.featured_resource_description && <p className="text-sm text-muted-foreground mt-1">{issue.featured_resource_description}</p>}
              <a href={issue.featured_resource_url} className="inline-block mt-3 px-4 py-2 rounded text-sm font-bold tracking-wide" style={{ background: "#0B1F3A", color: "#fff" }}>Explore →</a>
            </div>
          )}

          {issue.cta_label && issue.cta_url && (
            <div className="mt-10 p-6 rounded-lg text-center" style={{ background: "#0B1F3A", color: "#fff" }}>
              <div style={{ fontSize: 12, letterSpacing: 1.8, color: "#D4A93A", fontWeight: 700 }}>TAKE THE NEXT STEP</div>
              <a href={issue.cta_url} className="inline-block mt-4 px-6 py-3 rounded font-extrabold tracking-wide" style={{ background: "#D4A93A", color: "#0B1F3A" }}>{issue.cta_label} →</a>
            </div>
          )}
        </div>

        <style>{`
          .issue-featured-img {
            width: 100%;
            height: auto;
            margin: 0 0 1.25rem 0;
            display: block;
          }
          @media (min-width: 768px) {
            .issue-featured-img {
              float: left;
              width: 45%;
              max-width: 380px;
              margin: 0.25rem 1.75rem 1rem 0;
              shape-outside: margin-box;
            }
          }
        `}</style>


        <div className="mt-12 p-6 rounded-lg" style={{ background: "#0B1F3A", color: "#fff" }}>
          <div style={{ fontFamily: "'Inter',sans-serif", fontWeight: 700, fontSize: 13, letterSpacing: 1.5, color: "#D4A93A" }}>
            STAY CONNECTED
          </div>
          <p className="mt-2 text-sm opacity-90">Get The I WILL Letter delivered weekly.</p>
          <Link to="/i-will-letter">
            <Button className="mt-4" style={{ background: "#D4A93A", color: "#0B1F3A" }}>Subscribe</Button>
          </Link>
        </div>
      </article>
    </div>
  );
}
