import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { CalendarDays, ChevronLeft, ChevronRight, Bell, Send, Clock, CheckCircle, AlertCircle, Loader2, Plus, X, Download, Zap, Image } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

// Pillar action-step graphics
import sacredGreeksImg from "@/assets/social/sacred-greeks-actions.jpg";
import doddComplianceImg from "@/assets/social/dodd-compliance-actions.jpg";
import leadershipImg from "@/assets/social/leadership-actions.jpg";
import hrManagementImg from "@/assets/social/hr-management-actions.jpg";
import financeImg from "@/assets/social/finance-actions.jpg";
import generalImg from "@/assets/social/general-actions.jpg";

const PLATFORMS = [
  { key: "all", label: "All", icon: "📋", color: "border-accent text-accent" },
  { key: "facebook", label: "Facebook", icon: "📘", color: "border-blue-600 text-blue-600" },
  { key: "linkedin", label: "LinkedIn", icon: "💼", color: "border-sky-600 text-sky-600" },
  { key: "twitter", label: "X", icon: "🐦", color: "border-foreground text-foreground" },
  { key: "instagram", label: "Instagram", icon: "📸", color: "border-pink-500 text-pink-500" },
  { key: "youtube", label: "YouTube", icon: "🎬", color: "border-red-500 text-red-500" },
  { key: "mastodon", label: "Mastodon", icon: "🌐", color: "border-purple-500 text-purple-500" },
];

const POST_PLATFORMS = PLATFORMS.filter((p) => p.key !== "all");

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const STATUS_OPTIONS = [
  { value: "planned", label: "Planned", color: "text-blue-500" },
  { value: "draft", label: "Draft", color: "text-amber-500" },
  { value: "scheduled", label: "Scheduled", color: "text-purple-500" },
  { value: "posted", label: "Posted", color: "text-green-500" },
  { value: "failed", label: "Failed", color: "text-red-500" },
];

const STATUS_MAP: Record<string, { icon: typeof CheckCircle; color: string; label: string }> = {
  planned: { icon: CalendarDays, color: "text-blue-500", label: "Planned" },
  draft: { icon: Clock, color: "text-amber-500", label: "Draft" },
  scheduled: { icon: CalendarDays, color: "text-purple-500", label: "Scheduled" },
  posted: { icon: CheckCircle, color: "text-green-500", label: "Posted" },
  failed: { icon: AlertCircle, color: "text-red-500", label: "Failed" },
};

const API_PLATFORMS = ["twitter", "mastodon", "facebook", "linkedin"];

