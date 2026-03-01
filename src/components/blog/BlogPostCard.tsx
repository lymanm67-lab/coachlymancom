import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

interface BlogPostCardProps {
  post: {
    id: string;
    slug: string;
    title: string;
    excerpt: string | null;
    category: string;
    content: string;
    image_url: string | null;
    published_at: string | null;
  };
}

const estimateReadTime = (content: string) => {
  const words = content.split(/\s+/).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
};

const BlogPostCard = ({ post }: BlogPostCardProps) => {
  return (
    <Link to={`/blog/${post.slug}`}>
      <motion.div
        whileHover={{ y: -6 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="h-full"
      >
        <Card className="group overflow-hidden border-2 border-border hover:border-primary/40 transition-all duration-300 h-full hover:shadow-[var(--shadow-elegant)]">
          {post.image_url && (
            <div className="aspect-video overflow-hidden">
              <motion.img
                src={post.image_url}
                alt={post.title}
                className="w-full h-full object-cover"
                loading="lazy"
                whileHover={{ scale: 1.07 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              />
            </div>
          )}
          <CardHeader>
            <Badge className="w-fit mb-2 bg-primary/10 text-primary border-primary/20 font-semibold">
              {post.category}
            </Badge>
            <CardTitle className="text-xl group-hover:text-primary transition-colors duration-200 line-clamp-2">
              {post.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <CardDescription className="line-clamp-3 leading-relaxed">
              {post.excerpt}
            </CardDescription>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {post.published_at
                  ? new Date(post.published_at).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })
                  : ""}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {estimateReadTime(post.content)}
              </span>
            </div>
            <Button variant="link" className="px-0 text-secondary hover:text-secondary/80 font-semibold group/btn">
              Read More <ArrowRight className="w-4 h-4 ml-1 transition-transform duration-200 group-hover/btn:translate-x-1" />
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </Link>
  );
};

export default BlogPostCard;
