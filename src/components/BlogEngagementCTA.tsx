import { Card, CardContent } from "@/components/ui/card";
import { MessageSquare, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const PILLAR_ENGAGEMENT: Record<string, { question: string; funnelPath: string; funnelLabel: string }> = {
  coaching: {
    question: "What's the biggest challenge you're facing in your coaching business right now? Drop your question in the comments below and I'll address it in an upcoming article.",
    funnelPath: "/funnel/clarity-roadmap-workbook",
    funnelLabel: "Get Your Clarity Roadmap",
  },
  compliance: {
    question: "What compliance or audit question keeps you up at night? Leave a comment and I'll tackle it with a step-by-step solution.",
    funnelPath: "/funnel/focused-driven-agency",
    funnelLabel: "Get the Agency Blueprint",
  },
  faith: {
    question: "How are you leading your chapter or community differently this year? Share your story or ask a question below and I'll respond personally.",
    funnelPath: "/funnel/sacred-not-sinful",
    funnelLabel: "Start with Sacred Not Sinful\u2122",
  },
  leadership: {
    question: "What's the one goal you're focused on this quarter? Drop it in the comments and let's hold each other accountable.",
    funnelPath: "/funnel/clarity-roadmap-workbook",
    funnelLabel: "Map Your Next 90 Days",
  },
  finance: {
    question: "What's your biggest money question as a business owner? Leave it below and I'll answer it in my next post.",
    funnelPath: "/prism-budget",
    funnelLabel: "Try Prism Budget Free",
  },
};

function getPillarKey(category: string): string {
  const lower = category.toLowerCase();
  if (["dodd", "compliance", "agency", "operations"].includes(lower)) return "compliance";
  if (["faith", "greek life", "spirituality", "identity", "sacred greeks"].includes(lower)) return "faith";
  if (["finance", "money", "budgeting"].includes(lower)) return "finance";
  if (["leadership", "productivity", "focus"].includes(lower)) return "leadership";
  return "coaching";
}

export function BlogEngagementCTA({ category }: { category: string }) {
  const pillar = getPillarKey(category);
  const config = PILLAR_ENGAGEMENT[pillar] || PILLAR_ENGAGEMENT.coaching;

  return (
    <Card className="border-2 border-accent/20 bg-gradient-to-br from-accent/5 to-transparent">
      <CardContent className="p-6 md:p-8 space-y-5">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-full bg-accent/10 shrink-0">
            <MessageSquare className="w-6 h-6 text-accent" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-foreground mb-1">
              I Want to Hear From You
            </h3>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {config.question}
            </p>
          </div>
        </div>

        <div className="border-t border-border/50 pt-4">
          <p className="text-sm font-semibold text-foreground mb-3">
            Ready to take the next step?
          </p>
          <Link to={config.funnelPath}>
            <Button className="bg-accent text-accent-foreground hover:bg-accent/90 gap-2">
              {config.funnelLabel} <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