// Branded Post Format Templates
const POST_TEMPLATES = {
  "sacred-greeks": {
    header: "⛪ Sacred Greeks\u2122",
    signature: "\n\n👤 Dr. Lyman Montgomery | Sacred Greeks\u2122",
    hashtags: "#SacredGreeks #BGLO #GreekLife #NPHC #DivineNine #SacredNotSinful",
    cta: "📱 Get the app at Sacredgreekslife.com",
    youtube: "📺 Subscribe: youtube.com/@sacredgreekstv",
    website: "🔗 www.coachlyman.com/sacred-greeks",
    blogLink: "📰 Read more: www.coachlyman.com/blog",
    funnelLink: "🔥 Start here: www.coachlyman.com/funnel/sacred-not-sinful",
    funnelCta: "Ready to lead your chapter with purpose? Grab the Sacred Not Sinful\u2122 guide:",
    engagementCta: "💬 Drop a comment below: What's the biggest challenge you face in your chapter right now? I read and respond to every message.",
    actionImage: sacredGreeksImg,
  },
  "dodd-compliance": {
    header: "📋 DODD Compliance",
    signature: "\n\n👤 Dr. Lyman Montgomery | FocusOS",
    hashtags: "#DODDCompliance #HRCompliance #AgencyOps #FocusOS #DODD",
    cta: "📱 Get the app at FocusOSapp.com",
    youtube: "📺 Subscribe: youtube.com/@coachlyman",
    website: "🔗 www.FocusOSapp.com",
    blogLink: "📰 Read more: www.coachlyman.com/blog",
    funnelLink: "🔥 Start here: www.coachlyman.com/funnel/focused-driven-agency",
    funnelCta: "Want to build a compliant, audit-ready agency? Get the Focused Driven Agency Blueprint:",
    engagementCta: "💬 Comment below: What's your #1 compliance question? I'll address it in an upcoming post.",
    actionImage: doddComplianceImg,
  },
  "leadership": {
    header: "🎯 Focused Driven\u2122",
    signature: "\n\n👤 Dr. Lyman Montgomery | Coach Lyman",
    hashtags: "#FocusDriven #Leadership #Productivity #GoalSetting #IWillFramework",
    cta: "📱 Get the app at focuseddriven.com",
    youtube: "📺 Subscribe: youtube.com/@coachlyman",
    website: "🔗 www.coachlyman.com",
    blogLink: "📰 Read more: www.coachlyman.com/blog",
    funnelLink: "🔥 Start here: www.coachlyman.com/funnel/clarity-roadmap-workbook",
    funnelCta: "Ready to map out your next 90 days? Download the Clarity Roadmap Workbook:",
    engagementCta: "💬 I want to hear from YOU: What's the one goal you're focused on this week? Drop it in the comments and let's hold each other accountable.",
    actionImage: leadershipImg,
  },
  "hr-management": {
    header: "👥 HR & Team Management",
    signature: "\n\n👤 Dr. Lyman Montgomery | FocusOS HR",
    hashtags: "#HRManagement #TeamLeadership #EmployeeEngagement #FocusOSHR",
    cta: "📱 Get the app at FocusOSHR.com",
    youtube: "📺 Subscribe: youtube.com/@coachlyman",
    website: "🔗 www.focusoshr.com",
    blogLink: "📰 Read more: www.coachlyman.com/blog",
    funnelLink: "🔥 Start here: www.coachlyman.com/funnel/5s-diagnostic-starter",
    funnelCta: "Is your team operating at full capacity? Find out with the 5S Diagnostic Starter:",
    engagementCta: "💬 Question for you: What's the toughest HR challenge you're dealing with right now? Leave a comment and I'll share a strategy to help.",
    actionImage: hrManagementImg,
  },
  "finance": {
    header: "💰 Prism Budget\u2122",
    signature: "\n\n👤 Dr. Lyman Montgomery | Prism Budget",
    hashtags: "#PrismBudget #FinancialControl #MoneyManagement #Budgeting",
    cta: "📱 Get the money app at prismbudget.com",
    youtube: "📺 Subscribe: youtube.com/@coachlyman",
    website: "🔗 www.prismbudget.com",
    blogLink: "📰 Read more: www.coachlyman.com/blog",
    funnelLink: "🔥 Start here: www.coachlyman.com/prism-budget",
    funnelCta: "Take control of your money today. Get the Prism Budget Financial Control System:",
    engagementCta: "💬 Tell me in the comments: What's your biggest financial struggle as a business owner? I'll address your questions in my next post.",
    actionImage: financeImg,
  },
  "general": {
    header: "💡 Coach Lyman",
    signature: "\n\n👤 Dr. Lyman Montgomery | Coach Lyman",
    hashtags: "#CoachLyman #Entrepreneurship #BusinessGrowth #InvestInTransformation",
    cta: "📱 Get the app at focuseddriven.com",
    youtube: "📺 Subscribe: youtube.com/@coachlyman",
    website: "🔗 www.coachlyman.com",
    blogLink: "📰 Read more: www.coachlyman.com/blog",
    funnelLink: "🔥 Start here: www.coachlyman.com/funnel/monetize-me-starter-map",
    funnelCta: "Ready to monetize your expertise? Grab the Monetize Me Starter Map:",
    engagementCta: "💬 I want to hear from you: What questions do you have about growing your business? Drop them below and I'll answer them personally.",
    actionImage: generalImg,
  },
};

type TemplateKey = keyof typeof POST_TEMPLATES;

function formatBrandedPost(templateKey: TemplateKey, body: string, platform: string): string {
  const tmpl = POST_TEMPLATES[templateKey];
  const divider = "━━━━━━━━━━━━━━";

  if (platform === "twitter") {
    // X/Twitter: compact, under 280 chars
    const tweet = `${tmpl.header}\n\n${body}\n\n${tmpl.cta}\n\n${tmpl.hashtags.split(" ").slice(0, 3).join(" ")}`;
    return tweet.slice(0, 280);
  }

  // Full format for Facebook, LinkedIn, Mastodon, etc.
  return `${tmpl.header}\n${divider}\n\n${body}\n\n${divider}\n${tmpl.funnelCta}\n${tmpl.funnelLink}\n${divider}\n\n${tmpl.engagementCta}\n\n${tmpl.cta}\n${tmpl.youtube}\n${tmpl.blogLink}\n${tmpl.signature}\n${tmpl.website}\n${tmpl.hashtags}\n\n📸 [Action Steps Graphic Attached]`;
}

function getActionImage(templateKey: TemplateKey): string {
  return POST_TEMPLATES[templateKey].actionImage;
}

