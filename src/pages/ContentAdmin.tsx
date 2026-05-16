import { useState, useCallback, useEffect, lazy, Suspense } from "react";
import preAuditBundle from "@/assets/mockups/pre-audit-survival-kit-bundle.png";
import fastSalesBundle from "@/assets/mockups/fast-sales-accelerator-bundle.png";
import courageBundle from "@/assets/mockups/entrepreneur-courage-accelerator-bundle.png";
import workflowBundle from "@/assets/mockups/workflow-office-system-bundle.png";
import adCampaignBundle from "@/assets/mockups/ad-campaign-simulator-bundle.png";
import businessAuditBundle from "@/assets/mockups/business-audit-blueprint-bundle.png";
import engagementBundle from "@/assets/mockups/engagement-pulse-scorecard-bundle.png";

const BUNDLE_ASSET_MAP: Record<string, string> = {
  "pre-audit-survival-kit-bundle.png": preAuditBundle,
  "fast-sales-accelerator-bundle.png": fastSalesBundle,
  "entrepreneur-courage-accelerator-bundle.png": courageBundle,
  "workflow-office-system-bundle.png": workflowBundle,
  "ad-campaign-simulator-bundle.png": adCampaignBundle,
  "business-audit-blueprint-bundle.png": businessAuditBundle,
  "engagement-pulse-scorecard-bundle.png": engagementBundle,
};
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bot, FileText, Sparkles, Loader2, Lightbulb, Search, Video, Share2, BookOpen, ExternalLink, TrendingUp, Zap, CalendarDays, Target, BarChart3, Mail, FolderOpen, Clapperboard, Mic, MonitorPlay, Rocket, Megaphone, LayoutDashboard, ArrowRight, Play, PenTool, Radio, LineChart, Shield, Gauge, ImageIcon, Eye, CheckCircle, Clock, AlertCircle, RefreshCw, Palette, Type, Globe2, Podcast, Settings, Youtube } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

// Eager imports for always-visible components
import { PostCard } from "@/components/content-studio/PostCard";
import { CreateToolbar } from "@/components/content-studio/CreateToolbar";

// Lazy-loaded heavy components
const ContentDashboard = lazy(() => import("@/components/blog/ContentDashboard"));
const CampaignLaunchpad = lazy(() => import("@/components/campaign-launchpad/CampaignLaunchpad").then(m => ({ default: m.CampaignLaunchpad })));
const ContentCalendar = lazy(() => import("@/components/content-studio/ContentCalendar").then(m => ({ default: m.ContentCalendar })));
const PerformanceDashboard = lazy(() => import("@/components/content-studio/PerformanceDashboard").then(m => ({ default: m.PerformanceDashboard })));
const BrandVoiceControls = lazy(() => import("@/components/content-studio/BrandVoiceControls").then(m => ({ default: m.BrandVoiceControls })));
const HeadlineGenerator = lazy(() => import("@/components/content-studio/HeadlineGenerator").then(m => ({ default: m.HeadlineGenerator })));
const SocialScheduler = lazy(() => import("@/components/content-studio/SocialScheduler").then(m => ({ default: m.SocialScheduler })));
const ContentRepurposer = lazy(() => import("@/components/content-studio/ContentRepurposer").then(m => ({ default: m.ContentRepurposer })));
const OptimizeSection = lazy(() => import("@/components/content-studio/OptimizeSection").then(m => ({ default: m.OptimizeSection })));
const DistributeSectionEnhanced = lazy(() => import("@/components/content-studio/DistributeSectionEnhanced").then(m => ({ default: m.DistributeSectionEnhanced })));
const SyndicationQueue = lazy(() => import("@/components/content-studio/SyndicationQueue").then(m => ({ default: m.SyndicationQueue })));
const SyndicationStatusDashboard = lazy(() => import("@/components/content-studio/SyndicationStatusDashboard").then(m => ({ default: m.SyndicationStatusDashboard })));
const VideoScriptsTab = lazy(() => import("@/components/content-studio/VideoScriptsTab").then(m => ({ default: m.VideoScriptsTab })));
const TrendsTab = lazy(() => import("@/components/content-studio/TrendsTab").then(m => ({ default: m.TrendsTab })));
const ScannerTab = lazy(() => import("@/components/content-studio/ScannerTab").then(m => ({ default: m.ScannerTab })));
const ContentPlanTab = lazy(() => import("@/components/content-studio/ContentPlanTab").then(m => ({ default: m.ContentPlanTab })));
const RecordSection = lazy(() => import("@/components/content-studio/RecordSection").then(m => ({ default: m.RecordSection })));
const TrackSection = lazy(() => import("@/components/content-studio/TrackSection").then(m => ({ default: m.TrackSection })));
const AudioStudioSection = lazy(() => import("@/components/content-studio/AudioStudioSection"));
const VideoReelsSection = lazy(() => import("@/components/content-studio/VideoReelsSection"));
const CreatifyHandoff = lazy(() => import("@/components/content-studio/CreatifyHandoff"));
const BabyPodcastPipeline = lazy(() => import("@/components/content-studio/BabyPodcastPipeline"));
const SocialContentCreator = lazy(() => import("@/components/content-studio/SocialContentCreator").then(m => ({ default: m.SocialContentCreator })));
const OutreachPipeline = lazy(() => import("@/components/marketing/OutreachPipeline"));
const WeeklyContentReport = lazy(() => import("@/components/content-studio/WeeklyContentReport").then(m => ({ default: m.WeeklyContentReport })));
const YouTubePublishQueue = lazy(() => import("@/components/content-studio/YouTubePublishQueue").then(m => ({ default: m.YouTubePublishQueue })));
const PodcastAdmin = lazy(() => import("@/components/admin/PodcastAdmin"));
const BrandIntelligence = lazy(() => import("@/components/content-studio/BrandIntelligence"));
const BrandGuidelinesCard = lazy(() => import("@/components/content-studio/BrandGuidelinesCard"));
const MessagingPlaybook = lazy(() => import("@/components/content-studio/MessagingPlaybook"));
const SocialIntegrations = lazy(() => import("@/components/content-studio/SocialIntegrations"));
const AIAutomations = lazy(() => import("@/components/content-studio/AIAutomations"));
const SocialPostCalendar = lazy(() => import("@/components/content-studio/SocialPostCalendar").then(m => ({ default: m.SocialPostCalendar })));

