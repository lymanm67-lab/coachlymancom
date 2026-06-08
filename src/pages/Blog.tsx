import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Breadcrumbs from "@/components/Breadcrumbs";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Loader2, ArrowRight, Mail } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import BlogPostCard from "@/components/blog/BlogPostCard";
import BlogCategoryFilter from "@/components/blog/BlogCategoryFilter";
import speakingWorkshop from "@/assets/speaking-workshop.jpg";
import { NEWSLETTERS, PILLAR_META, formatNewsletterDate } from "@/data/newsletters";

const Blog = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["blog-posts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("status", "published")
        .order("published_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const filteredPosts = useMemo(() => {
    let result = posts;
    if (selectedCategory !== "All") {
      result = result.filter((p: any) => p.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p: any) =>
          p.title.toLowerCase().includes(q) ||
          (p.excerpt || "").toLowerCase().includes(q) ||
          (p.category || "").toLowerCase().includes(q)
      );
    }
    return result;
  }, [posts, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Blog | Leadership & Compliance Insights | Coach Lyman</title>
        <meta name="description" content="Insights on leadership coaching, DODD compliance, faith integration, and personal growth from Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://www.coachlyman.com/blog" />
        <meta property="og:title" content="Blog | Dr. Lyman Montgomery" />
        <meta property="og:description" content="Leadership, coaching, compliance, and faith integration insights from the Focused Driven Leadership Ecosystem." />
        <meta property="og:url" content="https://coachlyman.com/blog" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Blog | Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="Insights on leadership, coaching, compliance, and faith driven growth." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "Blog" }]} />
      
      {/* Hero Section with background image */}
      <section className="relative pt-24 lg:pt-8 pb-16 overflow-hidden">
        <div className="absolute inset-0">
          <img src={speakingWorkshop} alt="" className="w-full h-full object-cover" fetchPriority="high" aria-hidden="true" width={1920} height={1080} />
          <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/80 to-background" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--accent)/0.08),transparent_60%)]" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Insights & Resources
            </h1>
            <p className="text-xl text-muted-foreground font-body">
              Practical wisdom on focus, faith, compliance, and leadership from Dr. Lyman Montgomery
            </p>
          </div>
        </div>
      </section>

      {/* Monthly Newsletter section */}
      <section className="py-12 bg-dark-section/60 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border bg-background/40 text-xs font-body text-muted-foreground mb-3">
                  <Mail className="w-3.5 h-3.5" /> Monthly Newsletter
                </div>
                <h2 className="font-heading text-2xl md:text-3xl font-bold">
                  Faith. Compliance. Coaching.
                </h2>
                <p className="text-sm text-muted-foreground font-body mt-1">
                  One short issue per pillar, every month.
                </p>
              </div>
              <Link
                to="/newsletter"
                className="text-sm font-body text-accent inline-flex items-center gap-1 hover:underline"
              >
                View full archive <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {NEWSLETTERS.slice(0, 6).map((n) => {
                const meta = PILLAR_META[n.pillar];
                return (
                  <Link
                    key={n.slug}
                    to={`/newsletter/${n.slug}`}
                    className={`rounded-xl border border-border bg-card/60 hover:bg-card transition p-5 ring-1 ${meta.ring}`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-body border ${meta.chip}`}>
                        {meta.label}
                      </span>
                      <span className="text-xs text-muted-foreground font-body">
                        {formatNewsletterDate(n.publishedAt)}
                      </span>
                    </div>
                    <h3 className="font-heading font-semibold leading-snug">{n.title}</h3>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <BlogCategoryFilter
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Blog Posts Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <p className="text-lg">No posts yet in this category. Check back soon!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
              {filteredPosts.map((post: any) => (
                <BlogPostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="py-16 bg-gradient-to-br from-secondary/8 via-accent/5 to-primary/8 section-glow">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-heading text-3xl font-bold mb-4">Stay Connected</h2>
            <p className="text-muted-foreground mb-6 font-body">
              Get weekly insights on focus, faith, and leadership delivered straight to your inbox.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input 
                type="email" 
                placeholder="Enter your email"
                className="flex-1 px-4 py-2 rounded-lg border border-border bg-background font-body"
              />
              <Button className="btn-premium font-body">
                Subscribe
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Blog;
