import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Badge } from "@/components/ui/badge";
import { Calendar, ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const BlogPost = () => {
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
    
    return lines.map((line, i) => {
      if (line.startsWith("## ")) return <h2 key={i} className="text-2xl font-bold mt-8 mb-4">{parseInline(line.slice(3), `h2-${i}`)}</h2>;
      if (line.startsWith("### ")) return <h3 key={i} className="text-xl font-bold mt-6 mb-3">{parseInline(line.slice(4), `h3-${i}`)}</h3>;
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

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.seo_title || post.title,
    description: post.seo_description || post.excerpt || "",
    image: post.image_url || "https://coachlyman.com/og-image.jpg",
    author: {
      "@type": "Person",
      name: "Dr. Lyman Montgomery",
      url: "https://coachlyman.com",
    },
    publisher: {
      "@type": "Organization",
      name: "CoachLyman.com",
      logo: {
        "@type": "ImageObject",
        url: "https://coachlyman.com/favicon.png",
      },
    },
    datePublished: post.published_at || post.created_at,
    dateModified: post.updated_at || post.created_at,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://coachlyman.com/blog/${post.slug}`,
    },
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
        <link rel="canonical" href={`https://coachlyman.com/blog/${post.slug}`} />
        <meta property="og:title" content={post.seo_title || post.title} />
        <meta property="og:description" content={post.seo_description || post.excerpt || ""} />
        <meta property="og:image" content={post.image_url || "https://coachlyman.com/og-image.jpg"} />
        <meta property="og:image:width" content="800" />
        <meta property="og:image:height" content="450" />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`https://coachlyman.com/blog/${post.slug}`} />
        <meta property="article:published_time" content={post.published_at || post.created_at} />
        <meta property="article:modified_time" content={post.updated_at || post.created_at} />
        <meta property="article:author" content="Dr. Lyman Montgomery" />
        <meta property="article:section" content={post.category} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={post.seo_title || post.title} />
        <meta name="twitter:description" content={post.seo_description || post.excerpt || ""} />
        <meta name="twitter:image" content={post.image_url || "https://coachlyman.com/og-image.jpg"} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        {faqJsonLd && <script type="application/ld+json">{JSON.stringify(faqJsonLd)}</script>}
      </Helmet>
      <Header />

      <article className="pt-24 lg:pt-8 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <Link to="/blog">
              <Button variant="ghost" size="sm" className="mb-6">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Blog
              </Button>
            </Link>

            {post.image_url && (
              <div className="aspect-video rounded-lg overflow-hidden mb-8">
                <img src={post.image_url} alt={post.title} className="w-full h-full object-cover" />
              </div>
            )}

            <Badge variant="secondary" className="mb-4">{post.category}</Badge>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">{post.title}</h1>
            
            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-8 pb-8 border-b">
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {post.published_at
                  ? new Date(post.published_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
                  : new Date(post.created_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
              </span>
              <span>Dr. Lyman Montgomery</span>
            </div>

            <div className="prose prose-lg max-w-none">
              {renderContent(post.content)}
            </div>
          </div>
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
