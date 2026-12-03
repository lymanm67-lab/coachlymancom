import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, ExternalLink, CheckCircle, Calendar, FileText, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useMemo } from "react";
import { format } from "date-fns";

const ExampleArticles = () => {
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["example-articles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("id, title, slug, excerpt, category, published_at, image_url, target_keyword, word_count, seo_description")
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(12);
      if (error) throw error;
      return data;
    },
  });

  const categories = useMemo(() => {
    const cats = [...new Set(posts.map(p => p.category))].sort();
    return ["All", ...cats];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    if (activeCategory === "All") return posts;
    return posts.filter(p => p.category === activeCategory);
  }, [posts, activeCategory]);

  const stats = {
    totalArticles: posts.length,
    avgWordCount: posts.length > 0
      ? Math.round(posts.reduce((sum, p) => sum + (p.word_count || 1800), 0) / posts.length)
      : 0,
    categories: categories.length - 1,
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Example SEO Articles | CoachLyman.com</title>
        <meta name="description" content="See real AI-generated SEO articles published on CoachLyman.com. Expert leadership, compliance, and faith-based content created daily." />
        <link rel="canonical" href="https://www.coachlyman.com/example-articles" />
      </Helmet>
      <Header />

      {/* Hero Section */}
      <section className="pt-28 pb-16 bg-gradient-to-br from-primary/10 via-background to-accent/5">
        <div className="container mx-auto px-4 text-center max-w-4xl">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            SEO Articles Published{" "}
            <span className="text-accent">Daily</span> on Autopilot
          </h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Every article is AI-generated, SEO-optimized, and auto-published to build authority and drive organic traffic from Google, ChatGPT, and Perplexity.
          </p>

          {/* Stats Row */}
          <div className="flex flex-wrap justify-center gap-8 mb-10">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-500" />
              <span className="font-semibold">{stats.totalArticles}+ Articles Published</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-500" />
              <span className="font-semibold">{stats.avgWordCount} Avg Word Count</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-500" />
              <span className="font-semibold">{stats.categories} Content Categories</span>
            </div>
          </div>

          <Link to="/blog">
            <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
              <TrendingUp className="w-5 h-5 mr-2" />
              View Full Blog →
            </Button>
          </Link>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            {/* Category Filters */}
            <div className="flex flex-wrap gap-2 mb-8">
              {categories.map((cat) => (
                <Button
                  key={cat}
                  size="sm"
                  variant={activeCategory === cat ? "default" : "outline"}
                  onClick={() => setActiveCategory(cat)}
                  className={activeCategory === cat ? "bg-accent text-accent-foreground hover:bg-accent/90" : ""}
                >
                  {cat}
                </Button>
              ))}
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground">
                No articles found in this category.
              </div>
            ) : (
              <div className="space-y-6">
                {filteredPosts.map((post) => (
                  <Card key={post.id} className="overflow-hidden hover:shadow-lg transition-shadow border-2">
                    <CardContent className="p-0">
                      <div className="flex flex-col md:flex-row">
                        {post.image_url && (
                          <div className="md:w-64 h-48 md:h-auto flex-shrink-0">
                            <img
                              src={post.image_url}
                              alt={post.title}
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          </div>
                        )}
                        <div className="flex-1 p-6">
                          <div className="flex flex-wrap items-center gap-2 mb-3">
                            <Badge variant="secondary">{post.category}</Badge>
                            {post.target_keyword && (
                              <Badge variant="outline" className="text-xs">
                                🎯 {post.target_keyword}
                              </Badge>
                            )}
                          </div>
                          <Link to={`/blog/${post.slug}`}>
                            <h2 className="text-xl font-bold mb-2 hover:text-accent transition-colors">
                              {post.title}
                            </h2>
                          </Link>
                          <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                            {post.excerpt || post.seo_description}
                          </p>
                          <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                            {post.word_count && (
                              <span className="flex items-center gap-1">
                                <FileText className="w-3 h-3" />
                                {post.word_count.toLocaleString()} words
                              </span>
                            )}
                            {post.published_at && (
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {format(new Date(post.published_at), "MMM d, yyyy")}
                              </span>
                            )}
                            <Link
                              to={`/blog/${post.slug}`}
                              className="flex items-center gap-1 text-accent hover:underline ml-auto"
                            >
                              Read Article <ExternalLink className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <h2 className="text-3xl font-bold mb-4">Ready to Grow Your Authority?</h2>
          <p className="text-muted-foreground mb-8">
            Dr. Lyman's AI-powered content engine publishes expert articles daily — building SEO authority, backlinks, and trust on autopilot.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/free-guide">
              <Button size="lg" className="bg-accent hover:bg-accent/90">
                Get Your Free Guide
              </Button>
            </Link>
            <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="outline">
                Schedule a Clarity Call
              </Button>
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ExampleArticles;
