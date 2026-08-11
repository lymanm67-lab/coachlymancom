import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, BookOpen, AlertTriangle, FileText, Trash2, Calendar, CheckCircle, XCircle, Clock, GraduationCap, ArrowRight, Mail, Receipt, Bot, Filter, Video, Download, Copy, Eye, MonitorPlay, BarChart3, Layers, Target, FlaskConical, Globe, TrendingUp, Link2, TrendingDown, Star, Palette, Rocket, Users, ChevronRight, ChevronDown, ChevronUp, PlayCircle, PenLine, Gift, FileSignature, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";
import ContentCadenceWidget from "@/components/admin/ContentCadenceWidget";
import AppDevPoolNudge from "@/components/admin/AppDevPoolNudge";

const AdminDashboard = () => {
  const { toast } = useToast();
  const isMobile = useIsMobile();
  const { checking, isAdmin } = useRequireAdmin();
  const [loading, setLoading] = useState(true);
  const [contentItems, setContentItems] = useState<any[]>([]);
  const [scriptures, setScriptures] = useState<any[]>([]);
  const [escalations, setEscalations] = useState<any[]>([]);
  const [stats, setStats] = useState({ totalRuns: 0, completedRuns: 0, escalationCount: 0 });
  const [cleanupResult, setCleanupResult] = useState<any>(null);
  const [cleanupRunning, setCleanupRunning] = useState(false);
  const [sendingTestEmail, setSendingTestEmail] = useState(false);
  const [videoScripts, setVideoScripts] = useState<{ name: string; content: string }[]>([]);
  const [expandedScript, setExpandedScript] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [giftsExpanded, setGiftsExpanded] = useState(false);

  // New content form
  const [newContent, setNewContent] = useState({ title: "", type: "framework", description: "", tier: 1 });
  const [newScripture, setNewScripture] = useState({ book: "", chapter: "", verse_start: "", verse_end: "", translation: "NIV", exact_text: "", citation: "" });

  useEffect(() => {
    fetchAll();
    fetchVideoScripts();
  }, []);

  const fetchAll = async () => {
    const [contentRes, scriptureRes, escalationRes, runsRes] = await Promise.all([
      supabase.from("content_items").select("*").order("created_at", { ascending: false }).limit(50),
      supabase.from("scripture_references").select("*").order("created_at", { ascending: false }).limit(50),
      supabase.from("escalations").select("*, worker_runs(*, workers(name))").order("created_at", { ascending: false }).limit(50),
      supabase.from("worker_runs").select("id, status"),
    ]);

    setContentItems(contentRes.data || []);
    setScriptures(scriptureRes.data || []);
    setEscalations(escalationRes.data || []);

    const runs = runsRes.data || [];
    setStats({
      totalRuns: runs.length,
      completedRuns: runs.filter((r: any) => r.status === "completed").length,
      escalationCount: (escalationRes.data || []).filter((e: any) => e.status === "open").length,
    });

    setLoading(false);
  };

  const addContent = async () => {
    if (!newContent.title) return;
    const { error } = await supabase.from("content_items").insert({
      title: newContent.title,
      type: newContent.type,
      description: newContent.description,
      tier: newContent.tier,
    });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Content added!" });
      setNewContent({ title: "", type: "framework", description: "", tier: 1 });
      fetchAll();
    }
  };

  const addScripture = async () => {
    if (!newScripture.exact_text || !newScripture.citation) return;
    const { error } = await supabase.from("scripture_references").insert({
      book: newScripture.book,
      chapter: parseInt(newScripture.chapter) || 1,
      verse_start: parseInt(newScripture.verse_start) || 1,
      verse_end: newScripture.verse_end ? parseInt(newScripture.verse_end) : null,
      translation: newScripture.translation,
      exact_text: newScripture.exact_text,
      citation: newScripture.citation,
    });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Scripture reference added!" });
      setNewScripture({ book: "", chapter: "", verse_start: "", verse_end: "", translation: "NIV", exact_text: "", citation: "" });
      fetchAll();
    }
  };

  const resolveEscalation = async (id: string) => {
    const { error } = await supabase.from("escalations").update({
      status: "resolved",
      resolved_at: new Date().toISOString(),
    }).eq("id", id);
    if (!error) {
      toast({ title: "Escalation resolved" });
      fetchAll();
    }
  };

  const runCleanup = async () => {
    setCleanupRunning(true);
    try {
      const { data, error } = await supabase.functions.invoke("data-cleanup", { body: {} });
      if (error) throw error;
      setCleanupResult(data);
      toast({ title: "Cleanup complete", description: "Data retention policies applied successfully." });
    } catch (err: any) {
      toast({ title: "Cleanup failed", description: err.message, variant: "destructive" });
    } finally {
      setCleanupRunning(false);
    }
  };

  const scriptFiles = [
    "dodd-5-systems-vsl-script.txt",
  ];

  const fetchVideoScripts = async () => {
    const results = await Promise.all(
      scriptFiles.map(async (name) => {
        try {
          const res = await fetch(`/scripts/${name}`);
          if (!res.ok) return null;
          const content = await res.text();
          return { name, content };
        } catch {
          return null;
        }
      })
    );
    setVideoScripts(results.filter(Boolean) as { name: string; content: string }[]);
  };

  const copyScript = (content: string) => {
    navigator.clipboard.writeText(content);
    toast({ title: "Copied to clipboard!" });
  };

  // Calculate next Sunday at 3:00 AM UTC
  const getNextCleanupDate = () => {
    const now = new Date();
    const daysUntilSunday = (7 - now.getUTCDay()) % 7 || 7;
    const next = new Date(now);
    next.setUTCDate(now.getUTCDate() + daysUntilSunday);
    next.setUTCHours(3, 0, 0, 0);
    if (next <= now) next.setUTCDate(next.getUTCDate() + 7);
    return next;
  };

  if (checking || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>Admin Dashboard | CoachLyman</title></Helmet>
      {isMobile && <Header />}

      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-4">Admin Dashboard</h1>
        <AppDevPoolNudge />

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin" /></div>
        ) : (
          <>
            {/* Quick Access — consolidated admin hub */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <Card className="border-primary/30 bg-primary/5">
                <CardContent className="pt-6 text-center">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
                    <Layers className="w-5 h-5 text-primary" />
                  </div>
                  <p className="text-3xl font-bold text-primary">{stats.totalRuns}</p>
                  <p className="text-sm text-muted-foreground">Total Runs</p>
                </CardContent>
              </Card>
              <Card className="border-accent/30 bg-accent/5">
                <CardContent className="pt-6 text-center">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-2">
                    <CheckCircle className="w-5 h-5 text-accent" />
                  </div>
                  <p className="text-3xl font-bold text-accent">{stats.completedRuns}</p>
                  <p className="text-sm text-muted-foreground">Completed</p>
                </CardContent>
              </Card>
              <Card className="border-destructive/30 bg-destructive/5">
                <CardContent className="pt-6 text-center">
                  <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-2">
                    <AlertTriangle className="w-5 h-5 text-destructive" />
                  </div>
                  <p className="text-3xl font-bold text-destructive">{stats.escalationCount}</p>
                  <p className="text-sm text-muted-foreground">Open Escalations</p>
                </CardContent>
              </Card>
              <Card className="border-secondary/30 bg-secondary/5">
                <CardContent className="pt-6 text-center">
                  <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center mx-auto mb-2">
                    <FileText className="w-5 h-5 text-secondary-foreground" />
                  </div>
                  <p className="text-3xl font-bold text-secondary-foreground">{contentItems.length}</p>
                  <p className="text-sm text-muted-foreground">Content Items</p>
                </CardContent>
              </Card>
            </div>

            {/* Admin Tools — Sequential Workflow Tabs */}
            {(() => {
              const TABS = [
                { value: "overview", label: "Overview", emoji: "📊", step: 1, color: "bg-primary text-primary-foreground" },
                { value: "funnels", label: "Funnels & Offers", emoji: "🔧", step: 2, color: "bg-accent text-accent-foreground" },
                { value: "launch", label: "Launch", emoji: "🚀", step: 3, color: "bg-secondary text-secondary-foreground" },
                { value: "monitor", label: "Monitor", emoji: "📈", step: 4, color: "bg-primary text-primary-foreground" },
                { value: "optimize", label: "Optimize", emoji: "⚡", step: 5, color: "bg-accent text-accent-foreground" },
              ];

              const currentIndex = TABS.findIndex(t => t.value === activeTab);
              const goNext = () => { if (currentIndex < TABS.length - 1) setActiveTab(TABS[currentIndex + 1].value); };
              const goPrev = () => { if (currentIndex > 0) setActiveTab(TABS[currentIndex - 1].value); };

              return (
                <div className="mb-8">
                  {/* Step indicator bar */}
                  <div className="flex items-center gap-1 mb-4 overflow-x-auto pb-2">
                    {TABS.map((tab, i) => (
                      <div key={tab.value} className="flex items-center shrink-0">
                        <button
                          onClick={() => setActiveTab(tab.value)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === tab.value ? `${tab.color} shadow-md` : 'bg-muted/50 hover:bg-muted text-muted-foreground'}`}
                        >
                          <span className="flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold border-2 ${activeTab === tab.value ? 'border-primary-foreground' : 'border-muted-foreground/30'}">
                            {tab.step}
                          </span>
                          <span>{tab.emoji} {tab.label}</span>
                        </button>
                        {i < TABS.length - 1 && <ChevronRight className="w-4 h-4 text-muted-foreground/40 mx-1 shrink-0" />}
                      </div>
                    ))}
                  </div>

                   {/* Step 1: Overview — Quick Links */}
                  {activeTab === "overview" && (
                    <div className="space-y-4">
                      {/* Quick launch to Content Studio */}
                      <Card className="border-accent/30 bg-accent/5">
                        <CardContent className="py-4 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <PenLine className="w-5 h-5 text-accent" />
                            <div>
                              <p className="font-semibold text-sm">Content Studio</p>
                              <p className="text-xs text-muted-foreground">Create content, plan campaigns, record videos — all in one place</p>
                            </div>
                          </div>
                          <Button size="sm" variant="outline" className="border-accent/40 text-accent hover:bg-accent/10" asChild>
                            <Link to="/content-admin"><PenLine className="w-4 h-4 mr-1" /> Open Studio</Link>
                          </Button>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-base">Operations Hub</CardTitle>
                          <CardDescription>Client management, proposals, invoices & system tools</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                            {[
                              { to: "/admin/erp", icon: Layers, label: "ERP Control Center", highlight: true },
                              { to: "/clients", icon: Users, label: "Clients" },
                              { to: "/admin/documents", icon: FileText, label: "Documents Center" },
                              { to: "/invoices", icon: Receipt, label: "Invoices" },
                              { to: "/admin/marketing", icon: Sparkles, label: "Marketing Dept" },
                              { to: "/seo-dashboard", icon: Globe, label: "SEO Dashboard" },
                              { to: "/admin/courses", icon: GraduationCap, label: "Courses" },
                              { to: "/admin/events", icon: Calendar, label: "Events" },
                              { to: "/admin/scheduling", icon: Calendar, label: "Scheduling" },
                              { to: "/network/communities", icon: Users, label: "Communities" },
                              { to: "/admin/social-proof", icon: Star, label: "Social Proof" },
                              { to: "/admin/affiliates", icon: Gift, label: "Affiliates" },
                              { to: "/ai-workers", icon: Bot, label: "Clarity Suite (Client Tools)" },
                            ].map((item: any) => (
                              <Button key={item.to} variant={item.highlight ? "default" : "outline"} size="sm" className={`w-full justify-between gap-2 ${item.highlight ? "col-span-2 sm:col-span-3 md:col-span-4 bg-primary text-primary-foreground" : ""}`} asChild>
                                <Link to={item.to}>
                                  <span className="flex items-center gap-2"><item.icon className="w-4 h-4" /> {item.label}</span>
                                  <ArrowRight className="w-3 h-3" />
                                </Link>
                              </Button>
                            ))}
                          </div>
                        </CardContent>
                      </Card>

                      {/* Free Gifts Inventory */}
                      <Card>
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <CardTitle className="text-base flex items-center gap-2">
                                <Gift className="w-5 h-5 text-accent" />
                                Free Gifts
                              </CardTitle>
                              <CardDescription>All free resources in the Welcome Gift Box</CardDescription>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button size="sm" variant="outline" asChild>
                                <Link to="/gifts"><Eye className="w-4 h-4 mr-1" /> View Public Page</Link>
                              </Button>
                              <Button size="sm" variant="ghost" onClick={() => setGiftsExpanded(!giftsExpanded)} className="h-8 w-8 p-0">
                                {giftsExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                        {giftsExpanded && (
                        <CardContent>
                          <div className="space-y-2">
                            {[
                              { name: "Clarity Checklist", pillar: "Coaching", link: "/free-guide", badge: "Fan Favorite", badgeColor: "border-accent text-accent bg-accent/10" },
                              { name: "Client Onboarding Swipe Kit", pillar: "Coaching", link: "/free-guide", badge: "Swipe File", badgeColor: "border-accent text-accent bg-accent/10" },
                              { name: "Compliance Scorecard", pillar: "Compliance", link: "/compliance-scorecard", badge: "DODD Owners", badgeColor: "border-secondary text-secondary-foreground bg-secondary/10" },
                              { name: "From I CAN'T to I WILL™ Ebook", pillar: "Coaching", link: "/ebook/i-cant-to-i-will", badge: "New", badgeColor: "border-primary text-primary bg-primary/10" },
                              { name: "Sacred Greeks™ Field Guide", pillar: "Faith", link: "/ebook/sacred-greeks-field-guide", badge: "New", badgeColor: "border-primary text-primary bg-primary/10" },
                              { name: "The Coach's First 90 Days™", pillar: "Coaching", link: "/ebook/coachs-first-90-days", badge: "New", badgeColor: "border-primary text-primary bg-primary/10" },
                              { name: "The Mask You Wear at Work™", pillar: "Coaching", link: "/ebook/mask-you-wear-at-work", badge: "New", badgeColor: "border-primary text-primary bg-primary/10" },
                              { name: "P.R.O.O.F.™ Pastoral Guide", pillar: "Faith", link: "/ebook/proof-pastoral-guide", badge: "New", badgeColor: "border-primary text-primary bg-primary/10" },
                              { name: "ROI Calculator", pillar: "All", link: "/roi-calculator", badge: "Interactive", badgeColor: "border-accent text-accent bg-accent/10" },
                              { name: "Ad Launch Toolkit", pillar: "Coaching", link: "/ad-launch-toolkit", badge: "New", badgeColor: "border-primary text-primary bg-primary/10" },
                              { name: "Credit to Capital Toolkit", pillar: "Coaching", link: "/financial-command-center", badge: "Capital", badgeColor: "border-secondary text-secondary-foreground bg-secondary/10" },
                              { name: "Coaching Pricing Cheat Sheet", pillar: "Coaching", link: "/free-guide", badge: "Cheat Sheet", badgeColor: "border-accent text-accent bg-accent/10" },
                              { name: "30-Day Social Caption Vault", pillar: "Coaching", link: "/free-guide", badge: "Swipe File", badgeColor: "border-accent text-accent bg-accent/10" },
                            ].map((gift) => (
                              <div key={gift.name} className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors">
                                <div className="flex items-center gap-3">
                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${gift.pillar === "Coaching" ? "bg-accent/10" : gift.pillar === "Compliance" ? "bg-secondary/10" : gift.pillar === "Faith" ? "bg-primary/10" : "bg-muted"}`}>
                                    <Gift className={`w-4 h-4 ${gift.pillar === "Coaching" ? "text-accent" : gift.pillar === "Compliance" ? "text-secondary-foreground" : gift.pillar === "Faith" ? "text-primary" : "text-muted-foreground"}`} />
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium">{gift.name}</p>
                                    <p className="text-xs text-muted-foreground">{gift.pillar} · {gift.link}</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge variant="outline" className={`text-xs ${gift.badgeColor}`}>{gift.badge}</Badge>
                                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0" asChild>
                                    <Link to={gift.link}><ArrowRight className="w-3 h-3" /></Link>
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                        )}
                      </Card>
                    </div>
                  )}

                  {/* Step 2: Funnels & Offers */}
                  {activeTab === "funnels" && (
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">Funnels & Offers</CardTitle>
                        <CardDescription>Set up your sales funnels, landing pages, and conversion paths</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                          {[
                            { to: "/admin/funnels", icon: Filter, label: "Funnels" },
                            { to: "/admin/seo-landing-pages", icon: Globe, label: "SEO Pages" },
                            { to: "/admin/email-templates", icon: Palette, label: "Email Templates" },
                          ].map((item) => (
                            <Button key={item.to} variant="outline" size="sm" className="w-full justify-between gap-2" asChild>
                              <Link to={item.to}>
                                <span className="flex items-center gap-2"><item.icon className="w-4 h-4" /> {item.label}</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            </Button>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Step 3: Launch */}
                  {activeTab === "launch" && (
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">Launch & Distribute</CardTitle>
                        <CardDescription>Send broadcasts, activate email sequences, and go live</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                          {[
                            { to: "/admin/broadcasts", icon: Mail, label: "Broadcasts" },
                            { to: "/admin/campaigns/jamie/preview", icon: Mail, label: "Campaign A/B" },
                            { to: "/admin/lifecycle-campaigns", icon: TrendingUp, label: "Lifecycle Emails" },
                            { to: "/admin/webinar", icon: FileText, label: "Webinar Leads" },
                            { to: "/network/communities", icon: Users, label: "Communities" },
                            { to: "/network/referrals", icon: Star, label: "Referrals" },
                          ].map((item) => (
                            <Button key={item.to} variant="outline" size="sm" className="w-full justify-between gap-2" asChild>
                              <Link to={item.to}>
                                <span className="flex items-center gap-2"><item.icon className="w-4 h-4" /> {item.label}</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            </Button>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Step 4: Monitor */}
                  {activeTab === "monitor" && (
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">Monitor Performance</CardTitle>
                        <CardDescription>Track conversions, lead flow, and campaign ROI in real time</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                          {[
                            { to: "/admin/funnel-analytics", icon: TrendingDown, label: "Funnel Analytics" },
                            { to: "/admin/marketing-analytics", icon: BarChart3, label: "Marketing Analytics" },
                            { to: "/seo-dashboard", icon: TrendingUp, label: "SEO Center" },
                            { to: "/invoices", icon: Receipt, label: "Invoices" },
                            { to: "/financial-command-center", icon: Receipt, label: "Financial Center" },
                            { to: "/roi-calculator", icon: BarChart3, label: "ROI Calculator" },
                          ].map((item) => (
                            <Button key={item.to} variant="outline" size="sm" className="w-full justify-between gap-2" asChild>
                              <Link to={item.to}>
                                <span className="flex items-center gap-2"><item.icon className="w-4 h-4" /> {item.label}</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            </Button>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Step 5: Optimize */}
                  {activeTab === "optimize" && (
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base">Optimize & Scale</CardTitle>
                        <CardDescription>A/B test, retarget, and refine based on data</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                          {[
                            { to: "/admin/ab-testing", icon: FlaskConical, label: "A/B Testing" },
                            { to: "/admin/content-retargeting", icon: Target, label: "Retargeting" },
                            { to: "/ai-workers", icon: Bot, label: "Clarity Suite (Client Tools)" },
                            { to: "/history", icon: Clock, label: "Worker History" },
                          ].map((item) => (
                            <Button key={item.to} variant="outline" size="sm" className="w-full justify-between gap-2" asChild>
                              <Link to={item.to}>
                                <span className="flex items-center gap-2"><item.icon className="w-4 h-4" /> {item.label}</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            </Button>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Navigation arrows */}
                  <div className="flex items-center justify-between mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={goPrev}
                      disabled={currentIndex === 0}
                      className="gap-2"
                    >
                      <ArrowRight className="w-4 h-4 rotate-180" />
                      {currentIndex > 0 ? TABS[currentIndex - 1].emoji + " " + TABS[currentIndex - 1].label : "Back"}
                    </Button>
                    <span className="text-xs text-muted-foreground font-medium">
                      Step {currentIndex + 1} of {TABS.length}
                    </span>
                    <Button
                      variant={currentIndex < TABS.length - 1 ? "default" : "outline"}
                      size="sm"
                      onClick={goNext}
                      disabled={currentIndex === TABS.length - 1}
                      className="gap-2"
                    >
                      {currentIndex < TABS.length - 1 ? TABS[currentIndex + 1].emoji + " " + TABS[currentIndex + 1].label : "Done"}
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })()}

            {/* Data Cleanup Panel */}
            <Card className="mb-8">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Trash2 className="w-5 h-5 text-muted-foreground" />
                    <CardTitle className="text-base">Data Retention & Cleanup</CardTitle>
                  </div>
                  <Button size="sm" onClick={runCleanup} disabled={cleanupRunning}>
                    {cleanupRunning ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Trash2 className="w-4 h-4 mr-1" />}
                    {cleanupRunning ? "Running..." : "Run Now"}
                  </Button>
                </div>
                <CardDescription className="flex items-center gap-1 mt-1">
                  <Calendar className="w-3 h-3" />
                  Next scheduled: {getNextCleanupDate().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })} at 3:00 AM UTC
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div className="rounded-lg border p-3">
                    <p className="text-muted-foreground text-xs mb-1">Audit Logs</p>
                    <p className="font-medium">90-day retention</p>
                    {cleanupResult?.results?.audit_logs && (
                      <p className="text-xs mt-1 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3 text-primary" />
                        {cleanupResult.results.audit_logs.deleted} removed
                      </p>
                    )}
                  </div>
                  <div className="rounded-lg border p-3">
                    <p className="text-muted-foreground text-xs mb-1">Rate Limits</p>
                    <p className="font-medium">24-hour retention</p>
                    {cleanupResult?.results?.contact_rate_limits && (
                      <p className="text-xs mt-1 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3 text-primary" />
                        {cleanupResult.results.contact_rate_limits.deleted} removed
                      </p>
                    )}
                  </div>
                  <div className="rounded-lg border p-3">
                    <p className="text-muted-foreground text-xs mb-1">Orphaned Images</p>
                    <p className="font-medium">30-day retention</p>
                    {cleanupResult?.results?.ai_images && (
                      <p className="text-xs mt-1 flex items-center gap-1">
                        {cleanupResult.results.ai_images.error ? (
                          <><XCircle className="w-3 h-3 text-destructive" /> Error</>
                        ) : (
                          <><CheckCircle className="w-3 h-3 text-primary" /> {cleanupResult.results.ai_images.deleted} removed</>
                        )}
                      </p>
                    )}
                  </div>
                  <div className="rounded-lg border p-3">
                    <p className="text-muted-foreground text-xs mb-1">AI Tasks</p>
                    <p className="font-medium">90-day retention</p>
                    {cleanupResult?.results?.ai_content_tasks && (
                      <p className="text-xs mt-1 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3 text-primary" />
                        {cleanupResult.results.ai_content_tasks.deleted} removed
                      </p>
                    )}
                  </div>
                </div>
                {cleanupResult?.cleaned_at && (
                  <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Last run: {new Date(cleanupResult.cleaned_at).toLocaleString()}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Content Cadence Widget */}
            <div className="mb-8">
              <ContentCadenceWidget />
            </div>

            {/* Welcome Email Test */}
            <Card className="mb-8">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Mail className="w-5 h-5 text-muted-foreground" />
                    <CardTitle className="text-base">Welcome Email Preview</CardTitle>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={sendingTestEmail}
                    onClick={async () => {
                      setSendingTestEmail(true);
                      try {
                        const { data: { session } } = await supabase.auth.getSession();
                        if (!session) throw new Error("Not authenticated");
                        const { data: profile } = await supabase
                          .from("profiles")
                          .select("display_name")
                          .eq("user_id", session.user.id)
                          .maybeSingle();
                        const { error } = await supabase.functions.invoke("send-welcome-email", {
                          body: { email: session.user.email, name: profile?.display_name || session.user.email?.split("@")[0] },
                        });
                        if (error) throw error;
                        toast({ title: "Test email sent!", description: `Check ${session.user.email}` });
                      } catch (err: any) {
                        toast({ title: "Failed to send", description: err.message, variant: "destructive" });
                      } finally {
                        setSendingTestEmail(false);
                      }
                    }}
                  >
                    {sendingTestEmail ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Mail className="w-4 h-4 mr-1" />}
                    {sendingTestEmail ? "Sending..." : "Send Test to Me"}
                  </Button>
                </div>
                <CardDescription>Send a test welcome email to your own inbox to preview the design.</CardDescription>
              </CardHeader>
            </Card>

            <Tabs defaultValue="content">
              <TabsList className="mb-4 flex-wrap">
                <TabsTrigger value="content"><FileText className="w-4 h-4 mr-1" /> Content</TabsTrigger>
                <TabsTrigger value="scripture"><BookOpen className="w-4 h-4 mr-1" /> Scripture</TabsTrigger>
                <TabsTrigger value="escalations"><AlertTriangle className="w-4 h-4 mr-1" /> Escalations</TabsTrigger>
                <TabsTrigger value="scripts"><Video className="w-4 h-4 mr-1" /> Video Scripts</TabsTrigger>
              </TabsList>

              {/* Content Tab */}
              <TabsContent value="content">
                <Card className="mb-6">
                  <CardHeader><CardTitle className="text-base">Add Content Item</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <Input value={newContent.title} onChange={(e) => setNewContent({ ...newContent, title: e.target.value })} placeholder="Title" />
                    <div className="flex gap-2">
                      <select
                        className="border rounded px-3 py-2 text-sm bg-background"
                        value={newContent.type}
                        onChange={(e) => setNewContent({ ...newContent, type: e.target.value })}
                      >
                        {["framework", "script", "lesson", "devotional", "objection_card", "checklist", "template", "prayer"].map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                      </select>
                      <select
                        className="border rounded px-3 py-2 text-sm bg-background"
                        value={newContent.tier}
                        onChange={(e) => setNewContent({ ...newContent, tier: parseInt(e.target.value) })}
                      >
                        {[1, 2, 3, 4].map((t) => <option key={t} value={t}>Tier {t}</option>)}
                      </select>
                    </div>
                    <Textarea value={newContent.description} onChange={(e) => setNewContent({ ...newContent, description: e.target.value })} placeholder="Description" rows={2} />
                    <Button onClick={addContent}><Plus className="w-4 h-4 mr-1" /> Add</Button>
                  </CardContent>
                </Card>

                <div className="space-y-2">
                  {contentItems.map((item) => (
                    <Card key={item.id}>
                      <CardContent className="flex items-center justify-between py-3">
                        <div>
                          <p className="font-medium">{item.title}</p>
                          <p className="text-xs text-muted-foreground">{item.type} · Tier {item.tier}</p>
                        </div>
                        <Badge variant="outline">{item.type}</Badge>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              {/* Scripture Tab */}
              <TabsContent value="scripture">
                <Card className="mb-6">
                  <CardHeader><CardTitle className="text-base">Add Scripture Reference</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <Input value={newScripture.book} onChange={(e) => setNewScripture({ ...newScripture, book: e.target.value })} placeholder="Book (e.g., Proverbs)" />
                      <Input value={newScripture.translation} onChange={(e) => setNewScripture({ ...newScripture, translation: e.target.value })} placeholder="Translation (NIV)" />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <Input value={newScripture.chapter} onChange={(e) => setNewScripture({ ...newScripture, chapter: e.target.value })} placeholder="Chapter" type="number" />
                      <Input value={newScripture.verse_start} onChange={(e) => setNewScripture({ ...newScripture, verse_start: e.target.value })} placeholder="Verse start" type="number" />
                      <Input value={newScripture.verse_end} onChange={(e) => setNewScripture({ ...newScripture, verse_end: e.target.value })} placeholder="Verse end (opt)" type="number" />
                    </div>
                    <Input value={newScripture.citation} onChange={(e) => setNewScripture({ ...newScripture, citation: e.target.value })} placeholder="Citation (e.g., Proverbs 3:5-6)" />
                    <Textarea value={newScripture.exact_text} onChange={(e) => setNewScripture({ ...newScripture, exact_text: e.target.value })} placeholder="Exact scripture text" rows={3} />
                    <Button onClick={addScripture}><Plus className="w-4 h-4 mr-1" /> Add Scripture</Button>
                  </CardContent>
                </Card>

                <div className="space-y-2">
                  {scriptures.map((s) => (
                    <Card key={s.id}>
                      <CardContent className="py-3">
                        <p className="font-medium text-sm">{s.citation} ({s.translation})</p>
                        <p className="text-sm text-muted-foreground italic">"{s.exact_text}"</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              {/* Escalations Tab */}
              <TabsContent value="escalations">
                {escalations.length === 0 ? (
                  <p className="text-muted-foreground">No escalations.</p>
                ) : (
                  <div className="space-y-3">
                    {escalations.map((e) => (
                      <Card key={e.id} className={e.status === "open" ? "border-destructive/50" : ""}>
                        <CardContent className="flex items-center justify-between py-4">
                          <div>
                            <p className="font-medium">{e.reason}</p>
                            <p className="text-xs text-muted-foreground">
                              {e.worker_runs?.workers?.name || "Unknown worker"} · {new Date(e.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={e.status === "open" ? "destructive" : "secondary"}>{e.status}</Badge>
                            {e.status === "open" && (
                              <Button size="sm" variant="outline" onClick={() => resolveEscalation(e.id)}>Resolve</Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              {/* Video Scripts Tab */}
              <TabsContent value="scripts">
                {videoScripts.length === 0 ? (
                  <p className="text-muted-foreground">No video scripts found.</p>
                ) : (
                  <div className="space-y-4">
                    {videoScripts.map((script) => (
                      <Card key={script.name}>
                        <CardHeader className="pb-2">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-base flex items-center gap-2">
                              <Video className="w-4 h-4 text-primary" />
                              {script.name.replace(/-/g, " ").replace(".txt", "")}
                            </CardTitle>
                            <div className="flex gap-2">
                              <Button size="sm" variant="outline" onClick={() => copyScript(script.content)}>
                                <Copy className="w-3 h-3 mr-1" /> Copy
                              </Button>
                              <Button size="sm" variant="outline" asChild>
                                <a href={`/scripts/${script.name}`} download>
                                  <Download className="w-3 h-3 mr-1" /> Download
                                </a>
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setExpandedScript(expandedScript === script.name ? null : script.name)}
                              >
                                <Eye className="w-3 h-3 mr-1" /> {expandedScript === script.name ? "Hide" : "View"}
                              </Button>
                            </div>
                          </div>
                          <CardDescription>{script.content.split("\n").length} lines · {(script.content.length / 1024).toFixed(1)} KB</CardDescription>
                        </CardHeader>
                        {expandedScript === script.name && (
                          <CardContent>
                            <pre className="whitespace-pre-wrap text-sm bg-muted/50 rounded-lg p-4 max-h-96 overflow-auto font-body leading-relaxed">
                              {script.content}
                            </pre>
                          </CardContent>
                        )}
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

            </Tabs>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
