import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Share2, Clock, Send, Sparkles, Loader2, Copy, Check, Trash2, CalendarDays, Zap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const PLATFORMS = [
  { value: "twitter", label: "X / Twitter", icon: "🐦", charLimit: 280 },
  { value: "linkedin", label: "LinkedIn", icon: "💼", charLimit: 3000 },
  { value: "instagram", label: "Instagram", icon: "📸", charLimit: 2200 },
  { value: "mastodon", label: "Mastodon", icon: "🐘", charLimit: 500 },
  { value: "facebook", label: "Facebook", icon: "📘", charLimit: 5000 },
];

const OPTIMAL_TIMES: Record<string, { day: string; time: string; engagement: string }[]> = {
  twitter: [
    { day: "Mon-Fri", time: "8:00 AM", engagement: "High" },
    { day: "Tue-Thu", time: "12:00 PM", engagement: "Peak" },
    { day: "Wed", time: "5:00 PM", engagement: "High" },
  ],
  linkedin: [
    { day: "Tue-Thu", time: "7:30 AM", engagement: "Peak" },
    { day: "Tue-Wed", time: "10:00 AM", engagement: "High" },
  ],
  instagram: [
    { day: "Mon-Fri", time: "11:00 AM", engagement: "High" },
    { day: "Tue", time: "2:00 PM", engagement: "Peak" },
  ],
  mastodon: [
    { day: "Mon-Fri", time: "9:00 AM", engagement: "High" },
    { day: "Wed", time: "12:00 PM", engagement: "Peak" },
  ],
  facebook: [
    { day: "Tue-Thu", time: "9:00 AM", engagement: "High" },
    { day: "Wed", time: "1:00 PM", engagement: "Peak" },
  ],
};

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-amber-500/15 text-amber-700 border-amber-500/30",
  scheduled: "bg-purple-500/15 text-purple-700 border-purple-500/30",
  posted: "bg-green-500/15 text-green-700 border-green-500/30",
};