// Weekly Pillar Schedule - content themes per day of week
const WEEKLY_PILLAR_SCHEDULE = [
  { day: 0, dayName: "Sunday", pillar: "Sacred Greeks", emoji: "⛪", color: "text-amber-500", theme: "BGLOs, Sacred (not Sinful), Greek Life Excellence", template: "sacred-greeks" as TemplateKey, sampleBody: "Greek Life was never meant to be just social. It was meant to be sacred. Today, lead with purpose, honor your letters, and invest in transformation." },
  { day: 1, dayName: "Monday", pillar: "DODD Compliance", emoji: "📋", color: "text-teal-500", theme: "Compliance, HR Systems, Agency Operations", template: "dodd-compliance" as TemplateKey, sampleBody: "Starting the week right means starting compliant. Is your agency audit-ready? Your systems should work for you, not against you." },
  { day: 2, dayName: "Tuesday", pillar: "Leadership & Focus", emoji: "🎯", color: "text-blue-500", theme: "Leadership, Productivity, Focus, Goal-Setting", template: "leadership" as TemplateKey, sampleBody: "Leaders don't wait for clarity. They create it. What is one thing you will accomplish today that moves you closer to your vision?" },
  { day: 3, dayName: "Wednesday", pillar: "HR & Management", emoji: "👥", color: "text-sky-500", theme: "HR Best Practices, Team Management, Employee Engagement", template: "hr-management" as TemplateKey, sampleBody: "Great teams aren't built by accident. They're built by intentional leaders who invest in people, systems, and culture." },
  { day: 4, dayName: "Thursday", pillar: "Money & Finance", emoji: "💰", color: "text-emerald-500", theme: "Financial Control, Budgeting, Money Management", template: "finance" as TemplateKey, sampleBody: "Financial freedom starts with clarity. When you control your numbers, you control your future. Start tracking today." },
  { day: 5, dayName: "Friday", pillar: "Free / Open", emoji: "🎉", color: "text-orange-500", theme: "Wins, Testimonials, Weekend Motivation", template: "general" as TemplateKey, sampleBody: "Celebrate your wins this week, no matter how small. Progress is progress. You showed up, and that matters." },
  { day: 6, dayName: "Saturday", pillar: "Free / Open", emoji: "📚", color: "text-rose-500", theme: "Educational Content, Resources, Tools", template: "general" as TemplateKey, sampleBody: "Weekend wisdom: The best investment you can make is in yourself. What are you learning this weekend?" },
];

