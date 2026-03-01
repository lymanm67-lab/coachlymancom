import { useState, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import BlogPostCard from "@/components/blog/BlogPostCard";
import BlogCategoryFilter from "@/components/blog/BlogCategoryFilter";
import { motion } from "framer-motion";
import heroBackground from "@/assets/hero-background.jpg";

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
        <title>Blog | Leadership, Coaching, and Compliance Insights | Dr. Lyman Montgomery</title>
        <meta name="description" content="Insights on leadership coaching, DODD compliance, faith integration, and personal growth from Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://coachlyman.com/blog" />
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
      
      {/* Hero — bold dark */}
      <section className="relative py-28 md:py-32 overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroBackground} alt="" className="w-full h-full object-cover" fetchPriority="high" />
          <div className="absolute inset-0 bg-foreground/90" />
        </div>
        <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-primary/10 rounded-full blur-3xl -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-full h-24 bg-background clip-diagonal-top" />

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="max-w-3xl"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-energy mb-4">
              Blog & Insights
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold mb-6 text-background leading-tight">
              Insights & <span className="text-gradient">Resources</span>
            </h1>
            <p className="text-lg md:text-xl text-background/60 leading-relaxed">
              Practical wisdom on focus, faith, compliance, and leadership from Dr. Lyman Montgomery
            </p>
          </motion.div>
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
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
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

      {/* Newsletter CTA — dark section */}
      <section className="py-20 bg-dark-section relative overflow-hidden noise-overlay">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl mx-auto text-center">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-energy mb-4">
              Stay Connected
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-dark-section-foreground">
              Never Miss an <span className="text-gradient">Insight</span>
            </h2>
            <p className="text-dark-section-foreground/50 mb-8 leading-relaxed">
              Get weekly insights on focus, faith, and leadership delivered straight to your inbox.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input 
                type="email" 
                placeholder="Enter your email"
                className="flex-1 px-5 py-3 rounded-xl border-2 border-dark-section-foreground/10 bg-dark-section-foreground/5 text-dark-section-foreground placeholder:text-dark-section-foreground/30 focus:border-primary/40 focus:outline-none transition-colors"
              />
              <Button className="bg-gradient-to-r from-primary to-secondary text-primary-foreground font-bold px-8 py-3 shadow-[var(--shadow-glow)] hover:shadow-[var(--shadow-glow)]">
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
