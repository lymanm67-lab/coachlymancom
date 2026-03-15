import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Share2, Plus, Clock, Send, Sparkles, Loader2, Copy, Check, Globe, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ScheduledPost {
  id: string;
  platform: string;
  content: string;
  scheduledFor: string;
  status: "draft" | "scheduled" | "posted";
}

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
    { day: "Wed", time: "12:00 PM", engagement: "High" },
  ],
  instagram: [
    { day: "Mon-Fri", time: "11:00 AM", engagement: "High" },
    { day: "Tue", time: "2:00 PM", engagement: "Peak" },
    { day: "Thu", time: "7:00 PM", engagement: "High" },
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

export function SocialScheduler({ blogPost }: { blogPost?: any }) {
  const [posts, setPosts] = useState<ScheduledPost[]>([]);
  const [platform, setPlatform] = useState("twitter");
  const [content, setContent] = useState("");
  const [scheduledFor, setScheduledFor] = useState("");
  const [generating, setGenerating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const platformInfo = PLATFORMS.find(p => p.value === platform)!;
  const optimalTimes = OPTIMAL_TIMES[platform] || [];

  const generateFromPost = async () => {
    if (!blogPost) {
      toast.error("Select a blog post first");
      return;
    }
    setGenerating(true);
    try {
      const prompt = `Write a ${platformInfo.label} post promoting this blog article. Max ${platformInfo.charLimit} characters. Include relevant hashtags.

TITLE: ${blogPost.title}
EXCERPT: ${blogPost.excerpt || blogPost.seo_description || ""}
URL: https://www.coachlyman.com/blog/${blogPost.slug}
CATEGORY: ${blogPost.category}

Write the post content only, no explanations. Make it engaging and platform-appropriate for ${platformInfo.label}.`;

      const { data, error } = await supabase.functions.invoke("lovable-ai", {
        body: { prompt, model: "google/gemini-2.5-flash" },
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

  const addPost = () => {
    if (!content.trim()) return;
    setPosts([...posts, {
      id: crypto.randomUUID(),
      platform,
      content,
      scheduledFor,
      status: scheduledFor ? "scheduled" : "draft",
    }]);
    setContent("");
    setScheduledFor("");
    toast.success("Post added to queue");
  };

  const copyContent = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Copied!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const removePost = (id: string) => setPosts(posts.filter(p => p.id !== id));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Share2 className="w-5 h-5 text-primary" /> Social Media Scheduler
        </CardTitle>
        <CardDescription>
          Create, preview, and schedule social posts with optimal timing suggestions.
        </CardDescription>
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
              <Badge key={i} variant="outline" className="text-[9px]">
                {t.day} {t.time} ({t.engagement})
              </Badge>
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

          {/* Post preview */}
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
            <Button size="sm" className="text-xs gap-1" onClick={addPost} disabled={!content.trim()}>
              {scheduledFor ? <Clock className="w-3 h-3" /> : <Send className="w-3 h-3" />}
              {scheduledFor ? "Schedule" : "Add to Queue"}
            </Button>
          </div>
        </div>

        {/* Queue */}
        {posts.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Queue ({posts.length})</p>
            {posts.map(post => {
              const pInfo = PLATFORMS.find(p => p.value === post.platform);
              return (
                <div key={post.id} className="flex items-start gap-2 p-2 rounded border">
                  <span className="text-sm">{pInfo?.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] text-muted-foreground truncate">{post.content.substring(0, 60)}...</p>
                    {post.scheduledFor && (
                      <p className="text-[9px] text-primary">{new Date(post.scheduledFor).toLocaleString()}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => copyContent(post.id, post.content)}>
                      {copiedId === post.id ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                    </Button>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-muted-foreground" onClick={() => removePost(post.id)}>×</Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