export function SocialPostCalendar() {
  const queryClient = useQueryClient();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activePlatform, setActivePlatform] = useState("all");
  const [autoPostEnabled, setAutoPostEnabled] = useState(true);
  const [remindersEnabled, setRemindersEnabled] = useState(true);

  // Create post dialog state
  const [showCreate, setShowCreate] = useState(false);
  const [createDate, setCreateDate] = useState("");
  const [createTime, setCreateTime] = useState("09:00");
  const [createPlatforms, setCreatePlatforms] = useState<string[]>(["twitter"]);
  const [createContent, setCreateContent] = useState("");
  const [createStatus, setCreateStatus] = useState("scheduled");
  const [createTemplate, setCreateTemplate] = useState<TemplateKey>("general");

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const { data: scheduledPosts = [], isLoading } = useQuery({
    queryKey: ["social-calendar-posts", year, month],
    queryFn: async () => {
      const start = new Date(year, month, 1).toISOString();
      const end = new Date(year, month + 1, 0, 23, 59, 59).toISOString();
      const { data, error } = await supabase
        .from("social_scheduled_posts")
        .select("*")
        .gte("scheduled_for", start)
        .lte("scheduled_for", end)
        .order("scheduled_for", { ascending: true });
      if (error) throw error;
      return data || [];
    },
  });

  // Fetch published blog posts for import
  const { data: blogPosts = [] } = useQuery({
    queryKey: ["blog-posts-for-import"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("id, title, excerpt, slug, published_at, social_caption")
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data || [];
    },
  });

  const createPostMutation = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Please log in first");
      const scheduledFor = new Date(`${createDate}T${createTime}:00`).toISOString();
      
      // Create a post for each selected platform
      const inserts = createPlatforms.map(platform => ({
        user_id: user.id,
        platform,
        content: createContent,
        scheduled_for: scheduledFor,
        status: createStatus,
      }));
      
      const { error } = await supabase.from("social_scheduled_posts").insert(inserts);
      if (error) throw error;

      // Also insert into social_media_posts for auto-post engine compatibility
      const mediaInserts = createPlatforms.map(platform => ({
        user_id: user.id,
        platform,
        content: createContent,
        scheduled_for: scheduledFor,
        status: createStatus,
      }));
      await supabase.from("social_media_posts").insert(mediaInserts);
    },
    onSuccess: () => {
      toast.success(`Post created for ${createPlatforms.length} platform(s)!`);
      queryClient.invalidateQueries({ queryKey: ["social-calendar-posts"] });
      setShowCreate(false);
      setCreateContent("");
      setCreateStatus("scheduled");
      setCreatePlatforms(["twitter"]);
    },
    onError: (err: any) => toast.error(err.message || "Failed to create post"),
  });

  const postNowMutation = useMutation({
    mutationFn: async (post: any) => {
      // First sync to social_media_posts, then trigger auto-post
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Please log in first");

      // Upsert into social_media_posts
      const { data: mediaPost, error: upsertErr } = await supabase
        .from("social_media_posts")
        .upsert({
          user_id: user.id,
          platform: post.platform,
          content: post.content,
          scheduled_for: post.scheduled_for,
          status: "scheduled",
        }, { onConflict: "id" })
        .select()
        .single();
      
      if (upsertErr) throw upsertErr;

      const { data, error } = await supabase.functions.invoke("auto-post-social", {
        body: { post_id: mediaPost.id },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      // Update calendar post status
      await supabase
        .from("social_scheduled_posts")
        .update({ status: "posted", posted_at: new Date().toISOString(), external_url: data?.url })
        .eq("id", post.id);

      return data;
    },
    onSuccess: (data, post) => {
      toast.success(`Posted to ${post.platform}!${data?.url ? ` View: ${data.url}` : ""}`);
      queryClient.invalidateQueries({ queryKey: ["social-calendar-posts"] });
    },
    onError: (err: any) => toast.error(err.message || "Post failed"),
  });

  const importBlogPostsMutation = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Please log in first");

      // Get blog posts not yet imported
      const { data: existing } = await supabase
        .from("social_scheduled_posts")
        .select("blog_post_id")
        .not("blog_post_id", "is", null);
      
      const existingIds = new Set((existing || []).map(e => e.blog_post_id));
      const toImport = blogPosts.filter(bp => !existingIds.has(bp.id)).slice(0, 10);

      if (toImport.length === 0) {
        toast.info("All published blog posts are already in the calendar.");
        return 0;
      }

      const now = new Date();
      const inserts = toImport.flatMap((bp, i) => {
        const scheduledDate = new Date(now.getTime() + (i + 1) * 24 * 60 * 60 * 1000);
        scheduledDate.setHours(10, 0, 0, 0);
        const content = bp.social_caption || bp.excerpt || `Check out: ${bp.title} - https://www.coachlyman.com/blog/${bp.slug}`;

        return ["twitter", "facebook", "linkedin"].map(platform => ({
          user_id: user.id,
          platform,
          content: content.slice(0, platform === "twitter" ? 280 : 2000),
          scheduled_for: scheduledDate.toISOString(),
          status: "scheduled" as const,
          blog_post_id: bp.id,
        }));
      });

      const { error } = await supabase.from("social_scheduled_posts").insert(inserts);
      if (error) throw error;

      // Also add to social_media_posts for auto-post engine
      const mediaInserts = inserts.map(({ blog_post_id, ...rest }) => rest);
      await supabase.from("social_media_posts").insert(mediaInserts);

      return toImport.length;
    },
    onSuccess: (count) => {
      if (count && count > 0) {
        toast.success(`Imported ${count} blog posts across 3 platforms (X, Facebook, LinkedIn)!`);
        queryClient.invalidateQueries({ queryKey: ["social-calendar-posts"] });
      }
    },
    onError: (err: any) => toast.error(err.message || "Import failed"),
  });

  const testAutoPostMutation = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Please log in first");

      // Create a test post in social_media_posts
      const testContent = `🧪 Auto-post test from Coach Lyman Content Studio - ${new Date().toLocaleString()}`;
      const { data: testPost, error: insertErr } = await supabase
        .from("social_media_posts")
        .insert({
          user_id: user.id,
          platform: "mastodon",
          content: testContent,
          scheduled_for: new Date().toISOString(),
          status: "scheduled",
        })
        .select()
        .single();

      if (insertErr) throw insertErr;

      const { data, error } = await supabase.functions.invoke("auto-post-social", {
        body: { post_id: testPost.id },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: (data) => {
      toast.success(`Test post sent to Mastodon!${data?.url ? ` View: ${data.url}` : ""}`);
    },
    onError: (err: any) => toast.error(`Test failed: ${err.message}`),
  });

  const [showSchedule, setShowSchedule] = useState(false);

  const generateWeekMutation = useMutation({
    mutationFn: async (weeksAhead: number) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Please log in first");

      const now = new Date();
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay() + (weeksAhead * 7));

      const postingPlatforms = ["twitter", "facebook", "linkedin", "mastodon"];
      const inserts: any[] = [];

      for (const sched of WEEKLY_PILLAR_SCHEDULE) {
        const postDate = new Date(startOfWeek);
        postDate.setDate(startOfWeek.getDate() + sched.day);
        postDate.setHours(10, 0, 0, 0);

        if (postDate < now) continue;

        const content = formatBrandedPost(sched.template, sched.sampleBody, "facebook");

        for (const platform of postingPlatforms) {
          const platformContent = formatBrandedPost(sched.template, sched.sampleBody, platform);
          inserts.push({
            user_id: user.id,
            platform,
            content: platformContent,
            scheduled_for: postDate.toISOString(),
            status: "scheduled",
          });
        }
      }

      if (inserts.length === 0) {
        toast.info("No future dates to schedule for this week.");
        return 0;
      }

      const { error } = await supabase.from("social_scheduled_posts").insert(inserts);
      if (error) throw error;

      await supabase.from("social_media_posts").insert(inserts);
      return inserts.length;
    },
    onSuccess: (count) => {
      if (count && count > 0) {
        toast.success(`Generated ${count} pillar-themed posts across the week!`);
        queryClient.invalidateQueries({ queryKey: ["social-calendar-posts"] });
      }
    },
    onError: (err: any) => toast.error(err.message || "Failed to generate week"),
  });

  const filtered = activePlatform === "all"
    ? scheduledPosts
    : scheduledPosts.filter((p) => p.platform === activePlatform);

  const postsByDate = useMemo(() => {
    const map: Record<string, typeof filtered> = {};
    filtered.forEach((p) => {
      const day = new Date(p.scheduled_for).getDate().toString();
      if (!map[day]) map[day] = [];
      map[day].push(p);
    });
    return map;
  }, [filtered]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days: { date: number; inMonth: boolean }[] = [];
    const prevDays = new Date(year, month, 0).getDate();
    for (let i = firstDay - 1; i >= 0; i--) days.push({ date: prevDays - i, inMonth: false });
    for (let d = 1; d <= daysInMonth; d++) days.push({ date: d, inMonth: true });
    const remaining = 42 - days.length;
    for (let d = 1; d <= remaining; d++) days.push({ date: d, inMonth: false });
    return days;
  }, [year, month]);

  const today = new Date();
  const isToday = (d: number) => d === today.getDate() && month === today.getMonth() && year === today.getFullYear();

  const upcoming = filtered
    .filter((p) => (p.status === "scheduled" || p.status === "planned") && new Date(p.scheduled_for) > new Date())
    .slice(0, 5);

  const stats = {
    total: filtered.length,
    planned: filtered.filter((p) => p.status === "planned").length,
    scheduled: filtered.filter((p) => p.status === "scheduled").length,
    posted: filtered.filter((p) => p.status === "posted").length,
  };

  const platformIcon = (platform: string) => PLATFORMS.find((p) => p.key === platform)?.icon || "📋";

  const handleDayClick = (dayNum: number, inMonth: boolean) => {
    if (!inMonth) return;
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
    setCreateDate(dateStr);
    setCreateTime("09:00");
    setCreateContent("");
    setCreatePlatforms(["twitter"]);
    setCreateStatus("scheduled");
    setShowCreate(true);
  };

  const togglePlatform = (key: string) => {
    setCreatePlatforms(prev =>
      prev.includes(key) ? prev.filter(p => p !== key) : [...prev, key]
    );
  };

  return (
    <>
      <Card className="border-accent/20">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-accent" />
              <CardTitle className="text-base">Social Post Calendar</CardTitle>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <Bell className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">Reminders</span>
                <Switch checked={remindersEnabled} onCheckedChange={setRemindersEnabled} className="scale-75" />
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <Send className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">Auto-Post</span>
                <Switch checked={autoPostEnabled} onCheckedChange={setAutoPostEnabled} className="scale-75" />
              </label>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Platform filters + actions */}
          <div className="flex gap-1.5 flex-wrap items-center">
            {PLATFORMS.map((p) => (
              <button
                key={p.key}
                onClick={() => setActivePlatform(p.key)}
                className={`text-[11px] px-2.5 py-1 rounded-full border font-medium transition-all flex items-center gap-1 ${
                  activePlatform === p.key
                    ? `${p.color} bg-accent/10`
                    : "border-border text-muted-foreground hover:border-accent/30"
                }`}
              >
                <span>{p.icon}</span> {p.label}
              </button>
            ))}
            <div className="flex gap-1.5 ml-auto">
              <Button
                size="sm"
                variant="outline"
                className="h-6 px-2.5 text-[11px] gap-1"
                onClick={() => importBlogPostsMutation.mutate()}
                disabled={importBlogPostsMutation.isPending}
              >
                {importBlogPostsMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
                Import Posts
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-6 px-2.5 text-[11px] gap-1"
                onClick={() => testAutoPostMutation.mutate()}
                disabled={testAutoPostMutation.isPending}
              >
                {testAutoPostMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3" />}
                Test Post
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-6 px-2.5 text-[11px] gap-1"
                onClick={() => {
                  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
                  setCreateDate(todayStr);
                  setShowCreate(true);
                }}
              >
                <Plus className="w-3 h-3" /> New Post
              </Button>
            </div>
          </div>

          {/* Mini stats */}
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: "Total", value: stats.total, color: "text-foreground" },
              { label: "Planned", value: stats.planned, color: "text-blue-500" },
              { label: "Queued", value: stats.scheduled, color: "text-purple-500" },
              { label: "Posted", value: stats.posted, color: "text-green-500" },
            ].map((s) => (
              <div key={s.label} className="text-center p-2 rounded-lg bg-muted/30 border border-border/50">
                <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
                <p className="text-[9px] text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Calendar nav */}
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setCurrentDate(new Date(year, month - 1))}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm font-semibold">
              {currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </span>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setCurrentDate(new Date(year, month + 1))}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-px bg-border/30 rounded-lg overflow-hidden">
            {DAYS.map((d) => (
              <div key={d} className="text-center text-[9px] font-semibold text-muted-foreground py-1.5 bg-muted/20">
                {d}
              </div>
            ))}
            {calendarDays.map((day, i) => {
              const dayPosts = day.inMonth ? postsByDate[day.date.toString()] : undefined;
              return (
                <div
                  key={i}
                  onClick={() => handleDayClick(day.date, day.inMonth)}
                  className={`min-h-[40px] p-1 text-center relative cursor-pointer transition-colors hover:bg-accent/10 ${
                    day.inMonth ? "bg-card" : "bg-muted/10"
                  } ${isToday(day.date) && day.inMonth ? "ring-1 ring-accent" : ""}`}
                  title={day.inMonth ? `Click to create post for ${month + 1}/${day.date}` : ""}
                >
                  <span className={`text-[10px] ${day.inMonth ? "text-foreground" : "text-muted-foreground/40"} ${
                    isToday(day.date) && day.inMonth ? "font-bold text-accent" : ""
                  }`}>
                    {day.date}
                  </span>
                  {dayPosts && (
                    <div className="flex flex-wrap gap-0.5 justify-center mt-0.5">
                      {dayPosts.slice(0, 3).map((p, j) => (
                        <span key={j} className="text-[8px] leading-none" title={`${p.platform} (${p.status}): ${p.content.slice(0, 40)}...`}>
                          {platformIcon(p.platform)}
                        </span>
                      ))}
                      {dayPosts.length > 3 && (
                        <span className="text-[7px] text-muted-foreground">+{dayPosts.length - 3}</span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Upcoming posts */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-foreground flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-purple-500" /> Upcoming Posts
              </h3>
              <Badge variant="outline" className="text-[9px]">{upcoming.length} queued</Badge>
            </div>
            {isLoading ? (
              <div className="flex items-center justify-center py-4 text-muted-foreground text-xs gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading...
              </div>
            ) : upcoming.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-xs text-muted-foreground mb-2">No upcoming posts scheduled.</p>
                <div className="flex gap-2 justify-center">
                  <Button size="sm" variant="outline" className="text-xs gap-1" onClick={() => {
                    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
                    setCreateDate(todayStr);
                    setShowCreate(true);
                  }}>
                    <Plus className="w-3 h-3" /> Create Post
                  </Button>
                  <Button size="sm" variant="outline" className="text-xs gap-1" onClick={() => importBlogPostsMutation.mutate()}
                    disabled={importBlogPostsMutation.isPending}>
                    <Download className="w-3 h-3" /> Import Blog Posts
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                {upcoming.map((post) => {
                  const st = STATUS_MAP[post.status] || STATUS_MAP.draft;
                  const StIcon = st.icon;
                  const canAutoPost = API_PLATFORMS.includes(post.platform);
                  return (
                    <div key={post.id} className="flex items-center gap-2.5 p-2.5 rounded-lg border border-border/50 bg-muted/20 group">
                      <span className="text-base">{platformIcon(post.platform)}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-medium text-foreground truncate">{post.content.slice(0, 60)}...</p>
                        <p className="text-[9px] text-muted-foreground">
                          {new Date(post.scheduled_for).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                          {" "}at{" "}
                          {new Date(post.scheduled_for).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                        </p>
                      </div>
                      <Badge variant="outline" className={`text-[9px] ${st.color} border-current/20`}>{st.label}</Badge>
                      {post.status === "scheduled" && canAutoPost && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 px-2 text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => postNowMutation.mutate(post)}
                          disabled={postNowMutation.isPending}
                        >
                          {postNowMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3 mr-1" />}
                          Post Now
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Weekly Pillar Schedule */}
          <div className="p-3 rounded-lg bg-muted/30 border border-accent/20 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold flex items-center gap-1.5">
                <CalendarDays className="w-3.5 h-3.5 text-accent" /> Weekly Content Pillars
              </h3>
              <div className="flex gap-1.5">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 px-2 text-[10px] gap-1"
                  onClick={() => setShowSchedule(!showSchedule)}
                >
                  {showSchedule ? "Hide" : "View"} Schedule
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 px-2 text-[10px] gap-1 border-accent/30 text-accent hover:bg-accent/10"
                  onClick={() => generateWeekMutation.mutate(0)}
                  disabled={generateWeekMutation.isPending}
                >
                  {generateWeekMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3" />}
                  Generate This Week
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-6 px-2 text-[10px] gap-1 border-accent/30 text-accent hover:bg-accent/10"
                  onClick={() => generateWeekMutation.mutate(1)}
                  disabled={generateWeekMutation.isPending}
                >
                  {generateWeekMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3" />}
                  Next Week
                </Button>
              </div>
            </div>

            {showSchedule && (
              <div className="space-y-1">
                {WEEKLY_PILLAR_SCHEDULE.map((sched) => (
                  <div key={sched.day} className="flex items-center gap-2 p-2 rounded border border-border/50 bg-card">
                    <span className="text-base">{sched.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-foreground">{sched.dayName}</span>
                        <Badge variant="outline" className={`text-[8px] px-1.5 ${sched.color} border-current/20`}>
                          {sched.pillar}
                        </Badge>
                      </div>
                      <p className="text-[9px] text-muted-foreground truncate">{sched.theme}</p>
                    </div>
                    <span className="text-[8px] text-muted-foreground/60 hidden md:block">{POST_TEMPLATES[sched.template].hashtags.split(" ").slice(0, 2).join(" ")}</span>
                  </div>
                ))}
              </div>
            )}

            <p className="text-[9px] text-muted-foreground">
              Generate pre-scheduled posts aligned to your content pillars. Posts go to X, Facebook, LinkedIn & Mastodon at 10:00 AM.
            </p>
          </div>

          {/* Auto-post status */}
          <div className="p-3 rounded-lg bg-muted/30 border border-border/50 space-y-2">
            <h3 className="text-xs font-semibold flex items-center gap-1.5">
              <Send className="w-3.5 h-3.5 text-accent" /> Auto-Post Channels
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5">
              {PLATFORMS.filter((p) => p.key !== "all").map((p) => {
                const isApi = API_PLATFORMS.includes(p.key);
                return (
                  <div key={p.key} className="flex items-center gap-1.5 p-1.5 rounded border border-border/50 bg-card">
                    <span className="text-sm">{p.icon}</span>
                    <span className="text-[9px] font-medium flex-1">{p.label}</span>
                    {isApi ? (
                      <CheckCircle className="w-3 h-3 text-green-500" />
                    ) : (
                      <Badge variant="outline" className="text-[7px] px-1 border-blue-500/30 text-blue-500">Manual</Badge>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="text-[9px] text-muted-foreground">
              Posts are auto-published at scheduled times via the auto-post engine. Mastodon, X, Facebook & LinkedIn have API posting. YouTube & Instagram require manual posting.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Create Post Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Plus className="w-4 h-4 text-accent" /> Create Social Post
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* Multi-Platform Selection */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
                Platforms <span className="text-accent">({createPlatforms.length} selected)</span>
              </label>
              <div className="flex gap-1.5 flex-wrap">
                {POST_PLATFORMS.map((p) => {
                  const selected = createPlatforms.includes(p.key);
                  const isApi = API_PLATFORMS.includes(p.key);
                  return (
                    <button
                      key={p.key}
                      onClick={() => togglePlatform(p.key)}
                      className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all flex items-center gap-1.5 ${
                        selected
                          ? `${p.color} bg-accent/10`
                          : "border-border text-muted-foreground hover:border-accent/30"
                      }`}
                    >
                      <span>{p.icon}</span> {p.label}
                      {isApi && selected && <CheckCircle className="w-3 h-3 text-green-500" />}
                    </button>
                  );
                })}
              </div>
              <p className="text-[9px] text-muted-foreground mt-1">Select multiple platforms to cross-post simultaneously</p>
            </div>

            {/* Brand Template */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Brand Template</label>
              <div className="flex gap-1.5 flex-wrap">
                {(Object.entries(POST_TEMPLATES) as [TemplateKey, typeof POST_TEMPLATES[TemplateKey]][]).map(([key, tmpl]) => (
                  <button
                    key={key}
                    onClick={() => {
                      setCreateTemplate(key);
                      // Auto-fill with branded format preview
                      const sched = WEEKLY_PILLAR_SCHEDULE.find(s => s.template === key);
                      const body = sched?.sampleBody || "Your message here...";
                      setCreateContent(formatBrandedPost(key, body, createPlatforms[0] || "facebook"));
                    }}
                    className={`text-[10px] px-2.5 py-1 rounded-full border font-medium transition-all ${
                      createTemplate === key
                        ? "border-accent text-accent bg-accent/10"
                        : "border-border text-muted-foreground hover:border-accent/30"
                    }`}
                  >
                    {tmpl.header.split(" ")[0]} {key.replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase())}
                  </button>
                ))}
              </div>
            </div>

            {/* Status + Date/Time row */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Status</label>
                <Select value={createStatus} onValueChange={setCreateStatus}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((s) => (
                      <SelectItem key={s.value} value={s.value} className="text-xs">
                        <span className={s.color}>{s.label}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Date</label>
                <Input type="date" value={createDate} onChange={(e) => setCreateDate(e.target.value)} className="h-9 text-xs" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Time</label>
                <Input type="time" value={createTime} onChange={(e) => setCreateTime(e.target.value)} className="h-9 text-xs" />
              </div>
            </div>

            {/* Content */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-muted-foreground">Content</label>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-5 px-2 text-[9px] text-accent"
                  onClick={() => {
                    const sched = WEEKLY_PILLAR_SCHEDULE.find(s => s.template === createTemplate);
                    const body = sched?.sampleBody || "Your message here...";
                    setCreateContent(formatBrandedPost(createTemplate, body, createPlatforms[0] || "facebook"));
                  }}
                >
                  ✨ Apply Template
                </Button>
              </div>
              <Textarea
                value={createContent}
                onChange={(e) => setCreateContent(e.target.value)}
                placeholder={`${POST_TEMPLATES[createTemplate].header}\n━━━━━━━━━━━━━━\n\nYour message here...\n\n${POST_TEMPLATES[createTemplate].cta}\n${POST_TEMPLATES[createTemplate].signature}${POST_TEMPLATES[createTemplate].hashtags}`}
                className="min-h-[140px] text-xs resize-none font-mono"
              />
              <div className="flex justify-between mt-1">
                <p className="text-[9px] text-muted-foreground">
                  {createPlatforms.includes("twitter") && createContent.length > 280 
                    ? "⚠️ Content exceeds X/Twitter 280 char limit" 
                    : ""}
                </p>
                <p className="text-[9px] text-muted-foreground">{createContent.length} characters</p>
                <p className="text-[9px] text-muted-foreground">{createContent.length} characters</p>
              </div>

              {/* Action Steps Image Preview */}
              <div className="mt-3 border border-border/40 rounded-lg overflow-hidden">
                <div className="flex items-center gap-1.5 px-2 py-1 bg-muted/30">
                  <Image className="w-3 h-3 text-muted-foreground" />
                  <span className="text-[9px] text-muted-foreground font-medium">Attached Action Steps Graphic</span>
                </div>
                <img 
                  src={getActionImage(createTemplate)} 
                  alt={`${POST_TEMPLATES[createTemplate].header} action steps`}
                  className="w-full max-h-[200px] object-contain bg-background"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" size="sm" onClick={() => setShowCreate(false)} className="text-xs">Cancel</Button>
            <Button
              size="sm"
              className="bg-accent hover:bg-accent/90 text-accent-foreground text-xs gap-1"
              onClick={() => createPostMutation.mutate()}
              disabled={!createContent.trim() || !createDate || createPlatforms.length === 0 || createPostMutation.isPending}
            >
              {createPostMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
              Create {createPlatforms.length > 1 ? `${createPlatforms.length} Posts` : "Post"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default SocialPostCalendar;
