import { Link } from "react-router-dom";
import { Target, Shield, BookOpen, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";

type Segment = "compliance-focused" | "growth-focused" | "purpose-focused";

interface SegmentConfig {
  icon: React.ElementType;
  title: string;
  message: string;
  resources: { label: string; path: string }[];
  ctaLabel: string;
  ctaPath: string;
}

const SEGMENT_CONFIG: Record<Segment, SegmentConfig> = {
  "compliance-focused": {
    icon: Shield,
    title: "Tailored for Compliance Leaders",
    message: "Based on your profile, here are your best next steps to build an audit-proof agency.",
    resources: [
      { label: "Compliance Scorecard Assessment", path: "/compliance-scorecard" },
      { label: "DODD Starter Guide", path: "/dodd-ebook" },
      { label: "Mock Audit Survival Kit", path: "/funnel/mock-audit-survival-kit" },
    ],
    ctaLabel: "Start Your Compliance Accelerator",
    ctaPath: "/compliance-accelerator",
  },
  "growth-focused": {
    icon: Target,
    title: "Tailored for Growth-Minded Leaders",
    message: "Based on your profile, here are resources to accelerate your business and income.",
    resources: [
      { label: "Leadership Assessment", path: "/leadership-assessment" },
      { label: "Clarity Roadmap Workbook", path: "/funnel/clarity-roadmap-workbook" },
      { label: "FAST Sales Accelerator", path: "/funnel/fast-sales-accelerator" },
    ],
    ctaLabel: "Book Your Strategy Call",
    ctaPath: "/strategy-call",
  },
  "purpose-focused": {
    icon: BookOpen,
    title: "Tailored for Purpose-Driven Leaders",
    message: "Based on your profile, here are resources to align your ministry and leadership.",
    resources: [
      { label: "Sacred Greeks Assessment", path: "/sacred-greeks-assessment" },
      { label: "P.R.O.O.F. Pastoral Guide", path: "/ebook/proof-pastoral-guide" },
      { label: "Shattered Masks Assessment", path: "/shattered-masks-assessment" },
    ],
    ctaLabel: "Explore Faith Resources",
    ctaPath: "/resources",
  },
};

const PersonalizedRecommendations = () => {
  const segment = sessionStorage.getItem("audience_segment") as Segment | null;

  if (!segment || !SEGMENT_CONFIG[segment]) return null;

  const config = SEGMENT_CONFIG[segment];
  const Icon = config.icon;

  return (
    <motion.div variants={fadeUp}>
      <Card className="border-accent/20 bg-gradient-to-br from-card to-accent/[0.03]">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
              <Icon className="w-4 h-4 text-accent" />
            </div>
            <h3 className="font-heading font-bold text-base">{config.title}</h3>
          </div>
          <p className="text-sm text-muted-foreground font-body mb-4">{config.message}</p>

          <div className="space-y-2 mb-5">
            {config.resources.map((r) => (
              <Link
                key={r.path}
                to={r.path}
                className="flex items-center justify-between p-2.5 rounded-lg border border-border hover:border-accent/30 hover:bg-accent/[0.02] transition-all group"
              >
                <span className="text-sm font-body font-medium">{r.label}</span>
                <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-accent transition-colors" />
              </Link>
            ))}
          </div>

          <Link to={config.ctaPath}>
            <Button size="sm" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-1">
              {config.ctaLabel}
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default PersonalizedRecommendations;
