import { useCampaigns } from "../marketing/hooks";
import { Link } from "react-router-dom";
import { Rocket, Plus, ArrowRight, Clock, CheckCircle, Loader2, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AI_AGENTS } from "../marketing/constants";

const statusConfig: Record<string, { icon: typeof Clock; color: string; label: string }> = {
  draft: { icon: Clock, color: "text-muted-foreground", label: "Draft" },
  in_progress: { icon: Loader2, color: "text-accent", label: "In Progress" },
  review: { icon: LayoutDashboard, color: "text-secondary", label: "Review" },
  completed: { icon: CheckCircle, color: "text-green-500", label: "Completed" },
};

const MarketingDashboard = () => {
  const { data: campaigns, isLoading } = useCampaigns();

  const stats = {
    total: campaigns?.length || 0,
    active: campaigns?.filter((c) => c.status === "in_progress").length || 0,
    completed: campaigns?.filter((c) => c.status === "completed").length || 0,
    draft: campaigns?.filter((c) => c.status === "draft").length || 0,
  };

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Marketing Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">AI-powered campaign automation at a glance</p>
        </div>
        <Link to="/admin/marketing/campaigns/new">
          <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2">
            <Plus className="w-4 h-4" />
            New Campaign
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Campaigns", value: stats.total, color: "text-foreground" },
          { label: "Active", value: stats.active, color: "text-accent" },
          { label: "Completed", value: stats.completed, color: "text-green-500" },
          { label: "Drafts", value: stats.draft, color: "text-muted-foreground" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground font-medium">{s.label}</p>
            <p className={`font-heading text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* AI Team */}
      <div>
        <h2 className="font-heading text-lg font-bold text-foreground mb-3">AI Team</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {AI_AGENTS.map((agent) => (
            <div key={agent.id} className="rounded-xl border border-border bg-card p-3 text-center">
              <span className="text-2xl">{agent.icon}</span>
              <p className="font-heading text-sm font-bold mt-1">{agent.name.split(" ").slice(1).join(" ")}</p>
              <p className="text-[10px] text-muted-foreground">{agent.title}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent campaigns */}
      <div>
        <h2 className="font-heading text-lg font-bold text-foreground mb-3">Recent Campaigns</h2>
        {isLoading ? (
          <div className="flex items-center gap-2 text-muted-foreground text-sm py-8 justify-center">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading...
          </div>
        ) : !campaigns?.length ? (
          <div className="text-center py-12 rounded-xl border border-dashed border-border">
            <Rocket className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">No campaigns yet</p>
            <Link to="/admin/marketing/campaigns/new">
              <Button variant="outline" size="sm" className="mt-3 gap-1">
                <Plus className="w-3.5 h-3.5" /> Create your first campaign
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {campaigns.slice(0, 5).map((c) => {
              const cfg = statusConfig[c.status] || statusConfig.draft;
              const StatusIcon = cfg.icon;
              return (
                <Link key={c.id} to={`/admin/marketing/campaigns/${c.id}`} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:border-accent/30 transition-all group">
                  <div className="flex-1 min-w-0">
                    <p className="font-heading text-sm font-bold text-foreground truncate">{c.campaign_name}</p>
                    <p className="text-xs text-muted-foreground">{c.brand} · {new Date(c.created_at).toLocaleDateString()}</p>
                  </div>
                  <span className={`flex items-center gap-1.5 text-xs font-medium ${cfg.color}`}>
                    <StatusIcon className="w-3.5 h-3.5" />
                    {cfg.label}
                  </span>
                  <ArrowRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-accent transition-colors" />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MarketingDashboard;
