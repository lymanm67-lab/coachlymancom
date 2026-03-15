import { useState, useCallback, useRef, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bot, FileText, Sparkles, Send, Trash2, Eye, CheckCircle, Clock, AlertCircle, Loader2, Lightbulb, Search, Video, Share2, BookOpen, ExternalLink, Copy, TrendingUp, Flame, ArrowUpRight, Zap, ImageIcon, ChevronDown, Globe, CalendarDays, Target, BarChart3, Mail, FolderOpen, Clapperboard, Mic, MonitorPlay, Rocket, Megaphone, LayoutDashboard, ArrowRight, Play, PenTool, Radio, LineChart, Shield, Gauge } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ContentDashboard from "@/components/blog/ContentDashboard";
import { CampaignLaunchpad } from "@/components/campaign-launchpad/CampaignLaunchpad";
import { ContentCalendar } from "@/components/content-studio/ContentCalendar";
import { ScheduledPublisher } from "@/components/content-studio/ScheduledPublisher";
import { PerformanceDashboard } from "@/components/content-studio/PerformanceDashboard";
import { BrandVoiceControls } from "@/components/content-studio/BrandVoiceControls";
import { HeadlineGenerator } from "@/components/content-studio/HeadlineGenerator";
import { SocialScheduler } from "@/components/content-studio/SocialScheduler";
import { ContentRepurposer } from "@/components/content-studio/ContentRepurposer";
import { ContentGrader } from "@/components/content-studio/ContentGrader";
import { SEOAnalysisPanel } from "@/components/content-studio/SEOAnalysisPanel";

