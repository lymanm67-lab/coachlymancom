import { useState, lazy, Suspense, useEffect } from "react";
import { trackContent } from "@/lib/contentTracker";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ReadingProgress from "@/components/ReadingProgress";
import { Badge } from "@/components/ui/badge";
import { Calendar, ArrowLeft, ArrowRight, Share2, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const BlogTableOfContents = lazy(() => import("@/components/BlogTableOfContents"));
import { BlogProductCTA } from "@/components/BlogProductCTA";
import { BlogEngagementCTA } from "@/components/BlogEngagementCTA";

const BlogPost = () => {
  const [copied, setCopied] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [copiedMedium, setCopiedMedium] = useState(false);
  const { slug } = useParams<{ slug: string }>();

  const { data: post, isLoading, error } = useQuery({
    queryKey: ["blog-post", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("slug", slug)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });

  // Track blog post view
  useEffect(() => {
    if (post) {
      trackContent({
        contentType: "blog",
        contentId: post.id,
        contentTitle: post.title,
        contentCategory: post.category,
        engagementType: "view",
      });
    }
  }, [post?.id]);

  // Fetch related posts by same category
  const { data: relatedPosts = [] } = useQuery({
    queryKey: ["related-posts", post?.category, post?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("blog_posts")
        .select("id, title, slug, excerpt, image_url, category, published_at, content")
        .eq("status", "published")
        .eq("category", post!.category)
        .neq("id", post!.id)
        .order("published_at", { ascending: false })
        .limit(3);
      return data || [];
    },
    enabled: !!post?.category && !!post?.id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="pt-32 pb-16 text-center">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="pt-32 pb-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Post Not Found</h1>
          <Link to="/blog">
            <Button variant="outline"><ArrowLeft className="w-4 h-4 mr-2" /> Back to Blog</Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  // Parse inline markdown (bold, links) within a text string
  const parseInline = (text: string, keyPrefix: string) => {
    const parts: React.ReactNode[] = [];
    // Match markdown links [text](url), bold with links **[text](url)**, and bold **text**
    const regex = /\*\*\[([^\]]+)\]\(([^)]+)\)\*\*|\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g;
    let lastIndex = 0;
    let match;
    let partIndex = 0;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index));
      }
      if (match[1] && match[2]) {
        // Bold link **[text](url)**
        const isExternal = match[2].startsWith("http");
        parts.push(
          <a
            key={`${keyPrefix}-${partIndex++}`}
            href={match[2]}
            className="text-primary hover:underline font-bold"
            {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {match[1]}
          </a>
        );
      } else if (match[3] && match[4]) {
        // Regular link [text](url)
        const isExternal = match[4].startsWith("http");
        parts.push(
          <a
            key={`${keyPrefix}-${partIndex++}`}
            href={match[4]}
            className="text-primary hover:underline font-medium"
            {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {match[3]}
          </a>
        );
      } else if (match[5]) {
        // Bold **text** - recursively parse for links inside
        const boldContent = match[5];
        const innerParts = parseInline(boldContent, `${keyPrefix}-b${partIndex}`);
        parts.push(<strong key={`${keyPrefix}-${partIndex++}`}>{innerParts}</strong>);
      }
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }
    return parts.length > 0 ? parts : [text];
  };

  // Render markdown content with headers, lists, links, bold
  const renderContent = (content: string) => {
    // Remove H1 if it duplicates the title
    const lines = content.split("\n").filter((line) => !line.startsWith("# "));
    
    const contentLines = content.split("\n").filter((line) => !line.startsWith("# "));
    let lineIdx = -1;
    // Track original line indices for heading IDs
    const origLines = content.split("\n");
    
    return contentLines.map((line, i) => {
      // Find original line index for stable heading IDs
      const origIdx = origLines.indexOf(line, lineIdx + 1);
      if (origIdx >= 0) lineIdx = origIdx;
      const headingId = `heading-${origIdx >= 0 ? origIdx : i}`;
      
      if (line.startsWith("## ") && !line.startsWith("### ")) return <h2 key={i} id={headingId} className="text-2xl font-bold mt-8 mb-4 scroll-mt-24">{parseInline(line.slice(3), `h2-${i}`)}</h2>;
      if (line.startsWith("### ")) return <h3 key={i} id={headingId} className="text-xl font-bold mt-6 mb-3 scroll-mt-24">{parseInline(line.slice(4), `h3-${i}`)}</h3>;
      if (line.startsWith("- ")) return <li key={i} className="ml-6 mb-2 list-disc text-muted-foreground">{parseInline(line.slice(2), `li-${i}`)}</li>;
      if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-6 mb-2 list-decimal text-muted-foreground">{parseInline(line.replace(/^\d+\.\s/, ""), `ol-${i}`)}</li>;
      if (line.trim() === "") return <br key={i} />;
      return <p key={i} className="text-muted-foreground leading-relaxed mb-4">{parseInline(line, `p-${i}`)}</p>;
    });
  };

  // Extract FAQ pairs from markdown content (### question followed by answer text)
  const extractFaqSchema = (content: string) => {
    const lines = content.split("\n");
    const faqs: { question: string; answer: string }[] = [];
    let inFaqSection = false;
    let currentQuestion = "";
    let currentAnswer = "";

    for (const line of lines) {
      // Detect FAQ section header
      if (/^##\s.*FAQ/i.test(line) || /^##\s.*Frequently Asked/i.test(line)) {
        inFaqSection = true;
        continue;
      }
      // Exit FAQ section on next H2
      if (inFaqSection && /^##\s/.test(line) && !/FAQ/i.test(line) && !/Frequently Asked/i.test(line)) {
        if (currentQuestion && currentAnswer.trim()) {
          faqs.push({ question: currentQuestion, answer: currentAnswer.trim() });
        }
        inFaqSection = false;
        continue;
      }
      if (!inFaqSection) continue;

      if (line.startsWith("### ")) {
        if (currentQuestion && currentAnswer.trim()) {
          faqs.push({ question: currentQuestion, answer: currentAnswer.trim() });
        }
        currentQuestion = line.slice(4).replace(/\*\*/g, "").trim();
        currentAnswer = "";
      } else if (currentQuestion && line.trim()) {
        // Strip markdown links and bold for plain text answer
        const plain = line.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, "");
        currentAnswer += (currentAnswer ? " " : "") + plain.trim();
      }
    }
    if (currentQuestion && currentAnswer.trim()) {
      faqs.push({ question: currentQuestion, answer: currentAnswer.trim() });
    }
    return faqs;
  };

  const faqItems = extractFaqSchema(post.content);

  const wordCount = post.word_count || post.content.split(/\s+/).length;
  const readingTime = Math.max(1, Math.ceil(wordCount / 250));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.seo_title || post.title,
    description: post.seo_description || post.excerpt || "",
    image: post.image_url || "https://www.coachlyman.com/og-image.jpg",
    wordCount: wordCount,
    author: {
      "@type": "Person",
      name: "Dr. Lyman Montgomery",
      url: "https://www.coachlyman.com",
      jobTitle: "Executive Coach & Compliance Consultant",
    },
    publisher: {
      "@type": "Organization",
      name: "Coach Lyman",
      url: "https://www.coachlyman.com",
      logo: {
        "@type": "ImageObject",
        url: "https://www.coachlyman.com/favicon.png",
      },
    },
    datePublished: post.published_at || post.created_at,
    dateModified: post.updated_at || post.created_at,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://www.coachlyman.com/blog/${post.slug}`,
    },
    ...(post.target_keyword ? { keywords: post.target_keyword } : {}),
    articleSection: post.category,
    inLanguage: "en-US",
  };

  const faqJsonLd = faqItems.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  } : null;

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>{post.seo_title || post.title} | Dr. Lyman Montgomery</title>
        <meta name="description" content={post.seo_description || post.excerpt || ""} />
        <link rel="canonical" href={`https://www.coachlyman.com/blog/${post.slug}`} />
        <meta property="og:title" content={post.seo_title || post.title} />
        <meta property="og:description" content={post.seo_description || post.excerpt || ""} />
        <meta property="og:image" content={post.image_url || "https://www.coachlyman.com/og-image.jpg"} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`https://www.coachlyman.com/blog/${post.slug}`} />
        <meta property="og:site_name" content="Coach Lyman" />
        <meta property="article:published_time" content={post.published_at || post.created_at} />
        <meta property="article:modified_time" content={post.updated_at || post.created_at} />
        <meta property="article:author" content="Dr. Lyman Montgomery" />
        <meta property="article:section" content={post.category} />
        {post.target_keyword && <meta property="article:tag" content={post.target_keyword} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@coachlyman" />
        <meta name="twitter:creator" content="@coachlyman" />
        <meta name="twitter:title" content={post.seo_title || post.title} />
        <meta name="twitter:description" content={post.seo_description || post.excerpt || ""} />
        <meta name="twitter:image" content={post.image_url || "https://www.coachlyman.com/og-image.jpg"} />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
        <meta name="author" content="Dr. Lyman Montgomery" />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        {faqJsonLd && <script type="application/ld+json">{JSON.stringify(faqJsonLd)}</script>}
      </Helmet>
      <Header />

      <ReadingProgress />
      <article className="pt-24 lg:pt-8 pb-16">
        <div className="container mx-auto px-4">
          <Breadcrumbs items={[{ label: "Blog", href: "/blog" }, { label: post.title }]} />
          <div className="max-w-5xl mx-auto grid xl:grid-cols-[1fr_220px] gap-8">
          <div>
            <Link to="/blog">
              <Button variant="ghost" size="sm" className="mb-6">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Blog
              </Button>
            </Link>

            {post.image_url && (
              <div className="aspect-video rounded-lg overflow-hidden mb-8">
                <img src={post.image_url} alt={post.title} className="w-full h-full object-cover" loading="lazy" width={1200} height={675} />
              </div>
            )}

            <Badge variant="secondary" className="mb-4">{post.category}</Badge>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">{post.title}</h1>
            
            <div className="flex items-center justify-between flex-wrap gap-4 text-sm text-muted-foreground mb-8 pb-8 border-b">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {post.published_at
                    ? new Date(post.published_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
                    : new Date(post.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                </span>
                <span>Dr. Lyman Montgomery</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 text-xs"><Share2 className="w-3.5 h-3.5" /> Share</span>
                <a
                  href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(`https://coachlyman.com/blog/${post.slug}`)}&text=${encodeURIComponent(post.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on X/Twitter"
                >
                  <Button variant="outline" size="icon" className="h-8 w-8">
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                  </Button>
                </a>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`https://coachlyman.com/blog/${post.slug}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on LinkedIn"
                >
                  <Button variant="outline" size="icon" className="h-8 w-8">
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                  </Button>
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`https://coachlyman.com/blog/${post.slug}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Share on Facebook"
                >
                  <Button variant="outline" size="icon" className="h-8 w-8">
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                  </Button>
                </a>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  aria-label="Copy link"
                  onClick={() => {
                    navigator.clipboard.writeText(`https://coachlyman.com/blog/${post.slug}`);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                >
                  {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            {/* Copy to Medium */}
            <div className="flex items-center gap-2 mb-8">
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => {
                  // Build clean HTML for Medium paste
                  const lines = post.content.split("\n").filter((l: string) => !l.startsWith("# "));
                  const html = lines.map((line: string) => {
                    if (line.startsWith("## ")) return `<h2>${line.slice(3).replace(/\*\*/g, "")}</h2>`;
                    if (line.startsWith("### ")) return `<h3>${line.slice(4).replace(/\*\*/g, "")}</h3>`;
                    if (line.startsWith("- ")) return `<li>${line.slice(2).replace(/\*\*/g, "")}</li>`;
                    if (line.trim() === "") return "";
                    return `<p>${line.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')}</p>`;
                  }).join("\n");
                  const fullHtml = `<h1>${post.title}</h1>\n${html}\n<p><em>Originally published at <a href="https://coachlyman.com/blog/${post.slug}">CoachLyman.com</a></em></p>`;
                  const blob = new Blob([fullHtml], { type: "text/html" });
                  navigator.clipboard.write([new ClipboardItem({ "text/html": blob, "text/plain": new Blob([post.content], { type: "text/plain" }) })]);
                  setCopiedMedium(true);
                  setTimeout(() => setCopiedMedium(false), 3000);
                }}
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z"/></svg>
                {copiedMedium ? "Copied for Medium!" : "Copy for Medium"}
              </Button>
              <span className="text-xs text-muted-foreground">Paste directly into Medium's editor</span>
            </div>

            <div className="prose prose-lg max-w-none">
              {renderContent(post.content)}
            </div>

            {post.social_caption && (
              <div className="mt-10 p-5 rounded-lg border bg-muted/40">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold">📋 Ready-to-Post Social Caption</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs gap-1"
                    onClick={() => {
                      navigator.clipboard.writeText(post.social_caption!);
                      setCopiedCaption(true);
                      setTimeout(() => setCopiedCaption(false), 2000);
                    }}
                  >
                    {copiedCaption ? <><Check className="w-3 h-3" /> Copied!</> : <><Copy className="w-3 h-3" /> Copy</>}
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{post.social_caption}</p>
              </div>
            )}
          </div>
          {/* Sticky TOC sidebar */}
          <aside className="hidden xl:block">
            <Suspense fallback={null}>
              <BlogTableOfContents content={post.content} />
            </Suspense>
          </aside>
          </div>
        </div>
        {/* Product recommendations based on post category */}
        <div className="max-w-4xl mx-auto px-4 space-y-8">
          <BlogEngagementCTA category={post.category} />
          <BlogProductCTA category={post.category} />
        </div>
      </article>

      {/* Related Posts */}
      {relatedPosts.length > 0 && (
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <h2 className="text-2xl font-bold mb-8 text-center">Related Articles</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {relatedPosts.map((rp: any) => {
                  const words = (rp.content || "").split(/\s+/).length;
                  const readTime = `${Math.max(1, Math.ceil(words / 200))} min read`;
                  return (
                    <Link key={rp.id} to={`/blog/${rp.slug}`}>
                      <Card className="group overflow-hidden border-2 hover:border-accent/30 transition-all hover:shadow-[var(--shadow-elegant)] h-full">
                        {rp.image_url && (
                          <div className="aspect-video overflow-hidden">
                            <img
                              src={rp.image_url}
                              alt={rp.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              loading="lazy"
                              width={400}
                              height={225}
                            />
                          </div>
                        )}
                        <CardHeader className="pb-2">
                          <Badge variant="secondary" className="w-fit mb-1 text-xs">{rp.category}</Badge>
                          <CardTitle className="text-base group-hover:text-accent transition-colors line-clamp-2">{rp.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <CardDescription className="line-clamp-2 text-sm">{rp.excerpt}</CardDescription>
                          <Button variant="link" className="px-0 mt-2 text-accent hover:text-accent/80 text-sm">
                            Read More <ArrowRight className="w-3 h-3 ml-1" />
                          </Button>
                        </CardContent>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};

export default BlogPost;
