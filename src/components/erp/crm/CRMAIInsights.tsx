import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, AlertTriangle, UserCheck, Calendar, TrendingDown, Loader2 } from "lucide-react";
import { useAIInsight } from "@/hooks/useAIInsight";

const CRMAIInsights = () => {
  const { response, loading: aiLoading, generate } = useAIInsight();
  const [stats, setStats] = useState({ total: 0, stale: 0, overdueFollowups: 0, noActivity: 0, staleNames: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString();
    const now = new Date().toISOString();

    const [{ data: all }, { data: stale }, { data: overdue }] = await Promise.all([
      supabase.from("clients").select("id", { count: "exact", head: true }),
      supabase.from("clients").select("name, last_contact_at").or(`last_contact_at.is.null,last_contact_at.lt.${thirtyDaysAgo}`).limit(10),
      supabase.from("clients").select("name, next_followup_at").lt("next_followup_at", now).limit(10),
    ]);

    setStats({
      total: (all as any) || 0,
      stale: stale?.length || 0,
      overdueFollowups: overdue?.length || 0,
      noActivity: stale?.filter((s) => !s.last_contact_at).length || 0,
      staleNames: stale?.map((s) => s.name).join(", ") || "None",
    });
    setLoading(false);
  };

  const handleGenerate = () => {
    generate(
      "crm-insights",
      `You are a CRM advisor for a solo entrepreneur. Analyze these relationship stats and give 4-5 specific, actionable recommendations. Be direct and practical.

Stats:
- Total contacts: ${stats.total}
- Contacts with no activity in 30+ days: ${stats.stale} (${stats.staleNames})
- Overdue follow-ups: ${stats.overdueFollowups}
- Contacts with zero activity logged: ${stats.noActivity}

Recommend: who to prioritize, what outreach to do, pipeline hygiene tips, and relationship-building ideas. Format with **bold headers** and concise bullets.`,
    );
  };

  if (loading) {
    return <div className="flex justify-center py-10"><div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  const alerts = [
    stats.stale > 0 && { icon: TrendingDown, label: `${stats.stale} contacts haven't been contacted in 30+ days`, color: "text-amber-400" },
    stats.overdueFollowups > 0 && { icon: Calendar, label: `${stats.overdueFollowups} overdue follow-ups`, color: "text-red-400" },
    stats.noActivity > 0 && { icon: AlertTriangle, label: `${stats.noActivity} contacts with zero activity logged`, color: "text-orange-400" },
  ].filter(Boolean) as { icon: React.ElementType; label: string; color: string }[];

  return (
    <div className="space-y-4 mt-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" /> AI Relationship Insights
        </h3>
        <Button size="sm" variant="outline" className="gap-2 text-xs h-8" onClick={handleGenerate} disabled={aiLoading}>
          {aiLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
          {aiLoading ? "Analyzing..." : "Get AI Recommendations"}
        </Button>
      </div>

      {/* Alerts */}
      {alerts.length > 0 ? (
        <div className="space-y-2">
          {alerts.map((a, i) => (
            <Card key={i} className="bg-card/60 border-border/30">
              <CardContent className="p-3 flex items-center gap-3">
                <a.icon className={`w-4 h-4 ${a.color} shrink-0`} />
                <p className="text-xs text-foreground">{a.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="bg-emerald-500/10 border-emerald-500/30">
          <CardContent className="p-3 flex items-center gap-3">
            <UserCheck className="w-4 h-4 text-emerald-400" />
            <p className="text-xs text-emerald-400">All contacts are up to date! Great relationship management.</p>
          </CardContent>
        </Card>
      )}

      {/* AI Response */}
      {response && (
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-primary flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> AI Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xs text-foreground/90 whitespace-pre-wrap leading-relaxed">
              {response}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CRMAIInsights;