const ContentAdmin = () => {
  const queryClient = useQueryClient();
  const { checking, isAdmin } = useRequireAdmin();
  const [searchParams, setSearchParams] = useSearchParams();
  const [studioMode, setStudioMode] = useState(searchParams.get("mode") || "overview");
  const [activeTab, setActiveTab] = useState("posts");
  const [scanResult, setScanResult] = useState<any>(null);
  const [trendResult, setTrendResult] = useState<any>(null);
  const [thumbnailScores, setThumbnailScores] = useState<Record<string, any>>({});
  const [batchImageResults, setBatchImageResults] = useState<any[]>([]);
  const [batchProgress, setBatchProgress] = useState<{ running: boolean; completed: number; remaining: number; totalEligible: number }>({
    running: false, completed: 0, remaining: 0, totalEligible: 0,
  });
  const batchAbortRef = useRef(false);
  const [regeneratingPostId, setRegeneratingPostId] = useState<string | null>(null);
  const [postingToMastodon, setPostingToMastodon] = useState<string | null>(null);
  const [siteUrl, setSiteUrl] = useState("https://www.coachlyman.com");
  const [contentPlans, setContentPlans] = useState<any[]>([]);
  const [analyzingSite, setAnalyzingSite] = useState(false);
  const [generatingPlanItem, setGeneratingPlanItem] = useState<number | null>(null);
  const [publishingNext, setPublishingNext] = useState(false);
  // Bulk syndication state
  const [bulkSyndicating, setBulkSyndicating] = useState(false);
  const [bulkSyncProgress, setBulkSyncProgress] = useState<{ completed: number; failed: number; total: number }>({ completed: 0, failed: 0, total: 0 });
  const bulkSyncAbortRef = useRef(false);
  // Video script state
  const [scriptTopic, setScriptTopic] = useState("");
  const [scriptNiche, setScriptNiche] = useState("Focused Driven Lifestyle Coaching");
  const [scriptResult, setScriptResult] = useState<any>(null);
  const [scriptLoading, setScriptLoading] = useState(false);
  const [scriptFromPostId, setScriptFromPostId] = useState<string | null>(null);
  const { data: posts = [], isLoading: postsLoading } = useQuery({
    queryKey: ["admin-blog-posts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ["ai-tasks"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ai_content_tasks")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data;
    },
  });

  // Fetch content plans
  useEffect(() => {
    const fetchPlans = async () => {
      const { data, error } = await supabase.functions.invoke("seo-content-engine", {
        body: { action: "get_plans" },
      });
      if (!error && data?.plans) setContentPlans(data.plans);
    };
    if (isAdmin) fetchPlans();
  }, [isAdmin]);

  const handleAnalyzeSite = async () => {
    if (!siteUrl) return;
    setAnalyzingSite(true);
    try {
      const { data, error } = await supabase.functions.invoke("seo-content-engine", {
        body: { action: "analyze_site", site_url: siteUrl },
      });
      if (error) throw error;
      toast.success("30-day content plan created!");
      setContentPlans((prev) => [data.plan, ...prev]);
      setActiveTab("content-plan");
    } catch (err) {
      toast.error("Analysis failed: " + (err as Error).message);
    } finally {
      setAnalyzingSite(false);
    }
  };

  const handleGenerateFromPlanItem = async (planId: string, item: any) => {
    setGeneratingPlanItem(item.day);
    try {
      const { data, error } = await supabase.functions.invoke("seo-content-engine", {
        body: { action: "generate_from_plan", plan_id: planId, plan_item: item },
      });
      if (error) throw error;
      toast.success(`Article "${data.post?.title}" published!`);
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
      // Refresh plans
      const { data: planData } = await supabase.functions.invoke("seo-content-engine", {
        body: { action: "get_plans" },
      });
      if (planData?.plans) setContentPlans(planData.plans);
    } catch (err) {
      toast.error("Generation failed: " + (err as Error).message);
    } finally {
      setGeneratingPlanItem(null);
    }
  };

  const handlePublishNext = async () => {
    setPublishingNext(true);
    try {
      const { data, error } = await supabase.functions.invoke("seo-content-engine", {
        body: { action: "publish_next" },
      });
      if (error) throw error;
      if (data.post) {
        toast.success(`Published: "${data.post.title}" (${data.remaining} remaining)`);
        queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
        const { data: planData } = await supabase.functions.invoke("seo-content-engine", {
          body: { action: "get_plans" },
        });
        if (planData?.plans) setContentPlans(planData.plans);
      } else {
        toast.info(data.message || "No pending articles");
      }
    } catch (err) {
      toast.error("Publish failed: " + (err as Error).message);
    } finally {
      setPublishingNext(false);
    }
  };


  const generateBlog = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("ai-blog-worker", {
        body: { action: "generate_blog" },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast.success(`Blog post "${data.post?.title}" generated!`);
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
      queryClient.invalidateQueries({ queryKey: ["ai-tasks"] });
    },
    onError: (err) => toast.error("Failed to generate: " + (err as Error).message),
  });

  const generateSuggestions = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("ai-blog-worker", {
        body: { action: "generate_suggestions" },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success("Content suggestions generated!");
      queryClient.invalidateQueries({ queryKey: ["ai-tasks"] });
    },
    onError: (err) => toast.error("Failed: " + (err as Error).message),
  });

  const weeklyBatch = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("ai-blog-worker", {
        body: { action: "weekly_batch" },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast.success(`Weekly batch complete! Post: "${data.post?.title}"`);
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
      queryClient.invalidateQueries({ queryKey: ["ai-tasks"] });
    },
    onError: (err) => toast.error("Batch failed: " + (err as Error).message),
  });

  const scanAndRespond = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("content-scanner", {
        body: { action: "scan_and_respond", output_types: ["blog", "video_script", "social", "medium"] },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast.success("Content scan complete! Response content generated.");
      setScanResult(data);
      setActiveTab("scanner");
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
      queryClient.invalidateQueries({ queryKey: ["ai-tasks"] });
    },
    onError: (err) => toast.error("Scan failed: " + (err as Error).message),
  });

  const evaluateTrends = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("content-scanner", {
        body: { action: "evaluate_trends" },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast.success("Trend evaluation complete!");
      setTrendResult(data);
      setActiveTab("trends");
      queryClient.invalidateQueries({ queryKey: ["ai-tasks"] });
    },
    onError: (err) => toast.error("Trend evaluation failed: " + (err as Error).message),
  });

  const generateFromTrend = useMutation({
    mutationFn: async ({ topic, angle, category }: { topic: string; angle: string; category?: string }) => {
      const { data, error } = await supabase.functions.invoke("ai-blog-worker", {
        body: { action: "generate_blog", trend_topic: topic, trend_angle: angle, category: category || "Sacred Greeks" },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      toast.success(`Blog post "${data.post?.title}" generated from trend!`);
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
      queryClient.invalidateQueries({ queryKey: ["ai-tasks"] });
      setActiveTab("posts");
    },
    onError: (err) => toast.error("Failed to generate from trend: " + (err as Error).message),
  });

  const scoreThumbnails = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("ai-blog-worker", {
        body: { action: "score_thumbnails" },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      const scoreMap: Record<string, any> = {};
      data.scores?.forEach((s: any) => { scoreMap[s.post_id] = s; });
      setThumbnailScores(scoreMap);
      toast.success(`Scored ${data.scores?.length || 0} thumbnails!`);
    },
    onError: (err) => toast.error("Thumbnail scoring failed: " + (err as Error).message),
  });

  const regenerateThumbnail = useCallback(async (postId: string, quality: "fast" | "high" = "fast") => {
    setRegeneratingPostId(postId);
    try {
      const { data, error } = await supabase.functions.invoke("generate-blog-thumbnails", {
        body: { post_ids: [postId], quality, limit: 1, offset: 0, only_unsplash: false },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      const result = data.results?.[0];
      if (result?.status === "success") {
        toast.success(`Thumbnail regenerated for "${result.title}"`);
        queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
        queryClient.invalidateQueries({ queryKey: ["blog-posts"] });
      } else {
        toast.error(`Failed: ${result?.error || "Unknown error"}`);
      }
    } catch (err) {
      toast.error("Regeneration failed: " + (err as Error).message);
    } finally {
      setRegeneratingPostId(null);
    }
  }, [queryClient]);

  const runTestThumbnails = useCallback(async (quality: "fast" | "high" = "fast") => {
    batchAbortRef.current = false;
    setBatchImageResults([]);
    setBatchProgress({ running: true, completed: 0, remaining: 0, totalEligible: 0 });

    try {
      const { data, error } = await supabase.functions.invoke("generate-blog-thumbnails", {
        body: { quality, limit: 3, offset: 0, only_unsplash: true },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      const results = data.results || [];
      setBatchImageResults(results);
      const succeeded = results.filter((r: any) => r.status === "success").length;
      const failed = results.filter((r: any) => r.status === "failed").length;
      setBatchProgress({ running: false, completed: succeeded, remaining: data.summary?.remaining || 0, totalEligible: data.summary?.totalEligible || 0 });
      toast.success(`Test complete: ${succeeded} generated, ${failed} failed`);
    } catch (err) {
      toast.error("Test failed: " + (err as Error).message);
    } finally {
      setBatchProgress((prev) => ({ ...prev, running: false }));
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
      queryClient.invalidateQueries({ queryKey: ["blog-posts"] });
    }
  }, [queryClient]);

  const runBatchThumbnails = useCallback(async (quality: "fast" | "high" = "fast") => {
    batchAbortRef.current = false;
    setBatchImageResults([]);
    setBatchProgress({ running: true, completed: 0, remaining: 0, totalEligible: 0 });

    let offset = 0;
    const batchSize = 4;
    let allResults: any[] = [];

    try {
      while (true) {
        if (batchAbortRef.current) {
          toast.info("Batch generation stopped.");
          break;
        }

        const { data, error } = await supabase.functions.invoke("generate-blog-thumbnails", {
          body: { quality, limit: batchSize, offset, only_unsplash: true },
        });

        if (error) throw error;
        if (data?.error) throw new Error(data.error);

        const batchResults = data.results || [];
        allResults = [...allResults, ...batchResults];
        setBatchImageResults([...allResults]);

        const succeeded = allResults.filter((r: any) => r.status === "success").length;
        const remaining = data.summary?.remaining || 0;
        const totalEligible = data.summary?.totalEligible || 0;

        setBatchProgress({ running: true, completed: succeeded, remaining, totalEligible });

        toast.success(`Batch ${Math.ceil(offset / batchSize) + 1}: ${data.summary?.succeeded || 0} generated`);

        if (data.done || batchResults.length === 0 || remaining === 0) {
          break;
        }

        offset = data.summary?.nextOffset || (offset + batchSize);

        // Brief pause between batches
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    } catch (err) {
      toast.error("Thumbnail generation failed: " + (err as Error).message);
    } finally {
      setBatchProgress((prev) => ({ ...prev, running: false }));
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
      queryClient.invalidateQueries({ queryKey: ["blog-posts"] });

      const succeeded = allResults.filter((r: any) => r.status === "success").length;
      const failed = allResults.filter((r: any) => r.status === "failed").length;
      if (allResults.length > 0) {
        toast.success(`All done! ${succeeded} thumbnails generated, ${failed} failed.`);
      }
    }
  }, [queryClient]);

  const publishPost = useMutation({
    mutationFn: async (postId: string) => {
      const { error } = await supabase
        .from("blog_posts")
        .update({ status: "published", published_at: new Date().toISOString() })
        .eq("id", postId);
      if (error) throw error;
      // Auto-syndicate to Mastodon
      try {
        const { error: mastoErr } = await supabase.functions.invoke("post-to-mastodon", { body: { post_id: postId } });
        if (!mastoErr) {
          console.log("Auto-syndicated to Mastodon");
        }
      } catch (e) {
        console.error("Auto-syndicate to Mastodon failed:", e);
      }
    },
    onSuccess: () => {
      toast.success("Post published & syndicated to Mastodon!");
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
    },
  });

  const deletePost = useMutation({
    mutationFn: async (postId: string) => {
      const { error } = await supabase.from("blog_posts").delete().eq("id", postId);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Post deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
    },
  });

  const handlePostToMastodon = async (postId: string) => {
    setPostingToMastodon(postId);
    try {
      const { data, error } = await supabase.functions.invoke("post-to-mastodon", {
        body: { post_id: postId },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast.success("Posted to Mastodon!", {
        description: data?.url ? "View your toot" : undefined,
        action: data?.url ? { label: "Open", onClick: () => window.open(data.url, "_blank") } : undefined,
      });
    } catch (err) {
      toast.error("Mastodon post failed: " + (err as Error).message);
    } finally {
      setPostingToMastodon(null);
    }
  };

  const handleBulkSyndicateToMastodon = useCallback(async () => {
    const unsyndicated = posts.filter(
      (p: any) => p.status === "published" && !((p.syndicated_to as string[]) || []).includes("Mastodon")
    );
    if (unsyndicated.length === 0) {
      toast.info("All published posts are already syndicated to Mastodon!");
      return;
    }
    bulkSyncAbortRef.current = false;
    setBulkSyndicating(true);
    setBulkSyncProgress({ completed: 0, failed: 0, total: unsyndicated.length });

    let completed = 0;
    let failed = 0;

    for (const post of unsyndicated) {
      if (bulkSyncAbortRef.current) {
        toast.info("Bulk syndication stopped.");
        break;
      }
      try {
        const { data, error } = await supabase.functions.invoke("post-to-mastodon", {
          body: { post_id: post.id },
        });
        if (error || data?.error) throw new Error(data?.error || error?.message);
        completed++;
      } catch {
        failed++;
      }
      setBulkSyncProgress({ completed, failed, total: unsyndicated.length });
      // 5-second delay between posts to respect Mastodon rate limits
      if (!bulkSyncAbortRef.current) {
        await new Promise((resolve) => setTimeout(resolve, 5000));
      }
    }

    setBulkSyndicating(false);
    queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
    toast.success(`Bulk syndication complete: ${completed} posted, ${failed} failed`);
  }, [posts, queryClient]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  const statusIcon = (status: string) => {
    switch (status) {
      case "published": return <CheckCircle className="w-4 h-4 text-emerald-600" />;
      case "draft": return <Clock className="w-4 h-4 text-amber-500" />;
      case "failed": return <AlertCircle className="w-4 h-4 text-destructive" />;
      case "processing": return <Loader2 className="w-4 h-4 text-primary animate-spin" />;
      case "completed": return <CheckCircle className="w-4 h-4 text-emerald-600" />;
      default: return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const nicheColor = (category: string) => {
    switch (category) {
      case "Sacred Greeks": return "border-l-4 border-l-primary";
      case "Focused Driven Compliance": return "border-l-4 border-l-secondary";
      case "Focused Driven Lifestyle Coaching": return "border-l-4 border-l-accent";
      case "Faith & Identity": return "border-l-4 border-l-primary/60";
      case "Personal Growth": return "border-l-4 border-l-emerald-500";
      case "Focus & Productivity": return "border-l-4 border-l-blue-500";
      default: return "border-l-4 border-l-muted-foreground/30";
    }
  };

  const nicheBadgeClass = (category: string) => {
    switch (category) {
      case "Sacred Greeks": return "bg-primary/15 text-primary border-primary/30";
      case "Focused Driven Compliance": return "bg-secondary/15 text-secondary border-secondary/30";
      case "Focused Driven Lifestyle Coaching": return "bg-accent/15 text-accent border-accent/30";
      case "Faith & Identity": return "bg-primary/10 text-primary/80 border-primary/20";
      case "Personal Growth": return "bg-emerald-500/15 text-emerald-700 border-emerald-500/30";
      case "Focus & Productivity": return "bg-blue-500/15 text-blue-700 border-blue-500/30";
      default: return "";
    }
  };

  const drafts = posts.filter((p: any) => p.status === "draft");
  const published = posts.filter((p: any) => p.status === "published");
  const unsyndicated = published.filter((p: any) => {
    const platforms = (p.syndicated_to as string[]) || [];
    return platforms.length < 5; // Not on all 5: Mastodon, Medium, LinkedIn, Substack, Vocal
  });
  const suggestionTasks = tasks.filter((t: any) => t.task_type === "content_suggestion" && t.status === "completed");

  const isGenerating = generateBlog.isPending || generateSuggestions.isPending || weeklyBatch.isPending || scanAndRespond.isPending || evaluateTrends.isPending || generateFromTrend.isPending || scoreThumbnails.isPending || batchProgress.running;

  const handleGenerateScript = async (mode: "standalone" | "blog_to_script", postId?: string) => {
    setScriptLoading(true);
    try {
      const body: any = { action: mode };
      if (mode === "standalone") {
        if (!scriptTopic.trim()) { toast.error("Enter a topic first"); setScriptLoading(false); return; }
        body.topic = scriptTopic;
        body.niche = scriptNiche;
      } else {
        body.post_id = postId;
      }
      const { data, error } = await supabase.functions.invoke("video-script-generator", { body });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setScriptResult(data);
      setActiveTab("video-scripts");
      toast.success("Video script generated!");
    } catch (err) {
      toast.error("Script generation failed: " + (err as Error).message);
    } finally {
      setScriptLoading(false);
      setScriptFromPostId(null);
    }
  };

  if (checking || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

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
            <p className="text-muted-foreground">Create → Campaign → Record → Distribute → Track</p>

            {/* Studio Mode Switcher */}
            <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-1">
              {[
                { id: "overview", label: "Overview", icon: LayoutDashboard, desc: "Studio Guide" },
                { id: "create", label: "Create", icon: FileText, desc: "Articles, SEO & Scripts" },
                { id: "campaign", label: "Campaign", icon: Megaphone, desc: "Ad Launch Pad & Simulator" },
                { id: "record", label: "Record", icon: MonitorPlay, desc: "Teleprompter & Video" },
                { id: "distribute", label: "Distribute", icon: Share2, desc: "Email & Syndication" },
                { id: "track", label: "Track", icon: BarChart3, desc: "Analytics & Performance" },
              ].map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => setStudioMode(mode.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all shrink-0 ${studioMode === mode.id ? 'bg-primary text-primary-foreground shadow-md' : 'bg-muted/50 hover:bg-muted text-muted-foreground'}`}
                >
                  <mode.icon className="w-4 h-4" />
                  <span>{mode.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ OVERVIEW MODE ═══════════════ */}
      {studioMode === "overview" && (
        <section className="py-8 bg-dark-section text-dark-section-foreground">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto space-y-8">

              {/* Welcome */}
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold">Welcome to the AI Content Studio</h2>
                <p className="text-muted-foreground max-w-2xl mx-auto text-sm">
                  Your complete creative command center for content creation, campaign building, video production, and distribution — all powered by AI. Follow the workflow below or jump directly to any section.
                </p>
              </div>

              {/* Step Sequence */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { step: 1, title: "Pick a Studio", desc: "Choose where to start — Create content, build Campaigns, or Record videos", color: "border-accent/30 bg-accent/5", numColor: "bg-accent text-accent-foreground", mode: "create" as const },
                  { step: 2, title: "Build & Preview", desc: "Use AI tools to generate, refine, and preview your work in real-time", color: "border-primary/30 bg-primary/5", numColor: "bg-primary text-primary-foreground", mode: "campaign" as const },
                  { step: 3, title: "Launch & Track", desc: "Distribute across channels and monitor performance with analytics", color: "border-green-500/30 bg-green-500/5", numColor: "bg-green-600 text-white", mode: "distribute" as const },
                ].map((s) => (
                  <div
                    key={s.step}
                    className={`relative p-4 rounded-lg border ${s.color} cursor-pointer hover:scale-[1.02] transition-transform`}
                    onClick={() => setStudioMode(s.mode)}
                  >
                    <div className={`absolute -top-3 left-4 w-6 h-6 rounded-full ${s.numColor} flex items-center justify-center text-xs font-bold`}>
                      {s.step}
                    </div>
                    <p className="font-semibold text-sm mt-1">{s.title}</p>
                    <p className="text-[11px] text-muted-foreground mt-1">{s.desc}</p>
                  </div>
                ))}
              </div>

              {/* Workflow Pipeline */}
              <div className="flex items-center justify-center gap-1 flex-wrap">
                {[
                  { label: "Create", icon: PenTool, color: "bg-accent/15 text-accent border-accent/30 hover:bg-accent/25", mode: "create" },
                  { label: "Campaign", icon: Megaphone, color: "bg-primary/15 text-primary border-primary/30 hover:bg-primary/25", mode: "campaign" },
                  { label: "Record", icon: Play, color: "bg-secondary/15 text-secondary border-secondary/30 hover:bg-secondary/25", mode: "record" },
                  { label: "Distribute", icon: Radio, color: "bg-blue-500/15 text-blue-600 border-blue-500/30 hover:bg-blue-500/25", mode: "distribute" },
                  { label: "Track", icon: LineChart, color: "bg-green-500/15 text-green-600 border-green-500/30 hover:bg-green-500/25", mode: "track" },
                ].map((step, i) => (
                  <div key={step.label} className="flex items-center gap-1">
                    <Badge
                      variant="outline"
                      className={`gap-1.5 px-3 py-1.5 text-xs cursor-pointer transition-colors ${step.color}`}
                      onClick={() => setStudioMode(step.mode)}
                    >
                      <step.icon className="w-3.5 h-3.5" />
                      {step.label}
                    </Badge>
                    {i < 4 && <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />}
                  </div>
                ))}
              </div>

              {/* Quick Tips */}
              <Card className="border-dashed">
                <CardContent className="pt-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Lightbulb className="w-5 h-5 text-primary" />
                    <span className="font-semibold text-sm">Getting Started Tips</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] text-muted-foreground">
                    <div className="p-2.5 rounded bg-primary/10 border border-primary/20 space-y-1">
                      <p className="font-medium text-foreground text-xs">🎯 New to campaigns?</p>
                      <p>Start with Campaign → choose "Practice Mode" → pick a Beginner scenario template. You'll learn how real ad platforms work without spending a cent.</p>
                    </div>
                    <div className="p-2.5 rounded bg-accent/10 border border-accent/20 space-y-1">
                      <p className="font-medium text-foreground text-xs">📝 Want content fast?</p>
                      <p>Go to Create → click "Generate Article" for an instant AI-written, SEO-optimized blog post. Or use "30-Day Plan" for a full content strategy.</p>
                    </div>
                    <div className="p-2.5 rounded bg-secondary/10 border border-secondary/20 space-y-1">
                      <p className="font-medium text-foreground text-xs">🎥 Recording a video?</p>
                      <p>Generate a video script in Create, then hop to Record → Teleprompter. Your script auto-loads and scrolls while you record with webcam overlay.</p>
                    </div>
                    <div className="p-2.5 rounded bg-green-500/10 border border-green-500/20 space-y-1">
                      <p className="font-medium text-foreground text-xs">📊 Ready to launch ads?</p>
                      <p>Complete the Campaign Launch Pad, hit "Export Build Sheet", and use the CSV to set up your real campaign in Meta/Google/LinkedIn Ads Manager.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-accent/20">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-accent/15">
                      <PenTool className="w-4 h-4 text-accent" />
                    </div>
                    Create Content
                  </CardTitle>
                  <CardDescription>Generate SEO-optimized articles, video scripts, and content plans</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {[
                      { title: "SEO Content Engine", desc: "Analyze any site and auto-generate a 30-day keyword-targeted content plan with AI articles (1,500–3,000+ words)", icon: Globe, badge: "Automated" },
                      { title: "Generate Article", desc: "One-click AI article generation across your 3 niches: Sacred Greeks, Compliance, or Lifestyle Coaching", icon: FileText, badge: "AI" },
                      { title: "Content Ideas", desc: "Get AI-suggested topics based on trending keywords, audience gaps, and competitor analysis", icon: Lightbulb, badge: "AI" },
                      { title: "Scan & Respond", desc: "Scan the web for relevant industry conversations and auto-generate response content", icon: Search, badge: "AI" },
                      { title: "Trend Evaluator", desc: "Discover trending topics in your niches and generate timely content to ride the wave", icon: TrendingUp, badge: "AI" },
                      { title: "Video Scripts", desc: "Generate teleprompter-ready scripts from topics or convert existing blog posts into video scripts", icon: Clapperboard, badge: "AI" },
                    ].map(item => (
                      <div key={item.title} className="p-3 rounded-lg border bg-muted/30 space-y-1.5 hover:border-accent/40 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <item.icon className="w-4 h-4 text-accent" />
                            <span className="text-sm font-medium">{item.title}</span>
                          </div>
                          <Badge variant="secondary" className="text-[9px] h-4">{item.badge}</Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                  <Button className="mt-4 bg-accent hover:bg-accent/90" size="sm" onClick={() => setStudioMode("create")}>
                    <PenTool className="w-3.5 h-3.5 mr-1.5" /> Open Create Studio <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </Button>
                </CardContent>
              </Card>

              {/* ── CREATE CAMPAIGNS ── */}
              <Card className="border-primary/20">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-primary/15">
                      <Megaphone className="w-4 h-4 text-primary" />
                    </div>
                    Create Campaigns
                  </CardTitle>
                  <CardDescription>Build, simulate, and export ad campaigns for Meta, Google, and LinkedIn</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {[
                      { title: "AI Campaign Launch Pad", desc: "14-section guided workflow: Strategy → Audience → Messaging → Creative → Budget → Simulator → Launch", icon: Rocket, badge: "Full Suite" },
                      { title: "Ad Simulator", desc: "Practice building real campaigns in a risk-free environment. Choose from 11 pre-built scenarios across 3 platforms", icon: Gauge, badge: "Simulator" },
                      { title: "Live Ad Preview", desc: "See exactly how your ads will look on Facebook Feed, Google Search, or LinkedIn Feed — updates in real-time", icon: Eye, badge: "Preview" },
                      { title: "Campaign Scorecard", desc: "Field-by-field grading (A–F) with warnings, strengths, and actionable recommendations to improve before launching", icon: Shield, badge: "Scoring" },
                      { title: "Exportable Build Sheets", desc: "Download complete campaign setups as CSV or JSON — take directly into the real ad platform and start running", icon: ExternalLink, badge: "Export" },
                      { title: "Scenario Templates", desc: "Pre-built practice campaigns: webinar funnels, retargeting, B2B lead gen, high-ticket calls, and more", icon: BookOpen, badge: "Templates" },
                    ].map(item => (
                      <div key={item.title} className="p-3 rounded-lg border bg-muted/30 space-y-1.5 hover:border-primary/40 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <item.icon className="w-4 h-4 text-primary" />
                            <span className="text-sm font-medium">{item.title}</span>
                          </div>
                          <Badge variant="secondary" className="text-[9px] h-4">{item.badge}</Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                  <Button className="mt-4" size="sm" onClick={() => setStudioMode("campaign")}>
                    <Megaphone className="w-3.5 h-3.5 mr-1.5" /> Open Campaign Studio <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </Button>
                </CardContent>
              </Card>

              {/* ── RECORD & PRODUCE ── */}
              <Card className="border-secondary/20">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-secondary/15">
                      <Play className="w-4 h-4 text-secondary" />
                    </div>
                    Record & Produce
                  </CardTitle>
                  <CardDescription>Video production, AI voice, image generation, and teleprompter tools</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { title: "Teleprompter Suite", desc: "Scrolling scripts with webcam overlay, recording, and AI eye-gaze correction for professional talking-head videos", icon: MonitorPlay, badge: "Production" },
                      { title: "Video Generator", desc: "AI-powered video creation from text prompts — generate promotional clips, explainers, and social content", icon: Video, badge: "AI" },
                      { title: "Image Generator", desc: "Create AI thumbnails, ad creatives, social graphics, and branded visual assets for any platform", icon: ImageIcon, badge: "AI" },
                      { title: "Text to Speech", desc: "Convert scripts to professional AI voiceovers with multiple voice options for videos and podcasts", icon: Mic, badge: "AI" },
                    ].map(item => (
                      <div key={item.title} className="p-3 rounded-lg border bg-muted/30 space-y-1.5 hover:border-secondary/40 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <item.icon className="w-4 h-4 text-secondary" />
                            <span className="text-sm font-medium">{item.title}</span>
                          </div>
                          <Badge variant="secondary" className="text-[9px] h-4">{item.badge}</Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                  <Button variant="secondary" className="mt-4" size="sm" onClick={() => setStudioMode("record")}>
                    <Play className="w-3.5 h-3.5 mr-1.5" /> Open Production Studio <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </Button>
                </CardContent>
              </Card>

              {/* ── DISTRIBUTE ── */}
              <Card className="border-blue-500/20">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-blue-500/15">
                      <Radio className="w-4 h-4 text-blue-600" />
                    </div>
                    Distribute
                  </CardTitle>
                  <CardDescription>Broadcast, syndicate, and amplify your content across channels</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { title: "Broadcast Center", desc: "Email campaigns, drip sequences, and contact segmentation — send targeted messages to your audience", icon: Mail, badge: "Email" },
                      { title: "Content Syndication", desc: "One-click publish to Mastodon, Medium, LinkedIn, Substack, and Vocal Media from a single dashboard", icon: Share2, badge: "Multi-Platform" },
                      { title: "Media Gallery", desc: "Centralized asset management for all images, videos, and files used across your content", icon: FolderOpen, badge: "Assets" },
                      { title: "Bulk Syndication", desc: "Batch-syndicate all unsyndicated published posts across platforms in one operation", icon: Zap, badge: "Automation" },
                    ].map(item => (
                      <div key={item.title} className="p-3 rounded-lg border bg-muted/30 space-y-1.5 hover:border-blue-500/40 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <item.icon className="w-4 h-4 text-blue-600" />
                            <span className="text-sm font-medium">{item.title}</span>
                          </div>
                          <Badge variant="secondary" className="text-[9px] h-4">{item.badge}</Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                  <Button variant="outline" className="mt-4 border-blue-500/30 text-blue-600 hover:bg-blue-500/10" size="sm" onClick={() => setStudioMode("distribute")}>
                    <Radio className="w-3.5 h-3.5 mr-1.5" /> Open Distribution Hub <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </Button>
                </CardContent>
              </Card>

              {/* ── TRACK & ANALYZE ── */}
              <Card className="border-green-500/20">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <div className="p-1.5 rounded-lg bg-green-500/15">
                      <LineChart className="w-4 h-4 text-green-600" />
                    </div>
                    Track & Analyze
                  </CardTitle>
                  <CardDescription>Monitor content performance, engagement, and optimization opportunities</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { title: "Content Dashboard", desc: "Publishing volume, read-time estimates, virality scores, and engagement-by-niche comparisons", icon: BarChart3, badge: "Analytics" },
                      { title: "Thumbnail Scoring", desc: "AI evaluates every thumbnail for click-worthiness and suggests improvements", icon: Eye, badge: "AI" },
                      { title: "Niche Performance", desc: "Compare Sacred Greeks vs. Compliance vs. Lifestyle Coaching content effectiveness side-by-side", icon: Target, badge: "Insights" },
                      { title: "SEO Tracking", desc: "Monitor keyword rankings, backlink progress, and content indexing status across all published articles", icon: Search, badge: "SEO" },
                    ].map(item => (
                      <div key={item.title} className="p-3 rounded-lg border bg-muted/30 space-y-1.5 hover:border-green-500/40 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <item.icon className="w-4 h-4 text-green-600" />
                            <span className="text-sm font-medium">{item.title}</span>
                          </div>
                          <Badge variant="secondary" className="text-[9px] h-4">{item.badge}</Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                  <Button variant="outline" className="mt-4 border-green-500/30 text-green-600 hover:bg-green-500/10" size="sm" onClick={() => setStudioMode("track")}>
                    <LineChart className="w-3.5 h-3.5 mr-1.5" /> Open Analytics <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  </Button>
                </CardContent>
              </Card>


            </div>
          </div>
        </section>
      )}

      {/* ═══════════════ CAMPAIGN MODE ═══════════════ */}
      {studioMode === "campaign" && (
        <section className="py-6 bg-dark-section text-dark-section-foreground">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <CampaignLaunchpad />
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════ RECORD MODE ═══════════════ */}
      {studioMode === "record" && (
        <section className="py-6 bg-dark-section text-dark-section-foreground">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto space-y-6">
              <div className="flex items-center gap-2 mb-2">
                <MonitorPlay className="w-6 h-6 text-accent" />
                <h2 className="text-xl font-semibold">Video Production</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="border-accent/30 bg-accent/5">
                  <CardContent className="py-6 flex flex-col items-center text-center gap-3">
                    <MonitorPlay className="w-10 h-10 text-accent" />
                    <div>
                      <p className="font-semibold">Teleprompter Suite</p>
                      <p className="text-sm text-muted-foreground">Scrolling scripts, webcam overlay, recording & AI eye-gaze correction</p>
                    </div>
                    <Button className="bg-accent hover:bg-accent/90" asChild>
                      <Link to="/teleprompter"><MonitorPlay className="w-4 h-4 mr-2" /> Launch Teleprompter</Link>
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="py-6 flex flex-col items-center text-center gap-3">
                    <Video className="w-10 h-10 text-primary" />
                    <div>
                      <p className="font-semibold">Video Generator</p>
                      <p className="text-sm text-muted-foreground">AI-powered video creation from text prompts</p>
                    </div>
                    <Button variant="outline" asChild>
                      <Link to="/video-generator"><Video className="w-4 h-4 mr-2" /> Open Generator</Link>
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="py-6 flex flex-col items-center text-center gap-3">
                    <ImageIcon className="w-10 h-10 text-secondary" />
                    <div>
                      <p className="font-semibold">Image Generator</p>
                      <p className="text-sm text-muted-foreground">AI thumbnail & creative asset generation</p>
                    </div>
                    <Button variant="outline" asChild>
                      <Link to="/image-generator"><ImageIcon className="w-4 h-4 mr-2" /> Open Generator</Link>
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="py-6 flex flex-col items-center text-center gap-3">
                    <Mic className="w-10 h-10 text-muted-foreground" />
                    <div>
                      <p className="font-semibold">Text to Speech</p>
                      <p className="text-sm text-muted-foreground">Convert scripts to professional voiceovers</p>
                    </div>
                    <Button variant="outline" asChild>
                      <Link to="/tts-demo"><Mic className="w-4 h-4 mr-2" /> Open TTS</Link>
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════ CREATE MODE — original sections ═══════════════ */}
      {studioMode === "create" && (
      <>
      {/* ═══════════════ 1. CREATE ═══════════════ */}
      <section className="py-6 border-b border-dark-section-foreground/10 bg-dark-section text-dark-section-foreground">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto space-y-5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-primary/15 flex items-center justify-center text-xs font-bold text-primary">1</div>
              <h2 className="text-lg font-semibold">Create</h2>
              <span className="text-xs text-muted-foreground ml-1">Generate articles, plans & scripts</span>
            </div>

            {/* SEO Content Engine */}
            <Card className="border border-accent/20 bg-gradient-to-r from-accent/5 via-background to-secondary/5">
              <CardContent className="pt-5 pb-4">
                <div className="flex items-center gap-2 mb-3">
                  <Globe className="w-5 h-5 text-accent" />
                  <span className="font-medium text-sm">SEO Content Engine</span>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 flex items-center border rounded-lg bg-background px-3">
                    <span className="text-muted-foreground text-sm mr-1">https://</span>
                    <Input
                      value={siteUrl.replace(/^https?:\/\//, "")}
                      onChange={(e) => setSiteUrl("https://" + e.target.value.replace(/^https?:\/\//, ""))}
                      placeholder="yourwebsite.com"
                      className="border-0 focus-visible:ring-0 px-0"
                    />
                  </div>
                  <Button onClick={handleAnalyzeSite} disabled={analyzingSite || !siteUrl} className="bg-accent hover:bg-accent/90">
                    {analyzingSite ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Target className="w-4 h-4 mr-2" />}
                    {analyzingSite ? "Analyzing..." : "Generate 30-Day Plan"}
                  </Button>
                  <Button onClick={handlePublishNext} disabled={publishingNext} variant="outline">
                    {publishingNext ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CalendarDays className="w-4 h-4 mr-2" />}
                    Publish Next
                  </Button>
                </div>
                {analyzingSite && (
                  <p className="text-sm text-muted-foreground mt-2 animate-pulse">
                    Scraping site, analyzing niche, and generating 30-day keyword-targeted content plan... 30-60s.
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Content Creation Actions — balanced 2×3 grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              <Button
                onClick={() => generateBlog.mutate()}
                disabled={isGenerating}
                className="bg-accent hover:bg-accent/90 h-auto py-3 flex-col gap-1"
              >
                {generateBlog.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
                <span className="text-xs font-medium">Generate Article</span>
              </Button>
              <Button
                onClick={() => generateSuggestions.mutate()}
                disabled={isGenerating}
                variant="outline"
                className="h-auto py-3 flex-col gap-1"
              >
                {generateSuggestions.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Lightbulb className="w-5 h-5" />}
                <span className="text-xs font-medium">Content Ideas</span>
              </Button>
              <Button
                onClick={() => weeklyBatch.mutate()}
                disabled={isGenerating}
                variant="secondary"
                className="h-auto py-3 flex-col gap-1"
              >
                {weeklyBatch.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                <span className="text-xs font-medium">Weekly Batch</span>
              </Button>
              <Button
                onClick={() => scanAndRespond.mutate()}
                disabled={isGenerating}
                className="bg-primary hover:bg-primary/90 h-auto py-3 flex-col gap-1"
              >
                {scanAndRespond.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                <span className="text-xs font-medium">Scan & Respond</span>
              </Button>
              <Button
                onClick={() => evaluateTrends.mutate()}
                disabled={isGenerating}
                variant="outline"
                className="border-accent text-accent hover:bg-accent/10 h-auto py-3 flex-col gap-1"
              >
                {evaluateTrends.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <TrendingUp className="w-5 h-5" />}
                <span className="text-xs font-medium">Evaluate Trends</span>
              </Button>
              <Button
                onClick={() => setActiveTab("video-scripts")}
                variant="outline"
                className="h-auto py-3 flex-col gap-1"
              >
                <Clapperboard className="w-5 h-5" />
                <span className="text-xs font-medium">Video Scripts</span>
              </Button>
            </div>

            {/* Status messages */}
            {scanAndRespond.isPending && (
              <p className="text-sm text-muted-foreground animate-pulse">Scanning the web for renouncement content... 30-60s.</p>
            )}
            {evaluateTrends.isPending && (
              <p className="text-sm text-muted-foreground animate-pulse">Evaluating trending topics... 20-40s.</p>
            )}
          </div>
        </div>
      </section>

      {/* ═══════════════ 2. OPTIMIZE ═══════════════ */}
      <section className="py-6 border-b border-border bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-secondary/20 flex items-center justify-center text-xs font-bold text-secondary">2</div>
              <h2 className="text-lg font-semibold">Optimize</h2>
              <span className="text-xs text-muted-foreground ml-1">Thumbnails, SEO & quality</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Button
                onClick={() => scoreThumbnails.mutate()}
                disabled={isGenerating}
                variant="outline"
                className="h-auto py-3 flex-col gap-1"
              >
                {scoreThumbnails.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageIcon className="w-5 h-5" />}
                <span className="text-xs font-medium">Score Thumbnails</span>
              </Button>
              <Button
                onClick={() => runTestThumbnails("fast")}
                disabled={isGenerating}
                variant="outline"
                className="border-accent text-accent hover:bg-accent/10 h-auto py-3 flex-col gap-1"
              >
                {batchProgress.running ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageIcon className="w-5 h-5" />}
                <span className="text-xs font-medium">Test AI Thumbs (3)</span>
              </Button>
              <Button
                onClick={() => batchProgress.running ? (batchAbortRef.current = true) : runBatchThumbnails("fast")}
                disabled={isGenerating && !batchProgress.running}
                variant="outline"
                className={`h-auto py-3 flex-col gap-1 ${batchProgress.running ? "border-destructive text-destructive hover:bg-destructive/10" : "border-primary text-primary hover:bg-primary/10"}`}
              >
                {batchProgress.running ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                <span className="text-xs font-medium">{batchProgress.running ? "Stop" : "Generate All Thumbs"}</span>
              </Button>
              <a href="/seo-dashboard" className="flex flex-col items-center justify-center gap-1 p-3 rounded-lg border bg-background hover:border-accent/50 transition-colors text-center">
                <BarChart3 className="w-5 h-5 text-accent" />
                <span className="text-xs font-medium">SEO Center</span>
              </a>
            </div>

            {/* Thumbnail progress */}
            {scoreThumbnails.isPending && (
              <p className="text-sm text-muted-foreground animate-pulse">Analyzing thumbnails for CTR potential... 15-30s.</p>
            )}
            {batchProgress.running && (
              <div className="p-3 rounded-lg border bg-muted/30">
                <div className="flex items-center gap-2 mb-2">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  <p className="text-sm font-medium">Generating AI thumbnails... {batchProgress.completed}/{batchProgress.totalEligible}</p>
                </div>
                <div className="w-full bg-muted rounded-full h-2 mb-2">
                  <div className="bg-primary h-2 rounded-full transition-all duration-500" style={{ width: batchProgress.totalEligible > 0 ? `${(batchProgress.completed / batchProgress.totalEligible) * 100}%` : '0%' }} />
                </div>
                <p className="text-xs text-muted-foreground">Batches of 4. {batchProgress.remaining} remaining.</p>
              </div>
            )}
            {batchImageResults.length > 0 && !batchProgress.running && (
              <div className="p-3 rounded-lg border bg-muted/30">
                <p className="text-sm font-medium mb-2">
                  ✅ {batchImageResults.filter((r: any) => r.status === "success").length} generated, {batchImageResults.filter((r: any) => r.status === "failed").length} failed
                </p>
                {batchImageResults.filter((r: any) => r.status === "failed").map((r: any, i: number) => (
                  <p key={i} className="text-xs text-destructive">❌ {r.title}: {r.error}</p>
                ))}
                {batchImageResults.filter((r: any) => r.status === "success").length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {batchImageResults.filter((r: any) => r.status === "success").slice(0, 6).map((r: any, i: number) => (
                      <img key={i} src={r.image_url} alt={r.title} className="w-20 h-12 object-cover rounded border" />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      </>
      )}

      {/* ═══════════════ DISTRIBUTE MODE ═══════════════ */}
      {(studioMode === "create" || studioMode === "distribute") && (
      <section className="py-6 border-b border-dark-section-foreground/10 bg-dark-section text-dark-section-foreground">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-accent/15 flex items-center justify-center text-xs font-bold text-accent">3</div>
              <h2 className="text-lg font-semibold">Distribute</h2>
              <span className="text-xs text-muted-foreground ml-1">Syndicate, email & social</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <a href="/admin/broadcasts" className="flex flex-col items-center justify-center gap-1 p-3 rounded-lg border bg-background hover:border-accent/50 transition-colors text-center">
                <Mail className="w-5 h-5 text-accent" />
                <span className="text-xs font-medium">Broadcasts</span>
              </a>
              <a href="/media-gallery" className="flex flex-col items-center justify-center gap-1 p-3 rounded-lg border bg-background hover:border-accent/50 transition-colors text-center">
                <FolderOpen className="w-5 h-5 text-accent" />
                <span className="text-xs font-medium">Media Gallery</span>
              </a>
              <a href="/video-generator" className="flex flex-col items-center justify-center gap-1 p-3 rounded-lg border bg-background hover:border-accent/50 transition-colors text-center">
                <Video className="w-5 h-5 text-accent" />
                <span className="text-xs font-medium">Video Generator</span>
              </a>
              <Button
                onClick={() => bulkSyndicating ? (bulkSyncAbortRef.current = true) : handleBulkSyndicateToMastodon()}
                variant="outline"
                className={`h-auto py-3 flex-col gap-1 ${bulkSyndicating ? "border-destructive text-destructive hover:bg-destructive/10" : "border-accent text-accent hover:bg-accent/10"}`}
              >
                {bulkSyndicating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Globe className="w-5 h-5" />}
                <span className="text-xs font-medium">{bulkSyndicating ? "Stop Syndication" : "Bulk → Mastodon"}</span>
              </Button>
            </div>
            {bulkSyndicating && (
              <div className="p-3 rounded-lg border bg-muted/30 mt-3">
                <div className="flex items-center gap-2 mb-2">
                  <Loader2 className="w-4 h-4 animate-spin text-accent" />
                  <p className="text-sm font-medium">Syndicating to Mastodon... {bulkSyncProgress.completed + bulkSyncProgress.failed}/{bulkSyncProgress.total}</p>
                </div>
                <div className="w-full bg-muted rounded-full h-2 mb-1">
                  <div className="bg-accent h-2 rounded-full transition-all duration-500" style={{ width: bulkSyncProgress.total > 0 ? `${((bulkSyncProgress.completed + bulkSyncProgress.failed) / bulkSyncProgress.total) * 100}%` : '0%' }} />
                </div>
                <p className="text-xs text-muted-foreground">✅ {bulkSyncProgress.completed} posted · ❌ {bulkSyncProgress.failed} failed · 5s delay between posts</p>
              </div>
            )}
          </div>
        </div>
      </section>
      )}

      {/* ═══════════════ TRACK MODE (visible in create + track) ═══════════════ */}
      {(studioMode === "create" || studioMode === "track") && (
      <section className="py-6 border-b border-border bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">4</div>
              <h2 className="text-lg font-semibold">Track</h2>
              <span className="text-xs text-muted-foreground ml-1">Analytics & performance</span>
            </div>
          </div>
        </div>
        {!postsLoading && <ContentDashboard posts={posts} />}
      </section>
      )}

      {/* ═══════════════ CONTENT TABS (create mode only) ═══════════════ */}
      {studioMode === "create" && (
      <section className="py-8 bg-dark-section text-dark-section-foreground">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-6 flex-wrap">
                <TabsTrigger value="posts">Drafts ({drafts.length})</TabsTrigger>
                <TabsTrigger value="published">Published ({published.length})</TabsTrigger>
                <TabsTrigger value="video-scripts">
                  <Clapperboard className="w-4 h-4 mr-1" /> Scripts
                </TabsTrigger>
                <TabsTrigger value="content-plan">
                  <CalendarDays className="w-4 h-4 mr-1" /> Plans ({contentPlans.length})
                </TabsTrigger>
                <TabsTrigger value="trends">
                  <TrendingUp className="w-4 h-4 mr-1" /> Trends
                </TabsTrigger>
                <TabsTrigger value="scanner">Scanner</TabsTrigger>
                <TabsTrigger value="suggestions">Ideas ({suggestionTasks.length})</TabsTrigger>
                <TabsTrigger value="syndication-queue">
                  <Share2 className="w-4 h-4 mr-1" /> Syndicate ({unsyndicated.length})
                </TabsTrigger>
                <TabsTrigger value="activity">Activity</TabsTrigger>
              </TabsList>

              <div className="mb-6">
                <Link to="/teleprompter">
                  <Button variant="outline" size="sm" className="border-accent/40 text-accent hover:bg-accent/10">
                    <MonitorPlay className="w-4 h-4 mr-1" /> Open Teleprompter
                  </Button>
                </Link>
              </div>

              {/* Content Plan */}
              <TabsContent value="content-plan" className="space-y-4">
                {contentPlans.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="py-12 text-center text-muted-foreground">
                      <CalendarDays className="w-12 h-12 mx-auto mb-4 opacity-30" />
                      <p>No content plans yet. Enter a URL above and click "Generate 30-Day Plan" to get started.</p>
                    </CardContent>
                  </Card>
                ) : (
                  contentPlans.map((plan: any) => (
                    <Card key={plan.id} className="border-2">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div>
                            <CardTitle className="text-lg flex items-center gap-2">
                              <Globe className="w-5 h-5" />
                              {plan.site_url}
                            </CardTitle>
                            <CardDescription>
                              {plan.status === "active" ? "Active" : "Completed"} • Created {new Date(plan.created_at).toLocaleDateString()}
                            </CardDescription>
                          </div>
                          <Badge variant={plan.status === "active" ? "default" : "secondary"}>{plan.status}</Badge>
                        </div>
                        {plan.site_analysis && (
                          <div className="mt-3 p-3 bg-muted/50 rounded-lg text-sm space-y-2">
                            <p><strong>Business:</strong> {plan.site_analysis.business_type}</p>
                            {plan.site_analysis.seo_opportunities?.length > 0 && (
                              <p><strong>SEO Opportunities:</strong> {plan.site_analysis.seo_opportunities.join(", ")}</p>
                            )}
                          </div>
                        )}
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 max-h-96 overflow-y-auto">
                          {(plan.plan_items as any[])?.map((item: any) => (
                            <div key={item.day} className={`flex items-center gap-3 p-3 rounded-lg border ${item.status === "published" ? "bg-accent/5 border-accent/30" : "bg-background"}`}>
                              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold flex-shrink-0">
                                {item.day}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-sm truncate">{item.title}</p>
                                <div className="flex items-center gap-2 mt-0.5">
                                  <Badge variant="outline" className="text-xs">{item.category}</Badge>
                                  <span className="text-xs text-muted-foreground">🎯 {item.target_keyword}</span>
                                  <span className="text-xs text-muted-foreground">{item.word_count} words</span>
                                </div>
                              </div>
                              {item.status === "published" ? (
                                <CheckCircle className="w-5 h-5 text-accent flex-shrink-0" />
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={generatingPlanItem === item.day}
                                  onClick={() => handleGenerateFromPlanItem(plan.id, item)}
                                >
                                  {generatingPlanItem === item.day ? <Loader2 className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3 mr-1" />}
                                  Generate
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              {/* Drafts */}
              <TabsContent value="posts" className="space-y-4">
                {postsLoading ? (
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-muted-foreground" />
                ) : drafts.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="py-12 text-center text-muted-foreground">
                      <FileText className="w-12 h-12 mx-auto mb-4 opacity-30" />
                      <p>No drafts. Generate your first blog post above!</p>
                    </CardContent>
                  </Card>
                ) : (
                  drafts.map((post: any) => (
                    <Card key={post.id} className={`border-2 ${nicheColor(post.category)} hover:shadow-md transition-shadow`}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center gap-2 mb-1">
                          {statusIcon(post.status)}
                          <Badge variant="outline" className={`text-xs ${nicheBadgeClass(post.category)}`}>{post.category}</Badge>
                          {post.auto_publish && <Badge variant="outline" className="text-xs">Auto-publish</Badge>}
                          {typeof post.virality_score === "number" && (
                            <Badge variant={post.virality_score >= 80 ? "default" : post.virality_score >= 60 ? "secondary" : "outline"} className="text-xs">
                              <Zap className="w-3 h-3 mr-1" />{post.virality_score}/100
                            </Badge>
                          )}
                        </div>
                        <CardTitle className="text-lg">{post.title}</CardTitle>
                        <CardDescription>
                          {post.word_count ? `${post.word_count} words · ` : ""}
                          Created {new Date(post.created_at).toLocaleDateString()}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="flex gap-2 flex-wrap">
                          <Button size="sm" onClick={() => publishPost.mutate(post.id)} className="bg-accent hover:bg-accent/90">
                            <Send className="w-4 h-4 mr-1" /> Publish
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => window.open(`/blog/${post.slug}`, "_blank")}>
                            <Eye className="w-4 h-4 mr-1" /> Preview
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={scriptLoading && scriptFromPostId === post.id}
                            onClick={() => { setScriptFromPostId(post.id); handleGenerateScript("blog_to_script", post.id); }}
                          >
                            {scriptLoading && scriptFromPostId === post.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Video className="w-3 h-3 mr-1" />}
                            Script
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => deletePost.mutate(post.id)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              {/* Published */}
              <TabsContent value="published" className="space-y-4">
                {published.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="py-12 text-center text-muted-foreground">
                      <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-30" />
                      <p>No published posts yet.</p>
                    </CardContent>
                  </Card>
                ) : (
                  published.map((post: any) => (
                    <Card key={post.id} className={`border-2 ${nicheColor(post.category)} hover:shadow-md transition-shadow`}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          {statusIcon(post.status)}
                          <Badge variant="outline" className={`text-xs ${nicheBadgeClass(post.category)}`}>{post.category}</Badge>
                          {post.auto_publish && <Badge variant="outline" className="text-xs">Auto-published</Badge>}
                          {typeof post.virality_score === "number" && (
                            <Badge variant={post.virality_score >= 80 ? "default" : post.virality_score >= 60 ? "secondary" : "outline"} className="text-xs">
                              <Zap className="w-3 h-3 mr-1" />{post.virality_score}/100
                            </Badge>
                          )}
                          {((post.syndicated_to as string[]) || []).map((platform: string) => (
                            <Badge key={platform} variant="outline" className="text-xs">
                              <Share2 className="w-3 h-3 mr-1" />{platform}
                            </Badge>
                          ))}
                          {thumbnailScores[post.id] && (
                            <Badge
                              variant="outline"
                              className={`text-xs font-bold ${
                                thumbnailScores[post.id].score >= 80 ? "border-emerald-500 text-emerald-600" :
                                thumbnailScores[post.id].score >= 60 ? "border-amber-500 text-amber-600" :
                                "border-destructive text-destructive"
                              }`}
                            >
                              <ImageIcon className="w-3 h-3 mr-1" />
                              {thumbnailScores[post.id].grade} ({thumbnailScores[post.id].score})
                            </Badge>
                          )}
                        </div>
                        <CardTitle className="text-lg">{post.title}</CardTitle>
                        <CardDescription>Published {post.published_at ? new Date(post.published_at).toLocaleDateString() : ""}</CardDescription>
                      </CardHeader>
                      {thumbnailScores[post.id] && (
                        <CardContent className="pt-0">
                          <div className="p-3 bg-muted/50 rounded-lg text-sm space-y-1">
                            <div className="flex items-center gap-2"><span className="font-medium text-emerald-600">✓</span><span>{thumbnailScores[post.id].strengths}</span></div>
                            <div className="flex items-center gap-2"><span className="font-medium text-destructive">✗</span><span>{thumbnailScores[post.id].weaknesses}</span></div>
                            <div className="flex items-center gap-2"><span className="font-medium text-accent">💡</span><span>{thumbnailScores[post.id].suggestion}</span></div>
                          </div>
                        </CardContent>
                      )}
                      <CardContent className={thumbnailScores[post.id] ? "" : "pt-0"}>
                        <div className="flex gap-2 flex-wrap">
                          {post.image_url && <img src={post.image_url} alt="" className="w-16 h-10 object-cover rounded border" />}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size="sm" variant="outline" disabled={regeneratingPostId === post.id}>
                                {regeneratingPostId === post.id ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <ImageIcon className="w-4 h-4 mr-1" />}
                                {regeneratingPostId === post.id ? "Generating..." : "Regen Thumb"}
                                <ChevronDown className="w-3 h-3 ml-1" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent>
                              <DropdownMenuItem onClick={() => regenerateThumbnail(post.id, "fast")}><Zap className="w-4 h-4 mr-2" /> Fast</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => regenerateThumbnail(post.id, "high")}><Sparkles className="w-4 h-4 mr-2" /> High Quality</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <Button size="sm" variant="ghost" onClick={() => window.open(`/blog/${post.slug}`, "_blank")}>
                            <Eye className="w-4 h-4 mr-1" /> View
                          </Button>
                          <Button size="sm" variant="outline" disabled={postingToMastodon === post.id} onClick={() => handlePostToMastodon(post.id)}>
                            {postingToMastodon === post.id ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Globe className="w-4 h-4 mr-1" />}
                            {postingToMastodon === post.id ? "Posting..." : "Mastodon"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const canonical = `https://www.coachlyman.com/blog/${post.slug}`;
                              const lines = post.content.split("\n");
                              let html = "";
                              for (const line of lines) {
                                if (line.startsWith("# ")) continue;
                                if (line.startsWith("### ")) html += `<h3>${line.slice(4)}</h3>`;
                                else if (line.startsWith("## ")) html += `<h2>${line.slice(3)}</h2>`;
                                else if (line.startsWith("- ")) html += `<li>${line.slice(2)}</li>`;
                                else if (line.trim() === "") html += "";
                                else html += `<p>${line}</p>`;
                              }
                              html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
                              html += `<p><em>Originally published at <a href="${canonical}">CoachLyman.com</a></em></p>`;
                              const blob = new Blob([html], { type: "text/html" });
                              const textBlob = new Blob([post.content], { type: "text/plain" });
                              navigator.clipboard.write([new ClipboardItem({ "text/html": blob, "text/plain": textBlob })]);
                              toast.success("Copied for Medium!");
                              const existing = (post.syndicated_to as string[]) || [];
                              if (!existing.includes("Medium")) {
                                supabase.from("blog_posts").update({ syndicated_to: [...existing, "Medium"] }).eq("id", post.id).then(() => queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] }));
                              }
                            }}
                          >
                            <BookOpen className="w-4 h-4 mr-1" /> Medium
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const canonical = `https://www.coachlyman.com/blog/${post.slug}`;
                              const hashtags = (post.social_caption || "").match(/#\w+/g)?.slice(0, 5).join(" ") || "#Leadership #Coaching #FocusDriven";
                              const excerpt = post.excerpt || post.seo_description || "";
                              const linkedInText = `${post.title}\n\n${excerpt}\n\n${hashtags}\n\n👉 Read the full article: ${canonical}`;
                              navigator.clipboard.writeText(linkedInText);
                              toast.success("Copied for LinkedIn!");
                              const existing = (post.syndicated_to as string[]) || [];
                              if (!existing.includes("LinkedIn")) {
                                supabase.from("blog_posts").update({ syndicated_to: [...existing, "LinkedIn"] }).eq("id", post.id).then(() => queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] }));
                              }
                            }}
                          >
                            <ExternalLink className="w-4 h-4 mr-1" /> LinkedIn
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={scriptLoading && scriptFromPostId === post.id}
                            onClick={() => { setScriptFromPostId(post.id); handleGenerateScript("blog_to_script", post.id); }}
                          >
                            {scriptLoading && scriptFromPostId === post.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Video className="w-3 h-3 mr-1" />}
                            Script
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              {/* Trending Topics */}
              <TabsContent value="trends" className="space-y-6">
                {!trendResult ? (
                  <Card className="border-dashed">
                    <CardContent className="py-12 text-center text-muted-foreground">
                      <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-30" />
                      <p>No trend data yet. Click "Evaluate Trends" above to scan and score topics.</p>
                    </CardContent>
                  </Card>
                ) : (
                  <>
                    {trendResult.overall_summary && (
                      <Card className="border-2 border-accent/30 bg-accent/5">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base flex items-center gap-2"><Zap className="w-5 h-5 text-accent" />Trend Landscape</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm">{trendResult.overall_summary}</p>
                          {trendResult.top_recommendation && (
                            <div className="mt-3 p-3 bg-accent/10 rounded-lg border border-accent/20">
                              <p className="text-xs font-medium text-accent mb-1">🎯 Top Recommendation:</p>
                              <p className="text-sm font-medium">{trendResult.top_recommendation}</p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )}
                    {trendResult.trends?.map((trend: any, i: number) => {
                      const scoreColor = trend.virality_score >= 75 ? "text-red-500" : trend.virality_score >= 50 ? "text-amber-500" : "text-muted-foreground";
                      const urgencyColor = trend.response_urgency === "high" ? "destructive" : trend.response_urgency === "medium" ? "secondary" : "outline";
                      const sentimentEmoji = trend.sentiment === "positive" ? "😊" : trend.sentiment === "negative" ? "😠" : trend.sentiment === "mixed" ? "🤔" : "😐";
                      return (
                        <Card key={i} className="border-2 hover:border-accent/30 transition-colors">
                          <CardHeader className="pb-2">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2 flex-wrap">
                                  <Badge variant={urgencyColor as any} className="text-xs">
                                    {trend.response_urgency === "high" && <Flame className="w-3 h-3 mr-1" />}
                                    {trend.response_urgency} urgency
                                  </Badge>
                                  <Badge variant="outline" className="text-xs">{sentimentEmoji} {trend.sentiment}</Badge>
                                  <Badge variant="secondary" className="text-xs">{trend.best_format}</Badge>
                                </div>
                                <CardTitle className="text-lg">{trend.topic}</CardTitle>
                                {trend.source_title && (
                                  <CardDescription className="mt-1">
                                    Source: {trend.source_title}
                                    {trend.source_url && <a href={trend.source_url} target="_blank" rel="noopener noreferrer" className="ml-1 inline-flex items-center text-accent hover:underline"><ExternalLink className="w-3 h-3 ml-1" /></a>}
                                  </CardDescription>
                                )}
                              </div>
                              <div className="flex flex-col items-center min-w-[60px]">
                                <div className={`text-2xl font-bold ${scoreColor}`}>{trend.virality_score}</div>
                                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Virality</p>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-3">
                            <div className="w-full bg-muted rounded-full h-2">
                              <div className="h-2 rounded-full transition-all bg-accent" style={{ width: `${Math.min(trend.virality_score, 100)}%` }} />
                            </div>
                            <div className="p-3 bg-muted/50 rounded-lg">
                              <p className="text-xs font-medium text-muted-foreground mb-1">Why it's trending:</p>
                              <p className="text-sm">{trend.virality_reason}</p>
                            </div>
                            <div className="p-3 bg-accent/5 rounded-lg border border-accent/10">
                              <p className="text-xs font-medium text-accent mb-1 flex items-center gap-1"><ArrowUpRight className="w-3 h-3" /> Suggested Angle:</p>
                              <p className="text-sm">{trend.suggested_angle}</p>
                            </div>
                            <Button
                              size="sm"
                              className="w-full bg-accent hover:bg-accent/90"
                              disabled={isGenerating}
                              onClick={() => generateFromTrend.mutate({ topic: trend.topic, angle: trend.suggested_angle })}
                            >
                              {generateFromTrend.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileText className="w-4 h-4 mr-2" />}
                              Generate Blog Post
                            </Button>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </>
                )}
              </TabsContent>

              {/* Scanner Results */}
              <TabsContent value="scanner" className="space-y-6">
                {!scanResult ? (
                  <Card className="border-dashed">
                    <CardContent className="py-12 text-center text-muted-foreground">
                      <Search className="w-12 h-12 mx-auto mb-4 opacity-30" />
                      <p>No scan results yet. Click "Scan & Respond" to find and respond to relevant content.</p>
                    </CardContent>
                  </Card>
                ) : (
                  <>
                    {scanResult.sources?.length > 0 && (
                      <Card className="border-2">
                        <CardHeader>
                          <CardTitle className="text-base flex items-center gap-2"><Search className="w-5 h-5 text-accent" />Sources Found ({scanResult.sources.length})</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                          {scanResult.sources.map((source: any, i: number) => (
                            <div key={i} className="p-3 bg-muted/50 rounded-lg">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1">
                                  <p className="font-medium text-sm">{source.title}</p>
                                  <p className="text-xs text-muted-foreground mt-1">{source.description?.substring(0, 150)}...</p>
                                </div>
                                {source.url && (
                                  <a href={source.url} target="_blank" rel="noopener noreferrer"><ExternalLink className="w-4 h-4 text-accent" /></a>
                                )}
                              </div>
                            </div>
                          ))}
                        </CardContent>
                      </Card>
                    )}
                    {scanResult.outputs?.blog && !scanResult.outputs.blog.error && (
                      <Card className="border-2 border-accent/30">
                        <CardHeader>
                          <CardTitle className="text-base flex items-center gap-2"><FileText className="w-5 h-5 text-accent" />Generated Blog Post</CardTitle>
                          <CardDescription>{scanResult.outputs.blog.word_count} words • Category: {scanResult.outputs.blog.category}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="p-3 bg-accent/5 rounded-lg border border-accent/20">
                            <p className="font-bold text-lg">{scanResult.outputs.blog.title}</p>
                            <p className="text-sm text-muted-foreground mt-1">{scanResult.outputs.blog.excerpt}</p>
                          </div>
                          <div className="p-3 bg-muted/50 rounded-lg">
                            <div className="flex items-center justify-between mb-1">
                              <p className="text-xs font-medium text-muted-foreground">Preview:</p>
                              <Button size="sm" variant="ghost" className="h-6 px-2" onClick={() => copyToClipboard(scanResult.outputs.blog.content, "Blog content")}><Copy className="w-3 h-3 mr-1" /> Copy</Button>
                            </div>
                            <pre className="text-sm whitespace-pre-wrap font-sans max-h-48 overflow-y-auto">{scanResult.outputs.blog.content?.substring(0, 800)}...</pre>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                    {scanResult.outputs?.video_script && !scanResult.outputs.video_script.error && (
                      <Card className="border-2">
                        <CardHeader>
                          <CardTitle className="text-base flex items-center gap-2"><Video className="w-5 h-5 text-accent" />Video Script</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="p-3 bg-muted/50 rounded-lg">
                            <div className="flex items-center justify-between mb-1">
                              <p className="text-xs font-medium text-muted-foreground">Script:</p>
                              <Button size="sm" variant="ghost" className="h-6 px-2" onClick={() => copyToClipboard(scanResult.outputs.video_script.script, "Video script")}><Copy className="w-3 h-3 mr-1" /> Copy</Button>
                            </div>
                            <pre className="text-sm whitespace-pre-wrap font-sans max-h-48 overflow-y-auto">{scanResult.outputs.video_script.script?.substring(0, 800)}...</pre>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                    {scanResult.outputs?.medium && !scanResult.outputs.medium.error && (
                      <Card className="border-2">
                        <CardHeader>
                          <CardTitle className="text-base flex items-center gap-2"><BookOpen className="w-5 h-5 text-accent" />Medium Article</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="p-3 bg-muted/50 rounded-lg">
                            <div className="flex items-center justify-between mb-1">
                              <p className="text-xs font-medium text-muted-foreground">Article:</p>
                              <Button size="sm" variant="ghost" className="h-6 px-2" onClick={() => copyToClipboard(scanResult.outputs.medium.content, "Medium article")}><Copy className="w-3 h-3 mr-1" /> Copy</Button>
                            </div>
                            <pre className="text-sm whitespace-pre-wrap font-sans">{scanResult.outputs.medium.content?.substring(0, 800)}...</pre>
                          </div>
                          {scanResult.outputs.medium.tags && (
                            <div className="flex flex-wrap gap-1">
                              {scanResult.outputs.medium.tags.map((tag: string, i: number) => <Badge key={i} variant="outline" className="text-xs">{tag}</Badge>)}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )}
                    {scanResult.outputs?.social && !scanResult.outputs.social.error && (
                      <Card className="border-2">
                        <CardHeader>
                          <CardTitle className="text-base flex items-center gap-2"><Share2 className="w-5 h-5 text-accent" />Social Media Content</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {scanResult.outputs.social.instagram_caption && (
                            <div className="p-3 bg-muted/50 rounded-lg">
                              <div className="flex items-center justify-between mb-1">
                                <p className="text-xs font-medium text-muted-foreground">📸 Instagram:</p>
                                <Button size="sm" variant="ghost" className="h-6 px-2" onClick={() => copyToClipboard(scanResult.outputs.social.instagram_caption, "Instagram caption")}><Copy className="w-3 h-3" /></Button>
                              </div>
                              <p className="text-sm">{scanResult.outputs.social.instagram_caption}</p>
                            </div>
                          )}
                          {scanResult.outputs.social.twitter_thread && (
                            <div className="p-3 bg-muted/50 rounded-lg">
                              <div className="flex items-center justify-between mb-1">
                                <p className="text-xs font-medium text-muted-foreground">🐦 X/Twitter Thread:</p>
                                <Button size="sm" variant="ghost" className="h-6 px-2" onClick={() => copyToClipboard(scanResult.outputs.social.twitter_thread.join("\n\n"), "Twitter thread")}><Copy className="w-3 h-3" /></Button>
                              </div>
                              <div className="space-y-2">
                                {scanResult.outputs.social.twitter_thread.map((tweet: string, i: number) => <p key={i} className="text-sm border-l-2 border-accent/30 pl-3">{i + 1}/ {tweet}</p>)}
                              </div>
                            </div>
                          )}
                          {scanResult.outputs.social.linkedin_post && (
                            <div className="p-3 bg-muted/50 rounded-lg">
                              <div className="flex items-center justify-between mb-1">
                                <p className="text-xs font-medium text-muted-foreground">💼 LinkedIn:</p>
                                <Button size="sm" variant="ghost" className="h-6 px-2" onClick={() => copyToClipboard(scanResult.outputs.social.linkedin_post, "LinkedIn post")}><Copy className="w-3 h-3" /></Button>
                              </div>
                              <p className="text-sm">{scanResult.outputs.social.linkedin_post}</p>
                            </div>
                          )}
                          {scanResult.outputs.social.facebook_post && (
                            <div className="p-3 bg-muted/50 rounded-lg">
                              <div className="flex items-center justify-between mb-1">
                                <p className="text-xs font-medium text-muted-foreground">📘 Facebook:</p>
                                <Button size="sm" variant="ghost" className="h-6 px-2" onClick={() => copyToClipboard(scanResult.outputs.social.facebook_post, "Facebook post")}><Copy className="w-3 h-3" /></Button>
                              </div>
                              <p className="text-sm">{scanResult.outputs.social.facebook_post}</p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )}
                  </>
                )}
              </TabsContent>

              {/* Ideas/Suggestions */}
              <TabsContent value="suggestions" className="space-y-4">
                {suggestionTasks.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="py-12 text-center text-muted-foreground">
                      <Lightbulb className="w-12 h-12 mx-auto mb-4 opacity-30" />
                      <p>No content suggestions yet. Click "Content Ideas" to generate some!</p>
                    </CardContent>
                  </Card>
                ) : (
                  suggestionTasks.map((task: any) => (
                    <Card key={task.id} className="border-2">
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                          <Lightbulb className="w-5 h-5 text-accent" />
                          Content Ideas — {new Date(task.created_at).toLocaleDateString()}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {task.output_data?.suggestions?.map((s: any, i: number) => (
                          <div key={i} className="p-3 bg-muted/50 rounded-lg">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="secondary" className="text-xs">{s.category}</Badge>
                              <Badge variant={s.priority === "high" ? "destructive" : "outline"} className="text-xs">{s.priority}</Badge>
                            </div>
                            <p className="font-medium">{s.title}</p>
                            <p className="text-sm text-muted-foreground">{s.description}</p>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>

              {/* Syndication Queue */}
              <TabsContent value="syndication-queue" className="space-y-4">
                {unsyndicated.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="py-12 text-center text-muted-foreground">
                      <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-30" />
                      <p>All published posts are fully syndicated! 🎉</p>
                    </CardContent>
                  </Card>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">{unsyndicated.length} posts need syndication</p>
                      <Button
                        size="sm"
                        onClick={() => handleBulkSyndicateToMastodon()}
                        disabled={bulkSyndicating}
                        className="bg-accent hover:bg-accent/90"
                      >
                        {bulkSyndicating ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Globe className="w-4 h-4 mr-1" />}
                        Bulk → Mastodon ({published.filter((p: any) => !((p.syndicated_to as string[]) || []).includes("Mastodon")).length})
                      </Button>
                    </div>
                    {unsyndicated.map((post: any) => {
                      const platforms = (post.syndicated_to as string[]) || [];
                      const needsMastodon = !platforms.includes("Mastodon");
                      const needsMedium = !platforms.includes("Medium");
                      const needsLinkedIn = !platforms.includes("LinkedIn");
                      const needsSubstack = !platforms.includes("Substack");
                      const needsVocal = !platforms.includes("Vocal");
                      return (
                        <Card key={post.id} className={`border-2 ${nicheColor(post.category)} hover:shadow-md transition-shadow`}>
                          <CardHeader className="pb-2">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <Badge variant="outline" className={`text-xs ${nicheBadgeClass(post.category)}`}>{post.category}</Badge>
                              {platforms.map((p: string) => (
                                <Badge key={p} variant="secondary" className="text-xs"><CheckCircle className="w-3 h-3 mr-1" />{p}</Badge>
                              ))}
                              {typeof post.virality_score === "number" && (
                                <Badge variant="outline" className="text-xs"><Zap className="w-3 h-3 mr-1" />{post.virality_score}/100</Badge>
                              )}
                            </div>
                            <CardTitle className="text-base">{post.title}</CardTitle>
                            <CardDescription>Published {post.published_at ? new Date(post.published_at).toLocaleDateString() : ""}</CardDescription>
                          </CardHeader>
                          <CardContent className="pt-0">
                            <div className="flex gap-2 flex-wrap">
                              {needsMastodon && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={postingToMastodon === post.id}
                                  onClick={() => handlePostToMastodon(post.id)}
                                  className="border-accent text-accent hover:bg-accent/10"
                                >
                                  {postingToMastodon === post.id ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Globe className="w-3 h-3 mr-1" />}
                                  Mastodon
                                </Button>
                              )}
                              {needsMedium && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    const canonical = `https://www.coachlyman.com/blog/${post.slug}`;
                                    const lines = post.content.split("\n");
                                    let html = "";
                                    for (const line of lines) {
                                      if (line.startsWith("# ")) continue;
                                      if (line.startsWith("### ")) html += `<h3>${line.slice(4)}</h3>`;
                                      else if (line.startsWith("## ")) html += `<h2>${line.slice(3)}</h2>`;
                                      else if (line.startsWith("- ")) html += `<li>${line.slice(2)}</li>`;
                                      else if (line.trim() === "") html += "";
                                      else html += `<p>${line}</p>`;
                                    }
                                    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
                                    html += `<p><em>Originally published at <a href="${canonical}">CoachLyman.com</a></em></p>`;
                                    const blob = new Blob([html], { type: "text/html" });
                                    const textBlob = new Blob([post.content], { type: "text/plain" });
                                    navigator.clipboard.write([new ClipboardItem({ "text/html": blob, "text/plain": textBlob })]);
                                    toast.success("Copied for Medium! Paste into Medium editor.");
                                    const existing = (post.syndicated_to as string[]) || [];
                                    if (!existing.includes("Medium")) {
                                      supabase.from("blog_posts").update({ syndicated_to: [...existing, "Medium"] }).eq("id", post.id).then(() => queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] }));
                                    }
                                  }}
                                >
                                  <BookOpen className="w-3 h-3 mr-1" /> Medium
                                </Button>
                              )}
                              {needsLinkedIn && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    const canonical = `https://www.coachlyman.com/blog/${post.slug}`;
                                    const hashtags = (post.social_caption || "").match(/#\w+/g)?.slice(0, 5).join(" ") || "#Leadership #Coaching #FocusDriven";
                                    const excerpt = post.excerpt || post.seo_description || "";
                                    const linkedInText = `${post.title}\n\n${excerpt}\n\n${hashtags}\n\n👉 Read the full article: ${canonical}`;
                                    navigator.clipboard.writeText(linkedInText);
                                    toast.success("Copied for LinkedIn!");
                                    const existing = (post.syndicated_to as string[]) || [];
                                    if (!existing.includes("LinkedIn")) {
                                      supabase.from("blog_posts").update({ syndicated_to: [...existing, "LinkedIn"] }).eq("id", post.id).then(() => queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] }));
                                    }
                                  }}
                                >
                                  <ExternalLink className="w-3 h-3 mr-1" /> LinkedIn
                                </Button>
                              )}
                              {needsSubstack && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    const canonical = `https://www.coachlyman.com/blog/${post.slug}`;
                                    const lines = post.content.split("\n");
                                    let md = "";
                                    for (const line of lines) {
                                      if (line.startsWith("# ")) continue;
                                      md += line + "\n";
                                    }
                                    md += `\n---\n*Originally published at [CoachLyman.com](${canonical})*`;
                                    navigator.clipboard.writeText(md);
                                    toast.success("Copied for Substack! Paste into Substack editor.");
                                    const existing = (post.syndicated_to as string[]) || [];
                                    if (!existing.includes("Substack")) {
                                      supabase.from("blog_posts").update({ syndicated_to: [...existing, "Substack"] }).eq("id", post.id).then(() => queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] }));
                                    }
                                  }}
                                >
                                  <FileText className="w-3 h-3 mr-1" /> Substack
                                </Button>
                              )}
                              {needsVocal && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    const canonical = `https://www.coachlyman.com/blog/${post.slug}`;
                                    const lines = post.content.split("\n");
                                    let html = "";
                                    for (const line of lines) {
                                      if (line.startsWith("# ")) continue;
                                      if (line.startsWith("### ")) html += `<h3>${line.slice(4)}</h3>`;
                                      else if (line.startsWith("## ")) html += `<h2>${line.slice(3)}</h2>`;
                                      else if (line.startsWith("- ")) html += `<li>${line.slice(2)}</li>`;
                                      else if (line.trim() === "") html += "";
                                      else html += `<p>${line}</p>`;
                                    }
                                    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
                                    html += `<p><em>Originally published at <a href="${canonical}">CoachLyman.com</a></em></p>`;
                                    const blob = new Blob([html], { type: "text/html" });
                                    const textBlob = new Blob([post.content], { type: "text/plain" });
                                    navigator.clipboard.write([new ClipboardItem({ "text/html": blob, "text/plain": textBlob })]);
                                    toast.success("Copied for Vocal! Paste into Vocal editor.");
                                    const existing = (post.syndicated_to as string[]) || [];
                                    if (!existing.includes("Vocal")) {
                                      supabase.from("blog_posts").update({ syndicated_to: [...existing, "Vocal"] }).eq("id", post.id).then(() => queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] }));
                                    }
                                  }}
                                >
                                  <Mic className="w-3 h-3 mr-1" /> Vocal
                                </Button>
                              )}
                              <Button size="sm" variant="ghost" onClick={() => window.open(`/blog/${post.slug}`, "_blank")}>
                                <Eye className="w-3 h-3 mr-1" /> View
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </>
                )}
              </TabsContent>

              {/* Activity Log */}
              <TabsContent value="activity" className="space-y-3">
                {tasksLoading ? (
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-muted-foreground" />
                ) : tasks.length === 0 ? (
                  <Card className="border-dashed">
                    <CardContent className="py-12 text-center text-muted-foreground"><p>No activity yet.</p></CardContent>
                  </Card>
                ) : (
                  tasks.map((task: any) => (
                    <div key={task.id} className="flex items-center gap-3 p-3 border rounded-lg">
                      {statusIcon(task.status)}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{task.task_type.replace("_", " ")}</p>
                        <p className="text-xs text-muted-foreground truncate">{task.error_message || (task.output_data?.title || task.status)}</p>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">{new Date(task.created_at).toLocaleString()}</span>
                    </div>
                  ))
                )}
              </TabsContent>

              {/* Video Scripts */}
              <TabsContent value="video-scripts" className="space-y-6">
                <Card className="border-2 border-accent/20">
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2"><Clapperboard className="w-5 h-5 text-accent" />Create Video Script</CardTitle>
                    <CardDescription>Generate a standalone YouTube script from a topic</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-3">
                      <div>
                        <label className="text-sm font-medium mb-1 block">Topic</label>
                        <Textarea value={scriptTopic} onChange={(e) => setScriptTopic(e.target.value)} placeholder="e.g., How DODD agencies can avoid compliance fines in 2026" rows={3} />
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="text-sm font-medium mb-1 block">Niche</label>
                          <Select value={scriptNiche} onValueChange={setScriptNiche}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Sacred Greeks">Sacred Greeks</SelectItem>
                              <SelectItem value="Focused Driven Compliance">Focused Driven Compliance</SelectItem>
                              <SelectItem value="Focused Driven Lifestyle Coaching">Focused Driven Lifestyle Coaching</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <Button onClick={() => handleGenerateScript("standalone")} disabled={scriptLoading || !scriptTopic.trim()} className="w-full bg-accent hover:bg-accent/90">
                          {scriptLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Video className="w-4 h-4 mr-2" />}
                          {scriptLoading ? "Generating..." : "Generate Script"}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-2">
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2"><FileText className="w-5 h-5 text-accent" />Blog → Video Script</CardTitle>
                    <CardDescription>Pick a published post and turn it into a YouTube script</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {published.slice(0, 15).map((post: any) => (
                        <div key={post.id} className="flex items-center justify-between p-2 rounded-lg border hover:bg-muted/50 transition-colors">
                          <div className="flex-1 min-w-0 mr-2">
                            <p className="text-sm font-medium truncate">{post.title}</p>
                            <Badge variant="outline" className="text-xs">{post.category}</Badge>
                          </div>
                          <Button size="sm" variant="outline" disabled={scriptLoading && scriptFromPostId === post.id} onClick={() => { setScriptFromPostId(post.id); handleGenerateScript("blog_to_script", post.id); }}>
                            {scriptLoading && scriptFromPostId === post.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Video className="w-3 h-3 mr-1" />}
                            Script
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {scriptResult && (
                  <Card className="border-2 border-accent/30 bg-accent/5">
                    <CardHeader>
                      <CardTitle className="text-lg flex items-center gap-2"><Clapperboard className="w-5 h-5 text-accent" />{scriptResult.youtube_title}</CardTitle>
                      <CardDescription>{scriptResult.estimated_duration} • {scriptResult.tags?.length || 0} tags</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="p-3 bg-accent/10 rounded-lg border border-accent/20">
                        <p className="text-xs font-medium text-accent mb-1">🎬 Thumbnail Text:</p>
                        <p className="text-lg font-bold">{scriptResult.thumbnail_text}</p>
                      </div>
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <p className="text-xs font-medium text-muted-foreground mb-1">🎣 Opening Hook:</p>
                        <p className="text-sm font-medium">{scriptResult.hook}</p>
                      </div>
                      <div className="p-3 bg-muted/50 rounded-lg max-h-96 overflow-y-auto">
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-xs font-medium text-muted-foreground">📝 Full Script:</p>
                          <Button size="sm" variant="ghost" className="h-6 px-2" onClick={() => copyToClipboard(scriptResult.script, "Video script")}><Copy className="w-3 h-3 mr-1" /> Copy</Button>
                        </div>
                        <pre className="text-sm whitespace-pre-wrap font-sans">{scriptResult.script}</pre>
                      </div>
                      <div className="p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-xs font-medium text-muted-foreground">📋 YouTube Description:</p>
                          <Button size="sm" variant="ghost" className="h-6 px-2" onClick={() => copyToClipboard(scriptResult.youtube_description, "YouTube description")}><Copy className="w-3 h-3 mr-1" /> Copy</Button>
                        </div>
                        <pre className="text-sm whitespace-pre-wrap font-sans">{scriptResult.youtube_description}</pre>
                      </div>
                      {scriptResult.tags && (
                        <div className="flex flex-wrap gap-1">
                          {scriptResult.tags.map((tag: string, i: number) => <Badge key={i} variant="outline" className="text-xs">{tag}</Badge>)}
                          <Button size="sm" variant="ghost" className="h-6 px-2 ml-2" onClick={() => copyToClipboard(scriptResult.tags.join(", "), "Tags")}><Copy className="w-3 h-3 mr-1" /> Copy Tags</Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>
      )}

      <Footer />
    </div>
  );
};

export default ContentAdmin;
