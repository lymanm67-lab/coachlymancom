import { useCampaigns } from "../marketing/hooks";
import { Link } from "react-router-dom";
import { Rocket, Plus, ArrowRight, Clock, CheckCircle, Loader2, LayoutDashboard, Sparkles, FileText, Target, Globe, Palette, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AI_AGENTS, BRANDS } from "../marketing/constants";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

const statusConfig: Record<string, { icon: typeof Clock; color: string; label: string }> = {
  draft: { icon: Clock, color: "text-muted-foreground", label: "Draft" },
  in_progress: { icon: Loader2, color: "text-accent", label: "In Progress" },
  review: { icon: LayoutDashboard, color: "text-secondary", label: "Review" },
  completed: { icon: CheckCircle, color: "text-green-500", label: "Completed" },
};

const QUICK_ACTIONS = [
  { label: "New Campaign", to: "/admin/marketing/campaigns/new", icon: Plus },
  { label: "Content Studio", to: "/admin/marketing/content-studio", icon: FileText },
  { label: "Launch Center", to: "/admin/marketing/launch-center", icon: Target },
  { label: "Translation", to: "/admin/marketing/translation", icon: Globe },
  { label: "Design Brief", to: "/admin/marketing/assets", icon: Palette },
];

const MarketingDashboard = () => {
  const { data: campaigns, isLoading } = useCampaigns();
  const [activeBrand, setActiveBrand] = useState<string>("all");
  const [broadcasts, setBroadcasts] = useState<any[]>([]);
  const [bcLoading, setBcLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("broadcast_campaigns")
        .select("id,name,subject,status,campaign_type,brand,created_at,sent_at,scheduled_at,total_sent,total_opens,total_clicks")
        .order("created_at", { ascending: false })
        .limit(50);
      setBroadcasts(data || []);
      setBcLoading(false);
    })();
  }, []);

  const filtered = activeBrand === "all" ? campaigns : campaigns?.filter((c) => c.brand === activeBrand);
  const filteredBroadcasts = activeBrand === "all" ? broadcasts : broadcasts.filter((b) => b.brand === activeBrand);

  const bcActive = filteredBroadcasts.filter((b) => ["sending", "scheduled"].includes(b.status)).length;
  const bcCompleted = filteredBroadcasts.filter((b) => b.status === "sent").length;
  const bcDraft = filteredBroadcasts.filter((b) => b.status === "draft").length;

  const stats = {
    total: (filtered?.length || 0) + filteredBroadcasts.length,
    active: (filtered?.filter((c) => c.status === "in_progress").length || 0) + bcActive,
    completed: (filtered?.filter((c) => c.status === "completed").length || 0) + bcCompleted,
    draft: (filtered?.filter((c) => c.status === "draft").length || 0) + bcDraft,
  };

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">AI Marketing Department</h1>
          <p className="text-sm text-muted-foreground mt-1">Your complete AI-powered marketing team</p>
        </div>
        <Link to="/admin/marketing/campaigns/new">
          <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2">
            <Plus className="w-4 h-4" />
            New Campaign
          </Button>
        </Link>
      </div>

      {/* Brand switcher */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setActiveBrand("all")}
          className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all ${
            activeBrand === "all" ? "border-accent bg-accent/10 text-accent" : "border-border text-muted-foreground hover:border-accent/30"
          }`}
        >
          All Brands
        </button>
        {BRANDS.map((b) => (
          <button
            key={b}
            onClick={() => setActiveBrand(b)}
            className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all ${
              activeBrand === b ? "border-accent bg-accent/10 text-accent" : "border-border text-muted-foreground hover:border-accent/30"
            }`}
          >
            {b}
          </button>
        ))}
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

      {/* Quick Actions */}
      <div>
        <h2 className="font-heading text-lg font-bold text-foreground mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {QUICK_ACTIONS.map((a) => {
            const Icon = a.icon;
            return (
              <Link key={a.to} to={a.to} className="flex flex-col items-center gap-2 p-4 rounded-xl border border-border bg-card hover:border-accent/40 hover:shadow-sm transition-all text-center">
                <Icon className="w-5 h-5 text-accent" />
                <span className="text-xs font-medium text-foreground">{a.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* AI Team */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-heading text-lg font-bold text-foreground">AI Team</h2>
          <Link to="/admin/marketing/team" className="text-xs text-accent hover:underline font-medium">View all &rarr;</Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {AI_AGENTS.map((agent) => (
            <Link key={agent.id} to={`/admin/marketing/agent/${agent.id}`} className="rounded-xl border border-border bg-card p-3 text-center hover:border-accent/40 hover:shadow-sm transition-all">
              <span className="text-2xl">{agent.icon}</span>
              <p className="font-heading text-sm font-bold mt-1">{agent.name.split(" ").slice(1).join(" ")}</p>
              <p className="text-[10px] text-muted-foreground">{agent.title}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Email Broadcasts */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-heading text-lg font-bold text-foreground flex items-center gap-2">
            <Mail className="w-4 h-4 text-blue-500" /> Recent Email Broadcasts
          </h2>
          <Link to="/admin/broadcasts" className="text-xs text-accent hover:underline font-medium">Open dashboard &rarr;</Link>
        </div>
        {bcLoading ? (
          <div className="flex items-center gap-2 text-muted-foreground text-sm py-8 justify-center">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading...
          </div>
        ) : filteredBroadcasts.length === 0 ? (
          <div className="text-center py-10 rounded-xl border border-dashed border-border text-sm text-muted-foreground">No broadcasts {activeBrand !== "all" ? `for ${activeBrand}` : "yet"}</div>
        ) : (
          <div className="space-y-2">
            {filteredBroadcasts.slice(0, 5).map((c) => {
              const sent = c.total_sent ?? 0;
              const opens = c.total_opens ?? 0;
              const openRate = sent > 0 ? Math.round((opens / sent) * 100) : 0;
              return (
                <Link key={c.id} to={`/admin/broadcasts?campaign=${c.id}`} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:border-accent/30 transition-all group">
                  <Mail className="w-4 h-4 text-blue-500/70 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-heading text-sm font-bold truncate">{c.name}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      <span className="capitalize">{c.status}</span>{c.brand ? ` · ${c.brand}` : ""} · {c.sent_at ? `Sent ${new Date(c.sent_at).toLocaleDateString()}` : c.scheduled_at ? `Scheduled ${new Date(c.scheduled_at).toLocaleDateString()}` : new Date(c.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right text-xs hidden sm:block">
                    <div><span className="font-semibold">{sent}</span> <span className="text-muted-foreground">sent</span></div>
                    <div><span className="font-semibold">{opens}</span> <span className="text-muted-foreground">opens ({openRate}%)</span></div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-accent transition-colors" />
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Marketing Campaigns */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-heading text-lg font-bold text-foreground">Recent Marketing Campaigns</h2>
          <Link to="/admin/marketing/campaigns" className="text-xs text-accent hover:underline font-medium">View all &rarr;</Link>
        </div>
        {isLoading ? (
          <div className="flex items-center gap-2 text-muted-foreground text-sm py-8 justify-center">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading...
          </div>
        ) : !filtered?.length ? (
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
            {filtered.slice(0, 5).map((c) => {
              const cfg = statusConfig[c.status] || statusConfig.draft;
              const StatusIcon = cfg.icon;
              return (
                <Link key={c.id} to={`/admin/marketing/campaigns/${c.id}`} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:border-accent/30 transition-all group">
                  <div className="flex-1 min-w-0">
                    <p className="font-heading text-sm font-bold text-foreground truncate">{c.campaign_name}</p>
                    <p className="text-xs text-muted-foreground">{c.brand} &middot; {new Date(c.created_at).toLocaleDateString()}</p>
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
