import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, ArrowRight, AlertTriangle, TrendingUp, UserCheck, FileWarning, Lightbulb } from "lucide-react";
import { useAIInsight } from "@/hooks/useAIInsight";

interface Props {
  stats: {
    totalClients: number;
    activeProposals: number;
    pendingAgreements: number;
    recentLeads: number;
    activeWorkflows: number;
    overdueInvoices: number;
  };
}

interface InsightCard {
  id: string;
  icon: React.ElementType;
  title: string;
  body: string;
  priority: "high" | "medium" | "low";
  action?: string;
}

const priorityColor = {
  high: "bg-red-500/15 text-red-400 border-red-500/30",
  medium: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  low: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
};

const AIInsightCards = ({ stats }: Props) => {
  const { response, loading, generate } = useAIInsight();
  const [insights, setInsights] = useState<InsightCard[]>([]);
  const [generated, setGenerated] = useState(false);

  // Generate static rule-based insights immediately
  useEffect(() => {
    const cards: InsightCard[] = [];

    if (stats.activeProposals > 0) {
      cards.push({
        id: "proposals",
        icon: FileWarning,
        title: `${stats.activeProposals} proposals awaiting response`,
        body: "Follow up with clients to close pending proposals. Older proposals lose momentum quickly.",
        priority: stats.activeProposals > 3 ? "high" : "medium",
        action: "View Proposals",
      });
    }

    if (stats.pendingAgreements > 0) {
      cards.push({
        id: "agreements",
        icon: UserCheck,
        title: `${stats.pendingAgreements} agreements need signatures`,
        body: "Send reminders to clients with outstanding agreements to keep onboarding on track.",
        priority: "medium",
        action: "View Agreements",
      });
    }

    if (stats.recentLeads > 0) {
      cards.push({
        id: "leads",
        icon: TrendingUp,
        title: `${stats.recentLeads} new leads this month`,
        body: "Review new leads and prioritize follow-up. Hot leads should get a personal touchpoint within 24 hours.",
        priority: "low",
        action: "View Leads",
      });
    }

    if (stats.activeWorkflows === 0) {
      cards.push({
        id: "automation",
        icon: Lightbulb,
        title: "No active automations",
        body: "Set up automated workflows for follow-ups, reminders, and content scheduling to save time.",
        priority: "medium",
      });
    }

    if (cards.length === 0) {
      cards.push({
        id: "allclear",
        icon: Sparkles,
        title: "All clear!",
        body: "No urgent items. Focus on strategy, content creation, or client relationship building today.",
        priority: "low",
      });
    }

    setInsights(cards);
  }, [stats]);

  const handleGenerateAI = () => {
    setGenerated(true);
    generate(
      "ceo-insights",
      `You are a business operations AI assistant for a solo entrepreneur. Based on these stats, give 3 actionable recommendations for today. Be specific and concise (2-3 sentences each).

Stats:
- Total clients: ${stats.totalClients}
- Active proposals: ${stats.activeProposals}
- Pending agreements: ${stats.pendingAgreements}
- New leads this month: ${stats.recentLeads}
- Active automations: ${stats.activeWorkflows}
- Overdue invoices: ${stats.overdueInvoices}

Format each as: **Title** followed by the recommendation.`,
    );
  };

  return (
    <Card className="bg-card/80 border-border/40">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            AI Next Best Actions
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            className="text-xs gap-1.5"
            onClick={handleGenerateAI}
            disabled={loading}
          >
            <Sparkles className="w-3 h-3" />
            {loading ? "Thinking..." : "Get AI Advice"}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Rule-based insight cards */}
        {insights.map((card) => (
          <div
            key={card.id}
            className={`rounded-lg border p-3 ${priorityColor[card.priority]}`}
          >
            <div className="flex items-start gap-3">
              <card.icon className="w-4 h-4 mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold">{card.title}</p>
                <p className="text-[11px] opacity-80 mt-0.5">{card.body}</p>
              </div>
              {card.action && (
                <Button variant="ghost" size="sm" className="text-[10px] h-6 px-2 shrink-0">
                  {card.action} <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              )}
            </div>
          </div>
        ))}

        {/* AI-generated insights */}
        {generated && response && (
          <div className="mt-3 rounded-lg border border-primary/20 bg-primary/5 p-4">
            <p className="text-xs font-semibold text-primary mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> AI Recommendations
            </p>
            <div className="text-xs text-foreground/90 whitespace-pre-wrap leading-relaxed">
              {response}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AIInsightCards;
