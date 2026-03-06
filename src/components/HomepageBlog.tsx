import { useEffect, useState } from "react";
import { ArrowRight, Newspaper } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, lineGrow, textReveal } from "@/lib/motion";

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  category: string;
  image_url: string | null;
  published_at: string | null;
}

const HomepageBlog = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);

  useEffect(() => {
    supabase
      .from("blog_posts")
      .select("id, title, slug, excerpt, category, image_url, published_at")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .limit(3)
      .then(({ data }) => {
        if (data) setPosts(data);
      });
  }, []);

  if (posts.length === 0) return null;

  return (
    <section className="py-20 bg-muted/30 relative overflow-hidden" aria-label="Recent blog articles">
      <div className="container mx-auto px-4">
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-6xl mx-auto"
        >
          <div className="grid lg:grid-cols-2 gap-8 items-end mb-14">
            <div>
              <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full" />
              <motion.h2 variants={textReveal} className="font-heading text-3xl md:text-4xl font-bold leading-tight">
                <Newspaper className="inline w-8 h-8 text-accent mr-2 -mt-1" />
                Latest Insights
              </motion.h2>
            </div>
            <motion.p variants={fadeUp} className="text-lg text-muted-foreground font-body leading-relaxed lg:pb-1">
              Articles on leadership, faith, compliance, and personal transformation.
            </motion.p>
          </div>

          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-6 mb-10"
          >
            {posts.map((post) => (
              <motion.div key={post.id} variants={fadeUp}>
                <Link to={`/blog/${post.slug}`}>
                  <Card className="h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden group">
                    {post.image_url && (
                      <div className="aspect-video overflow-hidden">
                        <img
                          src={post.image_url}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                          width={400}
                          height={225}
                        />
                      </div>
                    )}
                    <CardContent className="p-5">
                      <Badge variant="secondary" className="mb-3 text-xs">{post.category}</Badge>
                      <h3 className="font-heading text-lg font-bold mb-2 line-clamp-2 group-hover:text-accent transition-colors">
                        {post.title}
                      </h3>
                      {post.excerpt && (
                        <p className="text-sm text-muted-foreground font-body line-clamp-2">{post.excerpt}</p>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </motion.div>

          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center">
            <Link to="/blog">
              <Button variant="outline" size="lg" className="group font-semibold">
                Read All Articles
                <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HomepageBlog;
