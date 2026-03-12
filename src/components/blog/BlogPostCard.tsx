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
import thumbStoryCasting from "@/assets/thumb-story-casting.jpg";
import thumbProofFramework from "@/assets/thumb-proof-framework.jpg";
import thumbMonetizeMe from "@/assets/thumb-monetize-me.jpg";
import thumbPersonaDojo from "@/assets/thumb-persona-dojo.jpg";
import thumbFocusosTransformation from "@/assets/thumb-focusos-transformation.jpg";
import thumbStartTraining from "@/assets/thumb-start-training.jpg";
import thumbFastTraining from "@/assets/thumb-fast-training.jpg";
import thumb5sAccelerator from "@/assets/thumb-5s-accelerator.jpg";
import thumbChurchHrAudit from "@/assets/thumb-church-hr-audit.jpg";
import thumbScalingFaithCompliance from "@/assets/thumb-scaling-faith-compliance.jpg";
import thumbSacredGreeksMovement from "@/assets/thumb-sacred-greeks-movement.jpg";
import thumbSacredGreeksPodcast from "@/assets/thumb-sacred-greeks-podcast.jpg";
import thumbDualLegacies from "@/assets/thumb-dual-legacies-kingdom.jpg";
import thumbFaithFraternities from "@/assets/thumb-faith-fraternities-exodus.jpg";
import thumbDoddComplianceGrowth from "@/assets/thumb-dodd-compliance-growth.jpg";
import thumbDoddComplianceScale from "@/assets/thumb-dodd-compliance-scale.jpg";
import thumbEmploymentLawFaith from "@/assets/thumb-employment-law-faith.jpg";
import thumbHarassmentTraining from "@/assets/thumb-harassment-training.jpg";
import thumb5Persona from "@/assets/thumb-5-persona.jpg";
import thumbClarityIntensive from "@/assets/thumb-clarity-intensive.jpg";
import thumbCompliancePowerDay from "@/assets/thumb-compliance-power-day.jpg";

const CATEGORY_POOLS: Record<string, string[]> = {
  "Focus & Productivity": [thumbFocusPlanner, thumbFocusosTransformation, thumbProofFramework, thumbMonetizeMe, thumb5sAccelerator],
  "Sacred Greeks": [thumbSacredGreeks101, thumbSacredGreeksMovement, thumbSacredGreeksPodcast, thumbDualLegacies, thumbFaithFraternities],
  "Compliance": [thumbComplianceChecklist, thumbChurchHrAudit, thumbScalingFaithCompliance, thumbDoddComplianceGrowth, thumbDoddComplianceScale, thumbEmploymentLawFaith, thumbHarassmentTraining, thumbCompliancePowerDay],
  "Personal Growth": [thumbFaithPersonalDev, thumbPersonaDojo, thumbStoryCasting, thumbClarityIntensive, thumb5Persona],
  "Leadership": [thumbBusinessTransformation, thumbStartTraining, thumbFastTraining, thumbEngageMe],
  "Faith & Identity": [thumbEngageMe, thumbDualLegacies, thumbFaithFraternities, thumbFaithPersonalDev, thumbStoryCasting],
};

const ALL_FALLBACKS = [
  thumbFocusPlanner, thumbSacredGreeks101, thumbComplianceChecklist,
  thumbFaithPersonalDev, thumbBusinessTransformation, thumbEngageMe,
  thumbStoryCasting, thumbProofFramework, thumbMonetizeMe, thumbPersonaDojo,
];

const hashString = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

const getUniqueImage = (postId: string, category: string): string => {
  const pool = CATEGORY_POOLS[category] || ALL_FALLBACKS;
  return pool[hashString(postId) % pool.length];
};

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