export function SocialScheduler({ blogPost }: { blogPost?: any }) {
  const queryClient = useQueryClient();
  const [platform, setPlatform] = useState("twitter");
  const [content, setContent] = useState("");
  const [scheduledFor, setScheduledFor] = useState("");
  const [generating, setGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const platformInfo = PLATFORMS.find(p => p.value === platform)!;
  const optimalTimes = OPTIMAL_TIMES[platform] || [];

  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["social-media-posts"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("social_media_posts")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data;
    },
  });

  const createPost = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase.from("social_media_posts").insert({
        user_id: user.id,
        platform,
        content,
        scheduled_for: scheduledFor || null,
        status: scheduledFor ? "scheduled" : "draft",
        blog_post_id: blogPost?.id || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["social-media-posts"] });
      setContent("");
      setScheduledFor("");
      toast.success("Post saved!");
    },
    onError: (e) => toast.error(e.message),
  });

  const deletePost = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("social_media_posts").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["social-media-posts"] });
      toast.success("Post deleted");
    },
  });

  const publishPost = useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase.functions.invoke("auto-post-social", {
        body: { post_id: id, mode: "single" },
      });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || "Failed to publish");
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["social-media-posts"] });
      toast.success(`Posted! ${data?.url ? "View: " + data.url : ""}`);
    },
    onError: (e) => toast.error(e.message),
  });

  const generateFromPost = async () => {
    if (!blogPost) { toast.error("Select a blog post first"); return; }
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("lovable-ai", {
        body: {
          prompt: `Write a ${platformInfo.label} post promoting this blog article. Max ${platformInfo.charLimit} characters. Include relevant hashtags.\n\nTITLE: ${blogPost.title}\nEXCERPT: ${blogPost.excerpt || blogPost.seo_description || ""}\nURL: https://www.coachlyman.com/blog/${blogPost.slug}\n\nWrite the post content only, no explanations.`,
          model: "google/gemini-2.5-flash",
        },
      });
      if (error) throw error;
      setContent(data?.text || data?.content || "");
      toast.success("Social post generated!");
    } catch (err) {
      toast.error("Failed: " + (err as Error).message);
    } finally {
      setGenerating(false);
    }
  };

  const copyContent = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Copied!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const drafts = posts.filter(p => p.status === "draft");
  const scheduled = posts.filter(p => p.status === "scheduled");
  const posted = posts.filter(p => p.status === "posted");

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Share2 className="w-5 h-5 text-primary" /> Social Media Planner
          </CardTitle>
          <CardDescription>Create, schedule, and track social posts with AI generation and optimal timing.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Platform selector */}
          <div className="flex items-center gap-3">
            <Select value={platform} onValueChange={setPlatform}>
              <SelectTrigger className="h-8 w-40 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {PLATFORMS.map(p => (
                  <SelectItem key={p.value} value={p.value} className="text-xs">{p.icon} {p.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {blogPost && (
              <Button variant="outline" size="sm" className="text-xs gap-1" onClick={generateFromPost} disabled={generating}>
                {generating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                Generate from Post
              </Button>
            )}
          </div>

          {/* Optimal times */}
          <div className="p-2 rounded border bg-primary/5 border-primary/20">
            <p className="text-[10px] font-medium text-primary mb-1">⏰ Best Times for {platformInfo.label}:</p>
            <div className="flex gap-2 flex-wrap">
              {optimalTimes.map((t, i) => (
                <Badge key={i} variant="outline" className="text-[9px]">{t.day} {t.time} ({t.engagement})</Badge>
              ))}
            </div>
          </div>

          {/* Composer */}
          <div className="space-y-2">
            <div className="relative">
              <Textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder={`Write your ${platformInfo.label} post...`}
                className="text-xs min-h-[80px]"
                maxLength={platformInfo.charLimit}
              />
              <span className={`absolute bottom-2 right-2 text-[10px] ${content.length > platformInfo.charLimit * 0.9 ? "text-destructive" : "text-muted-foreground"}`}>
                {content.length}/{platformInfo.charLimit}
              </span>
            </div>

            {content && (
              <div className="p-3 rounded-lg border bg-muted/30">
                <p className="text-[10px] font-medium text-muted-foreground mb-1">{platformInfo.icon} Preview</p>
                <p className="text-xs whitespace-pre-wrap">{content}</p>
              </div>
            )}

            <div className="flex items-center gap-2">
              <Input
                type="datetime-local"
                value={scheduledFor}
                onChange={e => setScheduledFor(e.target.value)}
                className="h-8 text-xs w-48"
                min={new Date().toISOString().slice(0, 16)}
              />
              <Button size="sm" className="text-xs gap-1" onClick={() => createPost.mutate()} disabled={!content.trim() || createPost.isPending}>
                {createPost.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : scheduledFor ? <Clock className="w-3 h-3" /> : <Send className="w-3 h-3" />}
                {scheduledFor ? "Schedule" : "Save Draft"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats bar */}
      <div className="flex gap-3">
        <Badge variant="outline" className={`text-xs gap-1 ${STATUS_COLORS.draft}`}>{drafts.length} Drafts</Badge>
        <Badge variant="outline" className={`text-xs gap-1 ${STATUS_COLORS.scheduled}`}>{scheduled.length} Scheduled</Badge>
        <Badge variant="outline" className={`text-xs gap-1 ${STATUS_COLORS.posted}`}>{posted.length} Posted</Badge>
      </div>

      {/* Post queue */}
      {isLoading ? (
        <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      ) : posts.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2"><CalendarDays className="w-4 h-4" /> Post Queue ({posts.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {posts.slice(0, 20).map(post => {
              const pInfo = PLATFORMS.find(p => p.value === post.platform);
              return (
                <div key={post.id} className="flex items-start gap-2 p-2 rounded border">
                  <span className="text-sm">{pInfo?.icon || "📱"}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] text-muted-foreground">{post.content?.substring(0, 80)}...</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className={`text-[9px] ${STATUS_COLORS[post.status] || ""}`}>{post.status}</Badge>
                      {post.scheduled_for && (
                        <span className="text-[9px] text-primary">{new Date(post.scheduled_for).toLocaleString()}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {post.status !== "posted" && ["mastodon", "facebook"].includes(post.platform) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-1.5 text-[9px] gap-0.5 text-primary hover:text-primary"
                        onClick={() => publishPost.mutate(post.id)}
                        disabled={publishPost.isPending}
                      >
                        {publishPost.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Zap className="w-3 h-3" />}
                        Post
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => copyContent(post.id, post.content)}>
                      {copiedId === post.id ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                    </Button>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive/60" onClick={() => deletePost.mutate(post.id)}>
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
