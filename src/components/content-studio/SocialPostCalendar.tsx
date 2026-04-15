import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { CalendarDays, ChevronLeft, ChevronRight, Bell, Send, Clock, CheckCircle, AlertCircle, Loader2, Plus, X } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const PLATFORMS = [
  { key: "all", label: "All", icon: "📋", color: "border-accent text-accent" },
  { key: "facebook", label: "Facebook", icon: "📘", color: "border-blue-600 text-blue-600" },
  { key: "linkedin", label: "LinkedIn", icon: "💼", color: "border-sky-600 text-sky-600" },
  { key: "twitter", label: "X", icon: "🐦", color: "border-foreground text-foreground" },
  { key: "instagram", label: "Instagram", icon: "📸", color: "border-pink-500 text-pink-500" },
  { key: "youtube", label: "YouTube", icon: "🎬", color: "border-red-500 text-red-500" },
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
  const [createPlatform, setCreatePlatform] = useState("twitter");
  const [createContent, setCreateContent] = useState("");
  const [createStatus, setCreateStatus] = useState("scheduled");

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

  const createPostMutation = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Please log in first");
      const scheduledFor = new Date(`${createDate}T${createTime}:00`).toISOString();
      const { error } = await supabase.from("social_scheduled_posts").insert({
        user_id: user.id,
        platform: createPlatform,
        content: createContent,
        scheduled_for: scheduledFor,
        status: createStatus,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Post created!");
      queryClient.invalidateQueries({ queryKey: ["social-calendar-posts"] });
      setShowCreate(false);
      setCreateContent("");
      setCreateStatus("scheduled");
    },
    onError: (err: any) => toast.error(err.message || "Failed to create post"),
  });

  const postNowMutation = useMutation({
    mutationFn: async (post: any) => {
      const { data, error } = await supabase.functions.invoke("auto-post-social", {
        body: { platform: post.platform, content: post.content, postId: post.id },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (_, post) => {
      toast.success(`Posted to ${post.platform}`);
      queryClient.invalidateQueries({ queryKey: ["social-calendar-posts"] });
    },
    onError: (err: any) => toast.error(err.message || "Post failed"),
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
    setCreatePlatform("twitter");
    setCreateStatus("scheduled");
    setShowCreate(true);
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
          {/* Platform filters */}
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
            <Button
              size="sm"
              variant="outline"
              className="h-6 px-2.5 text-[11px] gap-1 ml-auto"
              onClick={() => {
                const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
                setCreateDate(todayStr);
                setShowCreate(true);
              }}
            >
              <Plus className="w-3 h-3" /> New Post
            </Button>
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
                <Button size="sm" variant="outline" className="text-xs gap-1" onClick={() => {
                  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
                  setCreateDate(todayStr);
                  setShowCreate(true);
                }}>
                  <Plus className="w-3 h-3" /> Create your first post
                </Button>
              </div>
            ) : (
              <div className="space-y-1.5">
                {upcoming.map((post) => {
                  const st = STATUS_MAP[post.status] || STATUS_MAP.draft;
                  const StIcon = st.icon;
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
                      {post.status === "scheduled" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 px-2 text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => postNowMutation.mutate(post)}
                          disabled={postNowMutation.isPending}
                        >
                          <Send className="w-3 h-3 mr-1" /> Post Now
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Auto-post status */}
          <div className="p-3 rounded-lg bg-muted/30 border border-border/50 space-y-2">
            <h3 className="text-xs font-semibold flex items-center gap-1.5">
              <Send className="w-3.5 h-3.5 text-accent" /> Auto-Post Channels
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-1.5">
              {PLATFORMS.filter((p) => p.key !== "all").map((p) => (
                <div key={p.key} className="flex items-center gap-1.5 p-1.5 rounded border border-border/50 bg-card">
                  <span className="text-sm">{p.icon}</span>
                  <span className="text-[9px] font-medium flex-1">{p.label}</span>
                  <CheckCircle className="w-3 h-3 text-green-500" />
                </div>
              ))}
            </div>
            <p className="text-[9px] text-muted-foreground">
              Posts are auto-published at scheduled times via the auto-post engine. YouTube uploads use the video pipeline.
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
            {/* Platform */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Platform</label>
              <div className="flex gap-1.5 flex-wrap">
                {POST_PLATFORMS.map((p) => (
                  <button
                    key={p.key}
                    onClick={() => setCreatePlatform(p.key)}
                    className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all flex items-center gap-1.5 ${
                      createPlatform === p.key
                        ? `${p.color} bg-accent/10`
                        : "border-border text-muted-foreground hover:border-accent/30"
                    }`}
                  >
                    <span>{p.icon}</span> {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Status */}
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

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-3">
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
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Content</label>
              <Textarea
                value={createContent}
                onChange={(e) => setCreateContent(e.target.value)}
                placeholder="Write your post content..."
                className="min-h-[100px] text-xs resize-none"
              />
              <p className="text-[9px] text-muted-foreground mt-1 text-right">{createContent.length} characters</p>
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" size="sm" onClick={() => setShowCreate(false)} className="text-xs">Cancel</Button>
            <Button
              size="sm"
              className="bg-accent hover:bg-accent/90 text-accent-foreground text-xs gap-1"
              onClick={() => createPostMutation.mutate()}
              disabled={!createContent.trim() || !createDate || createPostMutation.isPending}
            >
              {createPostMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
              Create Post
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default SocialPostCalendar;