const LazyFallback = () => (
  <div className="flex flex-col items-center justify-center py-16 gap-3 min-h-[40vh]">
    <Loader2 className="w-8 h-8 animate-spin text-primary" />
    <p className="text-sm text-muted-foreground">Loading studio…</p>
  </div>
);

const ContentAdmin = () => {
  const queryClient = useQueryClient();
  const { checking, isAdmin } = useRequireAdmin();
  const [searchParams, setSearchParams] = useSearchParams();
  const [studioMode, setStudioModeRaw] = useState(searchParams.get("mode") || "overview");
  const [activeTab, setActiveTabRaw] = useState(searchParams.get("tab") || "posts");

  const setStudioMode = useCallback((mode: string) => {
    setStudioModeRaw(mode);
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set("mode", mode);
      next.delete("tab");
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const setActiveTab = useCallback((tab: string) => {
    setActiveTabRaw(tab);
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set("tab", tab);
      return next;
    }, { replace: true });
  }, [setSearchParams]);
  const [scanResult, setScanResult] = useState<any>(null);
  const [trendResult, setTrendResult] = useState<any>(null);
  const [thumbnailScores, setThumbnailScores] = useState<Record<string, any>>({});
  const [siteUrl, setSiteUrl] = useState("https://www.coachlyman.com");
  const [contentPlans, setContentPlans] = useState<any[]>([]);
  const [analyzingSite, setAnalyzingSite] = useState(false);
  const [generatingPlanItem, setGeneratingPlanItem] = useState<number | null>(null);
  const [publishingNext, setPublishingNext] = useState(false);
  const [regeneratingPostId, setRegeneratingPostId] = useState<string | null>(null);
  const [postingToMastodon, setPostingToMastodon] = useState<string | null>(null);

  const { data: posts = [], isLoading: postsLoading } = useQuery({
    queryKey: ["admin-blog-posts"],
    queryFn: async () => {
      const { data, error } = await supabase.from("blog_posts").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ["ai-tasks"],
    queryFn: async () => {
      const { data, error } = await supabase.from("ai_content_tasks").select("*").order("created_at", { ascending: false }).limit(50);
      if (error) throw error;
      return data;
    },
  });

  // Sync from URL on initial mount only (handled by useState initializers above)

  useEffect(() => {
    const fetchPlans = async () => {
      const { data, error } = await supabase.functions.invoke("seo-content-engine", { body: { action: "get_plans" } });
      if (!error && data?.plans) setContentPlans(data.plans);
    };
    if (isAdmin) fetchPlans();
  }, [isAdmin]);

  // Mutations
  const generateBlog = useMutation({
    mutationFn: async () => { const { data, error } = await supabase.functions.invoke("ai-blog-worker", { body: { action: "generate_blog" } }); if (error) throw error; return data; },
    onSuccess: (data) => { toast.success(`Blog post "${data.post?.title}" generated!`); queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] }); queryClient.invalidateQueries({ queryKey: ["ai-tasks"] }); },
    onError: (err) => toast.error("Failed: " + (err as Error).message),
  });

  const generateSuggestions = useMutation({
    mutationFn: async () => { const { data, error } = await supabase.functions.invoke("ai-blog-worker", { body: { action: "generate_suggestions" } }); if (error) throw error; return data; },
    onSuccess: () => { toast.success("Content suggestions generated!"); queryClient.invalidateQueries({ queryKey: ["ai-tasks"] }); },
    onError: (err) => toast.error("Failed: " + (err as Error).message),
  });

  const weeklyBatch = useMutation({
    mutationFn: async () => { const { data, error } = await supabase.functions.invoke("ai-blog-worker", { body: { action: "weekly_batch" } }); if (error) throw error; return data; },
    onSuccess: (data) => { toast.success(`Weekly batch complete! Post: "${data.post?.title}"`); queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] }); queryClient.invalidateQueries({ queryKey: ["ai-tasks"] }); },
    onError: (err) => toast.error("Batch failed: " + (err as Error).message),
  });

  const scanAndRespond = useMutation({
    mutationFn: async () => { const { data, error } = await supabase.functions.invoke("content-scanner", { body: { action: "scan_and_respond", output_types: ["blog", "video_script", "social", "medium"] } }); if (error) throw error; return data; },
    onSuccess: (data) => { toast.success("Content scan complete!"); setScanResult(data); setActiveTab("scanner"); queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] }); },
    onError: (err) => toast.error("Scan failed: " + (err as Error).message),
  });

  const evaluateTrends = useMutation({
    mutationFn: async () => { const { data, error } = await supabase.functions.invoke("content-scanner", { body: { action: "evaluate_trends" } }); if (error) throw error; return data; },
    onSuccess: (data) => { toast.success("Trend evaluation complete!"); setTrendResult(data); setActiveTab("trends"); },
    onError: (err) => toast.error("Trend evaluation failed: " + (err as Error).message),
  });

  const generateFromTrend = useMutation({
    mutationFn: async ({ topic, angle }: { topic: string; angle: string }) => {
      const { data, error } = await supabase.functions.invoke("ai-blog-worker", { body: { action: "generate_blog", trend_topic: topic, trend_angle: angle, category: "Sacred Greeks" } });
      if (error) throw error; return data;
    },
    onSuccess: (data) => { toast.success(`Blog "${data.post?.title}" generated!`); queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] }); setActiveTab("posts"); },
    onError: (err) => toast.error("Failed: " + (err as Error).message),
  });

  // Handlers
  const handleAnalyzeSite = async () => {
    if (!siteUrl) return;
    setAnalyzingSite(true);
    try {
      const { data, error } = await supabase.functions.invoke("seo-content-engine", { body: { action: "analyze_site", site_url: siteUrl } });
      if (error) throw error;
      toast.success("30-day content plan created!");
      setContentPlans((prev) => [data.plan, ...prev]);
      setActiveTab("content-plan");
    } catch (err) { toast.error("Analysis failed: " + (err as Error).message); }
    finally { setAnalyzingSite(false); }
  };

  const handleGenerateFromPlanItem = async (planId: string, item: any) => {
    setGeneratingPlanItem(item.day);
    try {
      const { data, error } = await supabase.functions.invoke("seo-content-engine", { body: { action: "generate_from_plan", plan_id: planId, plan_item: item } });
      if (error) throw error;
      toast.success(`Article "${data.post?.title}" published!`);
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
      const { data: planData } = await supabase.functions.invoke("seo-content-engine", { body: { action: "get_plans" } });
      if (planData?.plans) setContentPlans(planData.plans);
    } catch (err) { toast.error("Generation failed: " + (err as Error).message); }
    finally { setGeneratingPlanItem(null); }
  };

  const handlePublishNext = async () => {
    setPublishingNext(true);
    try {
      const { data, error } = await supabase.functions.invoke("seo-content-engine", { body: { action: "publish_next" } });
      if (error) throw error;
      if (data.post) {
        toast.success(`Published: "${data.post.title}"`);
        queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
      } else toast.info(data.message || "No pending articles");
    } catch (err) { toast.error("Publish failed: " + (err as Error).message); }
    finally { setPublishingNext(false); }
  };

  const publishPost = useMutation({
    mutationFn: async (postId: string) => {
      const { error } = await supabase.from("blog_posts").update({ status: "published", published_at: new Date().toISOString() }).eq("id", postId);
      if (error) throw error;
      try { await supabase.functions.invoke("post-to-mastodon", { body: { post_id: postId } }); } catch {}
    },
    onSuccess: () => { toast.success("Post published!"); queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] }); },
  });

  const deletePost = useMutation({
    mutationFn: async (postId: string) => { const { error } = await supabase.from("blog_posts").delete().eq("id", postId); if (error) throw error; },
    onSuccess: () => { toast.success("Post deleted"); queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] }); },
  });

  const regenerateThumbnail = useCallback(async (postId: string, quality: "fast" | "high" = "fast") => {
    setRegeneratingPostId(postId);
    try {
      const { data, error } = await supabase.functions.invoke("generate-blog-thumbnails", { body: { post_ids: [postId], quality, limit: 1, offset: 0, only_unsplash: false } });
      if (error) throw error;
      if (data?.results?.[0]?.status === "success") { toast.success("Thumbnail regenerated!"); queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] }); }
      else toast.error("Failed: " + (data?.results?.[0]?.error || "Unknown"));
    } catch (err) { toast.error("Failed: " + (err as Error).message); }
    finally { setRegeneratingPostId(null); }
  }, [queryClient]);

  const handlePostToMastodon = async (postId: string) => {
    setPostingToMastodon(postId);
    try {
      const { data, error } = await supabase.functions.invoke("post-to-mastodon", { body: { post_id: postId } });
      if (error) throw error;
      toast.success("Posted to Mastodon!");
    } catch (err) { toast.error("Failed: " + (err as Error).message); }
    finally { setPostingToMastodon(null); }
  };

  const isGenerating = generateBlog.isPending || generateSuggestions.isPending || weeklyBatch.isPending || scanAndRespond.isPending || evaluateTrends.isPending || generateFromTrend.isPending;

  const drafts = posts.filter((p: any) => p.status === "draft");
  const published = posts.filter((p: any) => p.status === "published");
  const unsyndicated = published.filter((p: any) => ((p.syndicated_to as string[]) || []).length < 5);
  const suggestionTasks = tasks.filter((t: any) => t.task_type === "content_suggestion" && t.status === "completed");

  if (checking || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const statusIcon = (status: string) => {
    switch (status) {
      case "published": case "completed": return <CheckCircle className="w-4 h-4 text-emerald-600" />;
      case "draft": return <Clock className="w-4 h-4 text-amber-500" />;
      case "failed": return <AlertCircle className="w-4 h-4 text-destructive" />;
      case "processing": return <Loader2 className="w-4 h-4 text-primary animate-spin" />;
      default: return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Content Studio | CoachLyman</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <Header />

      {/* ═══════════════ HERO ═══════════════ */}
      <section className="pt-24 lg:pt-8 pb-6 bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-xl bg-gradient-to-br from-primary to-secondary text-primary-foreground">
                <Bot className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">AI Content Studio</h1>
                <p className="text-muted-foreground text-sm">Sacred Greeks · Compliance · Lifestyle Coaching</p>
              </div>
            </div>
            <p className="text-muted-foreground">Create → Record → Audio & Podcast → Distribute</p>

            <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-2">
              {[
                { id: "overview", label: "Overview & Analytics", icon: LayoutDashboard, color: "text-sky-400", activeBg: "bg-sky-500" },
                { id: "create", label: "Create & Campaign", icon: FileText, color: "text-amber-400", activeBg: "bg-amber-500" },
                { id: "record", label: "Record", icon: MonitorPlay, color: "text-violet-400", activeBg: "bg-violet-500" },
                { id: "audio", label: "Audio & Podcast", icon: Radio, color: "text-emerald-400", activeBg: "bg-emerald-500" },
                { id: "distribute", label: "Distribute & Outreach", icon: Share2, color: "text-indigo-400", activeBg: "bg-indigo-500" },
                { id: "brand", label: "Brand", icon: Globe2, color: "text-rose-400", activeBg: "bg-rose-500" },
                { id: "settings", label: "Settings", icon: Settings, color: "text-slate-400", activeBg: "bg-slate-500" },
              ].map((mode) => {
                const isActive = studioMode === mode.id;
                return (
                  <button key={mode.id} onClick={() => setStudioMode(mode.id)}
                    className={`flex items-center gap-2.5 px-5 py-3 rounded-xl text-sm font-semibold transition-all shrink-0 border ${
                      isActive
                        ? `${mode.activeBg} text-white shadow-lg border-transparent scale-105`
                        : `bg-card/80 hover:bg-card border-border/50 hover:border-border text-foreground hover:shadow-md`
                    }`}>
                    <mode.icon className={`w-5 h-5 ${isActive ? 'text-white' : mode.color}`} />
                    <span>{mode.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ OVERVIEW MODE ═══════════════ */}
      {studioMode === "overview" && (
       <section className="py-8 bg-dark-section text-dark-section-foreground">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto space-y-8">
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold">Welcome to the AI Content Studio</h2>
                <p className="text-muted-foreground max-w-2xl mx-auto text-sm">Your complete creative command center. Follow the workflow below or jump directly to any section.</p>
              </div>

              {/* Live metrics */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                  { label: "Published", value: published.length, icon: CheckCircle, color: "text-green-600" },
                  { label: "Drafts", value: drafts.length, icon: FileText, color: "text-amber-500" },
                  { label: "Syndicated", value: posts.filter(p => ((p.syndicated_to as string[]) || []).length > 0).length, icon: Share2, color: "text-blue-500" },
                  { label: "Avg SEO", value: published.length > 0 ? Math.round(published.reduce((s, p) => s + (p.seo_score || 0), 0) / published.length) : 0, icon: Target, color: "text-primary" },
                  { label: "Total Words", value: `${Math.round(posts.reduce((s, p) => s + (p.word_count || 0), 0) / 1000)}k`, icon: Type, color: "text-secondary" },
                ].map(m => (
                  <Card key={m.label}>
                    <CardContent className="pt-3 pb-2 text-center">
                      <m.icon className={`w-4 h-4 mx-auto mb-1 ${m.color}`} />
                      <p className="text-lg font-bold">{m.value}</p>
                      <p className="text-[9px] text-muted-foreground">{m.label}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { step: 1, title: "Pick a Studio", desc: "Choose where to start", color: "border-accent/30 bg-accent/5", numColor: "bg-accent text-accent-foreground", mode: "create" as const },
                  { step: 2, title: "Build & Preview", desc: "Use AI tools to generate & refine", color: "border-primary/30 bg-primary/5", numColor: "bg-primary text-primary-foreground", mode: "create" as const },
                  { step: 3, title: "Launch & Track", desc: "Distribute and monitor performance", color: "border-green-500/30 bg-green-500/5", numColor: "bg-green-600 text-white", mode: "distribute" as const },
                ].map((s) => (
                  <div key={s.step} className={`relative p-4 rounded-lg border ${s.color} cursor-pointer hover:scale-[1.02] transition-transform`} onClick={() => setStudioMode(s.mode)}>
                    <div className={`absolute -top-3 left-4 w-6 h-6 rounded-full ${s.numColor} flex items-center justify-center text-xs font-bold`}>{s.step}</div>
                    <p className="font-semibold text-sm mt-1">{s.title}</p>
                    <p className="text-[11px] text-muted-foreground mt-1">{s.desc}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-center gap-1 flex-wrap">
                {[
                  { label: "Create", icon: PenTool, color: "bg-accent/15 text-accent border-accent/30 hover:bg-accent/25", mode: "create" },
                  { label: "Record", icon: Play, color: "bg-secondary/15 text-secondary border-secondary/30 hover:bg-secondary/25", mode: "record" },
                  { label: "Audio", icon: Radio, color: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/25", mode: "audio" },
                  { label: "Distribute", icon: Radio, color: "bg-blue-500/15 text-blue-600 border-blue-500/30 hover:bg-blue-500/25", mode: "distribute" },
                ].map((step, i) => (
                  <div key={step.label} className="flex items-center gap-1">
                    <Badge variant="outline" className={`gap-1.5 px-3 py-1.5 text-xs cursor-pointer transition-colors ${step.color}`} onClick={() => setStudioMode(step.mode)}>
                      <step.icon className="w-3.5 h-3.5" />{step.label}
                    </Badge>
                    {i < 4 && <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />}
                  </div>
                ))}
              </div>

              <Card className="border-dashed">
                <CardContent className="pt-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Lightbulb className="w-5 h-5 text-primary" />
                    <span className="font-semibold text-sm">Getting Started Tips</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] text-muted-foreground">
                    <div className="p-2.5 rounded bg-primary/10 border border-primary/20 space-y-1">
                      <p className="font-medium text-foreground text-xs">🎯 New to campaigns?</p>
                      <p>Start with Campaign → choose "Practice Mode" → pick a Beginner scenario template.</p>
                    </div>
                    <div className="p-2.5 rounded bg-accent/10 border border-accent/20 space-y-1">
                      <p className="font-medium text-foreground text-xs">📝 Want content fast?</p>
                      <p>Go to Create → click "Generate Article" for an instant AI-written, SEO-optimized blog post.</p>
                    </div>
                    <div className="p-2.5 rounded bg-secondary/10 border border-secondary/20 space-y-1">
                      <p className="font-medium text-foreground text-xs">🎥 Recording a video?</p>
                      <p>Generate a video script in Create, then hop to Record → Teleprompter.</p>
                    </div>
                    <div className="p-2.5 rounded bg-green-500/10 border border-green-500/20 space-y-1">
                      <p className="font-medium text-foreground text-xs">📊 Ready to launch ads?</p>
                      <p>Complete the Campaign Launch Pad, hit "Export Build Sheet", and use the CSV in your ad platform.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Social Post Calendar */}
            <div className="mt-8 max-w-5xl mx-auto">
              <Suspense fallback={<LazyFallback />}><SocialPostCalendar /></Suspense>
            </div>

            {/* Performance & Tracking */}
            <div className="mt-8">
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 className="w-5 h-5 text-green-400" />
                <h2 className="text-lg font-semibold">Performance & Tracking</h2>
              </div>
              <Suspense fallback={<LazyFallback />}><TrackSection posts={posts} /></Suspense>
            </div>
          </div>
        </section>
      )}


      {/* ═══════════════ RECORD MODE ═══════════════ */}
      {studioMode === "record" && <Suspense fallback={<LazyFallback />}><RecordSection /></Suspense>}

      {/* ═══════════════ CREATE MODE ═══════════════ */}
      {studioMode === "create" && (
        <>
          {/* Section 1: Create */}
          <section className="py-6 border-b border-border">
            <div className="container mx-auto px-4">
              <div className="max-w-5xl mx-auto space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center text-xs font-bold text-accent">1</div>
                  <h2 className="text-lg font-semibold">Create</h2>
                  <span className="text-xs text-muted-foreground ml-1">Articles, plans & scripts</span>
                </div>
                <CreateToolbar
                  siteUrl={siteUrl} setSiteUrl={setSiteUrl}
                  analyzingSite={analyzingSite} publishingNext={publishingNext} isGenerating={isGenerating}
                  onAnalyzeSite={handleAnalyzeSite} onPublishNext={handlePublishNext}
                  onGenerateBlog={() => generateBlog.mutate()} onGenerateSuggestions={() => generateSuggestions.mutate()}
                  onWeeklyBatch={() => weeklyBatch.mutate()} onScanAndRespond={() => scanAndRespond.mutate()}
                  onEvaluateTrends={() => evaluateTrends.mutate()} onVideoScripts={() => setActiveTab("video-scripts")}
                  generateBlogPending={generateBlog.isPending} generateSuggestionsPending={generateSuggestions.isPending}
                  weeklyBatchPending={weeklyBatch.isPending} scanAndRespondPending={scanAndRespond.isPending}
                  evaluateTrendsPending={evaluateTrends.isPending}
                />
              </div>
            </div>
          </section>

          {/* Section 2: Optimize */}
          <Suspense fallback={<LazyFallback />}><OptimizeSection thumbnailScores={thumbnailScores} setThumbnailScores={setThumbnailScores} isGenerating={isGenerating} /></Suspense>

          <Suspense fallback={<LazyFallback />}><DistributeSectionEnhanced posts={posts} /></Suspense>

          {/* Section 4: Track */}
          <section className="py-6 border-b border-border bg-muted/20">
            <div className="container mx-auto px-4">
              <div className="max-w-5xl mx-auto">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">4</div>
                  <h2 className="text-lg font-semibold">Track</h2>
                </div>
              </div>
            </div>
            {!postsLoading && <Suspense fallback={<LazyFallback />}><ContentDashboard posts={posts} /></Suspense>}
          </section>

          {/* Content Tabs */}
          <section className="py-8 bg-dark-section text-dark-section-foreground">
            <div className="container mx-auto px-4">
              <div className="max-w-5xl mx-auto">
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <div className="mb-6 space-y-3">
                    {/* Phase 1: Strategy & Planning */}
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-accent/70 flex items-center gap-1.5 pl-1">
                        <span className="w-4 h-4 rounded-full bg-accent/20 flex items-center justify-center text-[9px] font-bold text-accent">1</span>
                        Strategy & Planning
                      </p>
                      <TabsList className="w-full justify-start">
                        <TabsTrigger value="content-plan"><CalendarDays className="w-3.5 h-3.5 mr-1" /> Plans</TabsTrigger>
                        <TabsTrigger value="trends"><TrendingUp className="w-3.5 h-3.5 mr-1" /> Trends</TabsTrigger>
                        <TabsTrigger value="scanner"><Search className="w-3.5 h-3.5 mr-1" /> Scanner</TabsTrigger>
                        <TabsTrigger value="suggestions"><Lightbulb className="w-3.5 h-3.5 mr-1" /> Ideas ({suggestionTasks.length})</TabsTrigger>
                        <TabsTrigger value="calendar"><CalendarDays className="w-3.5 h-3.5 mr-1" /> Calendar</TabsTrigger>
                      </TabsList>
                    </div>

                    {/* Phase 2: Create & Generate */}
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-primary/70 flex items-center gap-1.5 pl-1">
                        <span className="w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center text-[9px] font-bold text-primary">2</span>
                        Create & Generate
                      </p>
                      <TabsList className="w-full justify-start">
                        <TabsTrigger value="posts"><FileText className="w-3.5 h-3.5 mr-1" /> Drafts ({drafts.length})</TabsTrigger>
                        <TabsTrigger value="published"><CheckCircle className="w-3.5 h-3.5 mr-1" /> Published ({published.length})</TabsTrigger>
                        <TabsTrigger value="headlines"><Type className="w-3.5 h-3.5 mr-1" /> Headlines</TabsTrigger>
                        <TabsTrigger value="video-scripts"><Clapperboard className="w-3.5 h-3.5 mr-1" /> Scripts</TabsTrigger>
                        
                        
                      </TabsList>
                    </div>

                    {/* Phase 3: Distribute & Repurpose */}
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-secondary/70 flex items-center gap-1.5 pl-1">
                        <span className="w-4 h-4 rounded-full bg-secondary/20 flex items-center justify-center text-[9px] font-bold text-secondary">3</span>
                        Distribute & Repurpose
                      </p>
                      <TabsList className="w-full justify-start">
                        <TabsTrigger value="social-creator"><Sparkles className="w-3.5 h-3.5 mr-1" /> Social Creator</TabsTrigger>
                        <TabsTrigger value="repurpose"><RefreshCw className="w-3.5 h-3.5 mr-1" /> Repurpose</TabsTrigger>
                        <TabsTrigger value="social"><Globe2 className="w-3.5 h-3.5 mr-1" /> Social</TabsTrigger>
                        <TabsTrigger value="youtube-queue"><Youtube className="w-3.5 h-3.5 mr-1 text-red-500" /> YouTube</TabsTrigger>
                        <TabsTrigger value="syndication-queue"><Share2 className="w-3.5 h-3.5 mr-1" /> Syndicate ({unsyndicated.length})</TabsTrigger>
                      </TabsList>
                    </div>

                    {/* Phase 4: Measure & Optimize */}
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-green-600/70 flex items-center gap-1.5 pl-1">
                        <span className="w-4 h-4 rounded-full bg-green-600/20 flex items-center justify-center text-[9px] font-bold text-green-600">4</span>
                        Measure & Optimize
                      </p>
                      <TabsList className="w-full justify-start">
                        <TabsTrigger value="performance"><BarChart3 className="w-3.5 h-3.5 mr-1" /> Performance</TabsTrigger>
                        <TabsTrigger value="weekly-report"><LineChart className="w-3.5 h-3.5 mr-1" /> Weekly Report</TabsTrigger>
                        <TabsTrigger value="activity"><Clock className="w-3.5 h-3.5 mr-1" /> Activity</TabsTrigger>
                      </TabsList>
                    </div>
                  </div>

                  <div className="mb-4">
                    <Link to="/teleprompter">
                      <Button variant="outline" size="sm" className="border-accent/40 text-accent hover:bg-accent/10">
                        <MonitorPlay className="w-4 h-4 mr-1" /> Open Teleprompter
                      </Button>
                    </Link>
                  </div>

                  {/* Drafts */}
                  <TabsContent value="posts" className="space-y-4">
                    {drafts.length === 0 ? (
                      <Card className="border-dashed"><CardContent className="py-12 text-center text-muted-foreground"><p>No drafts. Click "Generate Article" to create one.</p></CardContent></Card>
                    ) : drafts.map((post: any) => (
                      <PostCard key={post.id} post={post} allPosts={posts} mode="draft" thumbnailScore={thumbnailScores[post.id]}
                        regeneratingPostId={regeneratingPostId} postingToMastodon={postingToMastodon} scriptLoading={false} scriptFromPostId={null}
                        onPublish={(id) => publishPost.mutate(id)} onDelete={(id) => deletePost.mutate(id)}
                        onRegenerateThumbnail={regenerateThumbnail} onPostToMastodon={handlePostToMastodon}
                        onGenerateScript={() => {}} />
                    ))}
                  </TabsContent>

                  {/* Published */}
                  <TabsContent value="published" className="space-y-4">
                    {published.length === 0 ? (
                      <Card className="border-dashed"><CardContent className="py-12 text-center text-muted-foreground"><p>No published posts yet.</p></CardContent></Card>
                    ) : published.map((post: any) => (
                      <PostCard key={post.id} post={post} allPosts={posts} mode="published" thumbnailScore={thumbnailScores[post.id]}
                        regeneratingPostId={regeneratingPostId} postingToMastodon={postingToMastodon} scriptLoading={false} scriptFromPostId={null}
                        onPublish={() => {}} onDelete={(id) => deletePost.mutate(id)}
                        onRegenerateThumbnail={regenerateThumbnail} onPostToMastodon={handlePostToMastodon}
                        onGenerateScript={() => {}} />
                    ))}
                  </TabsContent>

                  {/* NEW: Calendar */}
                  <TabsContent value="calendar">
                    <Suspense fallback={<LazyFallback />}><ContentCalendar posts={posts} onPublish={(id) => publishPost.mutate(id)} onSchedule={async (postId, date) => {
                      const { error } = await supabase.from("blog_posts").update({ scheduled_for: date, status: "draft" }).eq("id", postId);
                      if (error) { toast.error("Schedule failed"); return; }
                      toast.success("Post scheduled!");
                      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
                    }} /></Suspense>
                  </TabsContent>

                  {/* NEW: Performance Dashboard */}
                  <TabsContent value="performance">
                    <Suspense fallback={<LazyFallback />}><PerformanceDashboard /></Suspense>
                  </TabsContent>

                  {/* Weekly Content Report */}
                  <TabsContent value="weekly-report">
                    <Suspense fallback={<LazyFallback />}><WeeklyContentReport /></Suspense>
                  </TabsContent>

                  {/* NEW: Headlines */}
                  <TabsContent value="headlines">
                    <Suspense fallback={<LazyFallback />}><HeadlineGenerator /></Suspense>
                  </TabsContent>




                  {/* Social Content Creator */}
                  <TabsContent value="social-creator">
                    <Suspense fallback={<LazyFallback />}><SocialContentCreator /></Suspense>
                  </TabsContent>

                  {/* Social Scheduler */}
                  <TabsContent value="social">
                    <Suspense fallback={<LazyFallback />}><SocialScheduler /></Suspense>
                  </TabsContent>

                  {/* NEW: Repurpose */}
                  <TabsContent value="repurpose">
                    <Suspense fallback={<LazyFallback />}><ContentRepurposer posts={posts} /></Suspense>
                  </TabsContent>

                  {/* Video Scripts */}
                  <TabsContent value="video-scripts">
                    <Suspense fallback={<LazyFallback />}><VideoScriptsTab published={published} /></Suspense>
                  </TabsContent>


                  {/* Content Plan */}
                  <TabsContent value="content-plan">
                    <Suspense fallback={<LazyFallback />}><ContentPlanTab contentPlans={contentPlans} generatingPlanItem={generatingPlanItem} onGenerateFromPlanItem={handleGenerateFromPlanItem} /></Suspense>
                  </TabsContent>

                  {/* Trends */}
                  <TabsContent value="trends">
                    <Suspense fallback={<LazyFallback />}><TrendsTab trendResult={trendResult} isGenerating={isGenerating} onGenerateFromTrend={(p) => generateFromTrend.mutate(p)} generateFromTrendPending={generateFromTrend.isPending} /></Suspense>
                  </TabsContent>

                  {/* Scanner */}
                  <TabsContent value="scanner">
                    <Suspense fallback={<LazyFallback />}><ScannerTab scanResult={scanResult} /></Suspense>
                  </TabsContent>

                  {/* Suggestions */}
                  <TabsContent value="suggestions" className="space-y-3">
                    {suggestionTasks.length === 0 ? (
                      <Card className="border-dashed"><CardContent className="py-12 text-center text-muted-foreground"><p>No ideas yet. Click "Content Ideas" to generate suggestions.</p></CardContent></Card>
                    ) : suggestionTasks.map((task: any) => {
                      const suggestions = task.output_data?.suggestions || [];
                      return (
                        <Card key={task.id} className="border-2">
                          <CardHeader><CardTitle className="text-base flex items-center gap-2"><Lightbulb className="w-5 h-5 text-accent" />Content Suggestions</CardTitle></CardHeader>
                          <CardContent className="space-y-2">
                            {suggestions.map((s: any, i: number) => (
                              <div key={i} className="p-3 bg-muted/50 rounded-lg">
                                <p className="font-medium text-sm">{s.title}</p>
                                <p className="text-xs text-muted-foreground mt-1">{s.description}</p>
                                {s.keywords && <div className="flex gap-1 mt-1 flex-wrap">{s.keywords.map((k: string, j: number) => <Badge key={j} variant="outline" className="text-[10px]">{k}</Badge>)}</div>}
                              </div>
                            ))}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </TabsContent>

                  {/* YouTube Queue */}
                  <TabsContent value="youtube-queue">
                    <Suspense fallback={<LazyFallback />}><YouTubePublishQueue /></Suspense>
                  </TabsContent>

                  {/* Syndication Queue */}
                  <TabsContent value="syndication-queue">
                    <Suspense fallback={<LazyFallback />}>
                      <SyndicationStatusDashboard posts={posts} />
                      <div className="mt-4">
                        <SyndicationQueue posts={posts} />
                      </div>
                    </Suspense>
                  </TabsContent>

                  {/* Activity */}
                  <TabsContent value="activity" className="space-y-3">
                    {tasksLoading ? <Loader2 className="w-8 h-8 animate-spin mx-auto text-muted-foreground" /> : tasks.length === 0 ? (
                      <Card className="border-dashed"><CardContent className="py-12 text-center text-muted-foreground"><p>No activity yet.</p></CardContent></Card>
                    ) : tasks.map((task: any) => (
                      <div key={task.id} className="flex items-center gap-3 p-3 border rounded-lg">
                        {statusIcon(task.status)}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{task.task_type.replace("_", " ")}</p>
                          <p className="text-xs text-muted-foreground truncate">{task.error_message || (task.output_data?.title || task.status)}</p>
                        </div>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">{new Date(task.created_at).toLocaleString()}</span>
                      </div>
                    ))}
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </section>
          {/* Campaign Launchpad */}
          <section className="py-6 border-t border-border">
            <div className="container mx-auto px-4">
              <div className="max-w-6xl mx-auto">
                <div className="flex items-center gap-2 mb-4">
                  <Megaphone className="w-5 h-5 text-rose-400" />
                  <h2 className="text-lg font-semibold">Campaign Launchpad</h2>
                </div>
                <Suspense fallback={<LazyFallback />}><CampaignLaunchpad /></Suspense>
              </div>
            </div>
          </section>
        </>
      )}

      {/* ═══════════════ AUDIO & PODCAST MODE ═══════════════ */}
      {studioMode === "audio" && (
        <div className="space-y-6">
          <Suspense fallback={<LazyFallback />}><AudioStudioSection /></Suspense>
          <Suspense fallback={<LazyFallback />}><VideoReelsSection /></Suspense>
          <section className="py-2">
            <div className="container mx-auto px-4">
              <Suspense fallback={<LazyFallback />}><CreatifyHandoff /></Suspense>
            </div>
          </section>
          <Suspense fallback={<LazyFallback />}><BabyPodcastPipeline /></Suspense>
          <section className="py-6">
            <div className="container mx-auto px-4">
              <h2 className="font-heading text-xl font-bold mb-4 flex items-center gap-2"><Podcast className="w-5 h-5 text-orange-400" /> Podcast Management</h2>
              <Suspense fallback={<LazyFallback />}><PodcastAdmin /></Suspense>
            </div>
          </section>
        </div>
      )}

      {/* ═══════════════ DISTRIBUTE & OUTREACH MODE ═══════════════ */}
      {studioMode === "distribute" && (
        <div className="space-y-6">
          <Suspense fallback={<LazyFallback />}><DistributeSectionEnhanced posts={posts} /></Suspense>
          <section className="py-6 border-t border-border">
            <div className="container mx-auto px-4">
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-5 h-5 text-red-400" />
                <h2 className="text-lg font-semibold">Outreach Pipeline</h2>
              </div>
              <Suspense fallback={<LazyFallback />}><OutreachPipeline /></Suspense>
            </div>
          </section>
        </div>
      )}

      {/* ═══════════════ BRAND MODE ═══════════════ */}
      {studioMode === "brand" && (
        <div className="space-y-6">
          <section className="py-6">
            <div className="container mx-auto px-4">
              <div className="max-w-5xl mx-auto space-y-6">
                <Suspense fallback={<LazyFallback />}><BrandGuidelinesCard /></Suspense>
              </div>
            </div>
          </section>
          <section className="py-6 border-t border-border">
            <div className="container mx-auto px-4">
              <div className="max-w-5xl mx-auto space-y-6">
                <Suspense fallback={<LazyFallback />}><BrandVoiceControls /></Suspense>
              </div>
            </div>
          </section>
          <section className="py-6 border-t border-border">
            <div className="container mx-auto px-4">
              <div className="max-w-5xl mx-auto space-y-6">
                <Suspense fallback={<LazyFallback />}><BrandIntelligence /></Suspense>
              </div>
            </div>
          </section>
          <section className="py-6 border-t border-border">
            <div className="container mx-auto px-4">
              <div className="max-w-5xl mx-auto space-y-6">
                <Suspense fallback={<LazyFallback />}><MessagingPlaybook /></Suspense>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ═══════════════ SETTINGS MODE ═══════════════ */}
      {studioMode === "settings" && (
        <div className="space-y-6">
          <section className="py-6">
            <div className="container mx-auto px-4">
              <div className="max-w-5xl mx-auto">
                <Suspense fallback={<LazyFallback />}><SocialIntegrations /></Suspense>
              </div>
            </div>
          </section>
          <section className="py-6 border-t border-border">
            <div className="container mx-auto px-4">
              <div className="max-w-5xl mx-auto">
                <Suspense fallback={<LazyFallback />}><AIAutomations /></Suspense>
              </div>
            </div>
          </section>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default ContentAdmin;
