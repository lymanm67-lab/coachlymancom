import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import thumbFocusPlanner from "@/assets/thumb-focus-planner.jpg";
import thumbSacredGreeks101 from "@/assets/thumb-sacred-greeks-101.jpg";
import thumbComplianceChecklist from "@/assets/thumb-compliance-checklist-churches.jpg";
import thumbFaithPersonalDev from "@/assets/thumb-faith-personal-dev.jpg";
import thumbBusinessTransformation from "@/assets/thumb-business-transformation.jpg";
import thumbEngageMe from "@/assets/thumb-engage-me.jpg";

const CATEGORY_FALLBACKS: Record<string, string> = {
  "Focus & Productivity": thumbFocusPlanner,
  "Sacred Greeks": thumbSacredGreeks101,
  "Compliance": thumbComplianceChecklist,
  "Personal Growth": thumbFaithPersonalDev,
  "Leadership": thumbBusinessTransformation,
  "Faith & Identity": thumbEngageMe,
};

const DEFAULT_FALLBACK = thumbBusinessTransformation;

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
  const imageUrl = post.image_url || CATEGORY_FALLBACKS[post.category] || DEFAULT_FALLBACK;

  return (
    <Link to={`/blog/${post.slug}`}>
      <motion.div
        whileHover={{ y: -6, boxShadow: "0 25px 50px -12px rgba(0,0,0,0.15)" }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="h-full"
      >
        <Card className="group overflow-hidden border-2 hover:border-accent/30 transition-colors duration-300 h-full">
          <div className="aspect-video overflow-hidden">
            <motion.img
              src={imageUrl}
              alt={post.title}
              className="w-full h-full object-cover"
              loading="lazy"
              decoding="async"
              width={800}
              height={450}
              whileHover={{ scale: 1.07 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
          </div>
          <CardHeader>
            <Badge variant="secondary" className="w-fit mb-2">
              {post.category}
            </Badge>
            <CardTitle className="text-xl group-hover:text-accent transition-colors duration-200 line-clamp-2">
              {post.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <CardDescription className="line-clamp-3">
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
            <Button variant="link" className="px-0 text-accent hover:text-accent/80 group/btn">
              Read More <ArrowRight className="w-4 h-4 ml-1 transition-transform duration-200 group-hover/btn:translate-x-1" />
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </Link>
  );
};

export default BlogPostCard;
