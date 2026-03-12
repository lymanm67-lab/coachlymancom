import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

// Existing thumb assets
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
import thumbBiblicalOrigins from "@/assets/thumb-biblical-origins-bglo.jpg";
import thumbSacredNotSinful from "@/assets/thumb-sacred-not-sinful-bglo.jpg";
import thumbFaithDivineIdentity from "@/assets/thumb-faith-divine-identity-bglo.jpg";
import thumbSacredGreeksSkool from "@/assets/thumb-sacred-greeks-skool.jpg";
import trainingBusinessGrowth from "@/assets/training-business-growth.jpg";
import trainingComplianceHr from "@/assets/training-compliance-hr.jpg";
import trainingFaithCulture from "@/assets/training-faith-culture.jpg";
import trainingToolsResources from "@/assets/training-tools-resources.jpg";
import blogThumbBiblical from "@/assets/blog-thumb-biblical-principles.jpg";

// Generated blog images
import blogLeadershipKeynote from "@/assets/blog/leadership-keynote.jpg";
import blogLeadershipStrategy from "@/assets/blog/leadership-strategy.jpg";
import blogLeadershipMentoring from "@/assets/blog/leadership-mentoring.jpg";
import blogLeadershipBoardroom from "@/assets/blog/leadership-boardroom.jpg";
import blogLeadershipAward from "@/assets/blog/leadership-award.jpg";
import blogLeadershipPodium from "@/assets/blog/leadership-podium.jpg";
import blogGrowthJournaling from "@/assets/blog/growth-journaling.jpg";
import blogGrowthSummit from "@/assets/blog/growth-summit.jpg";
import blogGrowthReading from "@/assets/blog/growth-reading.jpg";
import blogGrowthVisionBoard from "@/assets/blog/growth-vision-board.jpg";
import blogGrowthCompass from "@/assets/blog/growth-compass.jpg";
import blogFocusWorkspace from "@/assets/blog/focus-workspace.jpg";
import blogFocusTime from "@/assets/blog/focus-time.jpg";
import blogFocusDeepWork from "@/assets/blog/focus-deep-work.jpg";
import blogFocusGoals from "@/assets/blog/focus-goals.jpg";
import blogFocusMinimal from "@/assets/blog/focus-minimal.jpg";
import blogFaithStainedGlass from "@/assets/blog/faith-stained-glass.jpg";
import blogFaithBibleCoffee from "@/assets/blog/faith-bible-coffee.jpg";
import blogFaithPrayerCircle from "@/assets/blog/faith-prayer-circle.jpg";
import blogFaithCrossSunset from "@/assets/blog/faith-cross-sunset.jpg";
import blogComplianceLegal from "@/assets/blog/compliance-legal.jpg";
import blogComplianceAudit from "@/assets/blog/compliance-audit.jpg";
import blogComplianceShield from "@/assets/blog/compliance-shield.jpg";
import blogComplianceTraining from "@/assets/blog/compliance-training.jpg";
import blogGreeksHeritage from "@/assets/blog/greeks-heritage.jpg";
import blogGreeksCeremony from "@/assets/blog/greeks-ceremony.jpg";
import blogGreeksStepshow from "@/assets/blog/greeks-stepshow.jpg";
import blogGreeksService from "@/assets/blog/greeks-service.jpg";

const CATEGORY_POOLS: Record<string, string[]> = {
  "Focus & Productivity": [
    thumbFocusPlanner, thumbFocusosTransformation, thumbProofFramework, thumbMonetizeMe,
    thumb5sAccelerator, thumbClarityIntensive, trainingToolsResources,
    blogFocusWorkspace, blogFocusTime, blogFocusDeepWork, blogFocusGoals, blogFocusMinimal,
    thumbStartTraining, thumbFastTraining, thumb5Persona,
  ],
  "Sacred Greeks": [
    thumbSacredGreeks101, thumbSacredGreeksMovement, thumbSacredGreeksPodcast,
    thumbDualLegacies, thumbFaithFraternities, thumbBiblicalOrigins,
    thumbSacredNotSinful, thumbFaithDivineIdentity, thumbSacredGreeksSkool,
    blogGreeksHeritage, blogGreeksCeremony, blogGreeksStepshow, blogGreeksService,
    blogThumbBiblical, trainingFaithCulture,
  ],
  "Compliance": [
    thumbComplianceChecklist, thumbChurchHrAudit, thumbScalingFaithCompliance,
    thumbDoddComplianceGrowth, thumbDoddComplianceScale, thumbEmploymentLawFaith,
    thumbHarassmentTraining, thumbCompliancePowerDay, trainingComplianceHr,
    blogComplianceLegal, blogComplianceAudit, blogComplianceShield, blogComplianceTraining,
    blogLeadershipBoardroom, blogLeadershipStrategy,
  ],
  "Personal Growth": [
    thumbFaithPersonalDev, thumbPersonaDojo, thumbStoryCasting,
    thumbClarityIntensive, thumb5Persona, thumbEngageMe,
    blogGrowthJournaling, blogGrowthSummit, blogGrowthReading,
    blogGrowthVisionBoard, blogGrowthCompass, blogFaithBibleCoffee,
    trainingBusinessGrowth, blogFocusMinimal, blogLeadershipMentoring,
  ],
  "Leadership": [
    thumbBusinessTransformation, thumbStartTraining, thumbFastTraining, thumbEngageMe,
    trainingBusinessGrowth, thumbProofFramework, thumbMonetizeMe,
    blogLeadershipKeynote, blogLeadershipStrategy, blogLeadershipMentoring,
    blogLeadershipBoardroom, blogLeadershipAward, blogLeadershipPodium,
    blogFocusGoals, blogGrowthSummit,
  ],
  "Faith & Identity": [
    thumbFaithPersonalDev, thumbStoryCasting, thumbDualLegacies,
    thumbFaithFraternities, thumbBiblicalOrigins, thumbSacredNotSinful,
    trainingFaithCulture, blogThumbBiblical,
    blogFaithStainedGlass, blogFaithBibleCoffee, blogFaithPrayerCircle,
    blogFaithCrossSunset, blogGrowthJournaling, blogGreeksCeremony, blogGrowthCompass,
  ],
};

const ALL_FALLBACKS = [
  thumbFocusPlanner, thumbSacredGreeks101, thumbComplianceChecklist,
  thumbFaithPersonalDev, thumbBusinessTransformation, thumbEngageMe,
  thumbStoryCasting, thumbProofFramework, thumbMonetizeMe, thumbPersonaDojo,
  blogLeadershipKeynote, blogGrowthSummit, blogFocusWorkspace,
  blogFaithStainedGlass, blogComplianceLegal, blogGreeksHeritage,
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
  const imageUrl = post.image_url || getUniqueImage(post.id, post.category);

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
