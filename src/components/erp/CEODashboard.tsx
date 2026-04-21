import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  DollarSign, Users, FileText, AlertTriangle, TrendingUp,
  Clock, Zap, ArrowUpRight, ArrowDownRight, CheckCircle2,
  CalendarDays, Target, Sparkles, X, Eye, EyeOff, Copy, Check,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import AIInsightCards from "./AIInsightCards";

/* ── helpers ── */
const fmt = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

/* ── Role → utm_content mapping (single source of truth) ── */
const ROLE_UTM_CONTENT: Record<string, string> = {
  ceo: "5s_growth_accelerator_ceo",
  admin: "5s_growth_accelerator_admin",
  moderator: "5s_growth_accelerator_moderator",
  user: "5s_growth_accelerator_user",
};
const DEFAULT_UTM_CONTENT = "5s_growth_accelerator_ceo";
const getUtmContentForRole = (role: string | null): string =>
  (role && ROLE_UTM_CONTENT[role.toLowerCase()]) || DEFAULT_UTM_CONTENT;

const CEODashboard = () => {
  const navigate = useNavigate();
  const [funnelLoading, setFunnelLoading] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [showUrlPreview, setShowUrlPreview] = useState(false);
  const [urlCopied, setUrlCopied] = useState(false);
  const [ctaDismissed, setCtaDismissed] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("ceo_cta_dismissed") === "1";
  });
  const [cta, setCta] = useState({
    title: "5S Growth Accelerator™ Diagnostic",
    description: "Launch the $37 diagnostic starter — entry point for the flagship compliance program.",
    button_text: "Open Funnel",
    url: "https://www.coachlyman.com/funnel/5s-diagnostic-starter",
  });
  const [stats, setStats] = useState({
    totalClients: 0,
    activeProposals: 0,
    overdueInvoices: 0,
    overdueAmount: 0,
    recentLeads: 0,
    pendingAgreements: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    blogPosts: 0,
    activeWorkflows: 0,
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
    loadUserRole();
    (async () => {
      const { data } = await supabase
        .from("dashboard_cta_settings")
        .select("title, description, button_text, url")
        .eq("key", "ceo_primary")
        .maybeSingle();
      if (data) setCta(data as any);
    })();
  }, []);

  const loadUserRole = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();
      
      setUserRole(roles?.role || null);
    } catch (err) {
      console.error("Failed to load user role:", err);
    }
  };

  const loadDashboard = async () => {
    try {
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

      const [
        { count: clientCount },
        { count: proposalCount },
        { data: agreements },
        { data: funnelLeads },
        { data: blogData },
        { data: workflows },
        { data: recentClients },
        { data: recentProposals },
      ] = await Promise.all([
        supabase.from("clients").select("*", { count: "exact", head: true }),
        supabase.from("proposals").select("*", { count: "exact", head: true }).eq("status", "sent"),
        supabase.from("agreements").select("id, status").in("status", ["sent", "viewed"]),
        supabase.from("funnel_leads").select("id, created_at").gte("created_at", monthStart),
        supabase.from("blog_posts").select("id", { count: "exact", head: true }).eq("status", "published"),
        supabase.from("automation_workflows").select("id").eq("is_active", true),
        supabase.from("clients").select("id, name, company, created_at").order("created_at", { ascending: false }).limit(5),
        supabase.from("proposals").select("id, title, status, created_at").order("created_at", { ascending: false }).limit(5),
      ]);

      setStats({
        totalClients: clientCount || 0,
        activeProposals: proposalCount || 0,
        overdueInvoices: 0, // will come from invoices table if exists
        overdueAmount: 0,
        recentLeads: funnelLeads?.length || 0,
        pendingAgreements: agreements?.length || 0,
        totalRevenue: 0,
        monthlyRevenue: 0,
        blogPosts: blogData as any || 0,
        activeWorkflows: workflows?.length || 0,
      });

      // Build activity feed
      const activities: any[] = [];
      recentClients?.forEach((c) =>
        activities.push({ type: "client", label: `New client: ${c.name || c.company}`, time: c.created_at })
      );
      recentProposals?.forEach((p) =>
        activities.push({ type: "proposal", label: `Proposal: ${p.title}`, status: p.status, time: p.created_at })
      );
      activities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime());
      setRecentActivity(activities.slice(0, 8));
    } catch (err) {
      console.error("Dashboard load error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Build the final CTA URL with UTM parameters (memoized)
  const finalCtaUrl = useMemo(() => {
    try {
      let normalizedUrl = cta.url?.trim() || "";
      if (!normalizedUrl) return "#";
      if (!/^https?:\/\//i.test(normalizedUrl)) {
        normalizedUrl = `https://${normalizedUrl}`;
      }
      const u = new URL(normalizedUrl);
      u.searchParams.set("utm_source", "admin_dashboard");
      u.searchParams.set("utm_medium", "internal_cta");
      u.searchParams.set("utm_campaign", "ceo_primary");
      u.searchParams.set("utm_content", getUtmContentForRole(userRole));
      return u.toString();
    } catch {
      if (!cta.url || typeof cta.url !== "string") return "#";
      const separator = cta.url.includes("?") ? "&" : "?";
      return `${cta.url}${separator}utm_source=admin_dashboard&utm_medium=internal_cta&utm_campaign=ceo_primary&utm_content=${getUtmContentForRole(userRole)}`;
    }
  }, [cta.url, userRole]);

  const copyFinalUrl = async () => {
    try {
      await navigator.clipboard.writeText(finalCtaUrl);
      setUrlCopied(true);
      setTimeout(() => setUrlCopied(false), 1500);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  };

  const kpis = [
    { label: "Total Clients", value: stats.totalClients, icon: Users, color: "text-sky-400", trend: "+3 this month" },
    { label: "Active Proposals", value: stats.activeProposals, icon: FileText, color: "text-amber-400", trend: "Awaiting response" },
    { label: "Pending Agreements", value: stats.pendingAgreements, icon: Target, color: "text-violet-400", trend: "Need signatures" },
    { label: "New Leads (MTD)", value: stats.recentLeads, icon: TrendingUp, color: "text-emerald-400", trend: "This month" },
    { label: "Active Automations", value: stats.activeWorkflows, icon: Zap, color: "text-cyan-400", trend: "Running" },
    { label: "Published Content", value: stats.blogPosts, icon: CalendarDays, color: "text-pink-400", trend: "Blog posts" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h2 className="text-2xl font-heading font-bold text-foreground">
          Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"}, Commander
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
          {" · "}Here&apos;s your business at a glance.
        </p>
      </div>

      {/* 5S Growth Accelerator CTA */}
      {!ctaDismissed && (
        <div className="relative group">
          <button
            type="button"
            aria-label="Dismiss CTA"
            onClick={(e) => {
              e.stopPropagation();
              localStorage.setItem("ceo_cta_dismissed", "1");
              setCtaDismissed(true);
            }}
            className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-background/60 hover:bg-background border border-border/50 flex items-center justify-center text-muted-foreground hover:text-foreground transition"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          <a
            href={finalCtaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block"
            onClick={async (e) => {
              if (funnelLoading) {
                e.preventDefault();
                return;
              }
              setFunnelLoading(true);
              setTimeout(() => setFunnelLoading(false), 2000);
              try {
                const { data: { user } } = await supabase.auth.getUser();
                await supabase.from("audit_log").insert({
                  actor_id: user?.id ?? null,
                  event_type: "dashboard_cta_click",
                  metadata_json: {
                    cta_key: "ceo_primary",
                    title: cta.title,
                    url: cta.url,
                    clicked_at: new Date().toISOString(),
                  },
                });
              } catch (err) {
                console.error("CTA analytics log failed:", err);
              }
            }}
          >
            <Card className="bg-gradient-to-r from-primary/15 via-amber-500/10 to-primary/15 border-primary/40 hover:border-primary transition-all hover:shadow-lg hover:shadow-primary/10">
              <CardContent className="p-5 flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-base font-heading font-bold text-foreground">
                      {cta.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {cta.description}
                    </p>
                  </div>
                </div>
                <Button
                  className="gap-2 shrink-0 transition-transform"
                  disabled={funnelLoading}
                >
                  {funnelLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                      Opening...
                    </>
                  ) : (
                    <>
                      {cta.button_text}
                      <ArrowUpRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </a>
          {/* URL preview toggle */}
          <div className="mt-2 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => setShowUrlPreview((v) => !v)}
              className="self-start inline-flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground transition"
            >
              {showUrlPreview ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              {showUrlPreview ? "Hide" : "Preview"} final URL
            </button>
            {showUrlPreview && (
              <div className="flex items-start gap-2 p-2.5 rounded-md bg-muted/30 border border-border/40">
                <code className="flex-1 text-[10.5px] text-foreground/80 font-mono break-all leading-relaxed">
                  {finalCtaUrl}
                </code>
                <button
                  type="button"
                  onClick={copyFinalUrl}
                  aria-label="Copy URL"
                  className="shrink-0 w-6 h-6 rounded flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-background/60 transition"
                >
                  {urlCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      {ctaDismissed && (
        <button
          type="button"
          onClick={() => {
            localStorage.removeItem("ceo_cta_dismissed");
            setCtaDismissed(false);
          }}
          className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-2"
        >
          Show featured CTA
        </button>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="bg-card/80 border-border/40 hover:border-primary/30 transition-colors">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
                <ArrowUpRight className="w-3 h-3 text-emerald-400" />
              </div>
              <p className="text-2xl font-bold text-foreground">{kpi.value}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{kpi.label}</p>
              <p className="text-[10px] text-muted-foreground/60 mt-1">{kpi.trend}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Grid: AI Insights + Activity */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* AI Next Best Actions */}
        <div className="lg:col-span-2">
          <AIInsightCards stats={stats} />
        </div>

        {/* Recent Activity */}
        <Card className="bg-card/80 border-border/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {recentActivity.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4 text-center">No recent activity</p>
            ) : (
              recentActivity.map((item, i) => (
                <div key={i} className="flex items-start gap-2 py-2 border-b border-border/20 last:border-0">
                  <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                    item.type === "client" ? "bg-sky-400" : "bg-amber-400"
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-foreground truncate">{item.label}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {new Date(item.time).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </p>
                  </div>
                  {item.status && (
                    <Badge variant="outline" className="text-[9px] shrink-0">
                      {item.status}
                    </Badge>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="bg-card/80 border-border/40">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "New Client", path: "/clients", icon: Users },
              { label: "Create Proposal", path: "/admin/documents?tab=proposals", icon: FileText },
              { label: "Send Invoice", path: "/invoices", icon: DollarSign },
              { label: "New Blog Post", path: "/content-admin", icon: CalendarDays },
              { label: "View Funnels", path: "/admin/funnels", icon: Target },
              { label: "Broadcasts", path: "/admin/broadcasts", icon: Zap },
            ].map((action) => (
              <Button
                key={action.label}
                variant="outline"
                size="sm"
                className="gap-2 text-xs"
                onClick={() => navigate(action.path)}
              >
                <action.icon className="w-3.5 h-3.5" />
                {action.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CEODashboard;
