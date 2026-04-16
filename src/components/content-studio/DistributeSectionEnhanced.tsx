import { useCallback, useRef, useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Mail, FolderOpen, Video, Globe, Loader2, Linkedin, BookOpen, PenTool, Twitter, Share2, Copy, ExternalLink, Rss, Clock, Check, Send, Calendar, Youtube } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Link } from "react-router-dom";

function PlatformCard({ icon: Icon, label, description, href, badge }: { icon: any; label: string; description: string; href: string; badge?: string }) {
  return (
    <Link to={href}>
      <Card className="hover:border-accent/50 transition-colors cursor-pointer h-full">
        <CardContent className="pt-5 pb-4 text-center space-y-1.5">
          <Icon className="w-6 h-6 mx-auto text-accent" />
          <p className="text-xs font-semibold">{label}</p>
          <p className="text-[10px] text-muted-foreground leading-snug">{description}</p>
          {badge && <Badge variant="outline" className="text-[9px] border-accent/30 text-accent">{badge}</Badge>}
        </CardContent>
      </Card>
    </Link>
  );
}

function copyForPlatform(post: any, platform: string) {
  const canonical = `https://www.coachlyman.com/blog/${post.slug}`;
  let text = "";
  if (platform === "linkedin") {
    text = `${post.title}\n\n${post.excerpt || post.seo_description || ""}\n\n🔗 Read more: ${canonical}\n\n#Leadership #Coaching #FocusDriven`;
  } else if (platform === "medium") {
    text = `# ${post.title}\n\n${post.content?.substring(0, 2000) || ""}\n\n---\n*Originally published at [coachlyman.com](${canonical})*`;
  } else if (platform === "substack") {
    text = `${post.title}\n\n${post.content?.substring(0, 2000) || ""}\n\nOriginally published at ${canonical}`;
  } else if (platform === "devto") {
    text = `---\ntitle: ${post.title}\npublished: true\ntags: ${post.category}\ncanonical_url: ${canonical}\n---\n\n${post.content?.substring(0, 3000) || ""}`;
  }
  navigator.clipboard.writeText(text);
  toast.success(`${platform} content copied with canonical link!`);
}

export function DistributeSectionEnhanced({ posts }: { posts: any[] }) {
  const queryClient = useQueryClient();
  const bulkSyncAbortRef = useRef(false);
  const [bulkSyndicating, setBulkSyndicating] = useState(false);
  const [bulkSyncProgress, setBulkSyncProgress] = useState({ completed: 0, failed: 0, total: 0 });
  const [selectedPostId, setSelectedPostId] = useState<string>("");
  const [copiedPlatform, setCopiedPlatform] = useState<string | null>(null);

  const published = useMemo(() => posts.filter(p => p.status === "published"), [posts]);
  const selectedPost = published.find(p => p.id === selectedPostId);

  const handleBulkSyndicateToMastodon = useCallback(async () => {
    const unsyndicated = posts.filter(
      (p: any) => p.status === "published" && !((p.syndicated_to as string[]) || []).includes("Mastodon")
    );
    if (unsyndicated.length === 0) { toast.info("All published posts are already syndicated!"); return; }
    bulkSyncAbortRef.current = false;
    setBulkSyndicating(true);
    setBulkSyncProgress({ completed: 0, failed: 0, total: unsyndicated.length });
    let completed = 0, failed = 0;
    for (const post of unsyndicated) {
      if (bulkSyncAbortRef.current) { toast.info("Bulk syndication stopped."); break; }
      try {
        const { data, error } = await supabase.functions.invoke("post-to-mastodon", { body: { post_id: post.id } });
        if (error || data?.error) throw new Error(data?.error || error?.message);
        completed++;
      } catch { failed++; }
      setBulkSyncProgress({ completed, failed, total: unsyndicated.length });
      if (!bulkSyncAbortRef.current) await new Promise(r => setTimeout(r, 5000));
    }
    setBulkSyndicating(false);
    queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
    toast.success(`Bulk syndication complete: ${completed} posted, ${failed} failed`);
  }, [posts, queryClient]);

  const handleCopyForPlatform = (platform: string) => {
    if (!selectedPost) { toast.error("Select a post first"); return; }
    copyForPlatform(selectedPost, platform);
    setCopiedPlatform(platform);
    // Mark as syndicated in DB
    const current = (selectedPost.syndicated_to as string[]) || [];
    if (!current.includes(platform)) {
      supabase.from("blog_posts").update({ syndicated_to: [...current, platform] }).eq("id", selectedPost.id).then(() => {
        queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
      });
    }
    setTimeout(() => setCopiedPlatform(null), 2000);
  };

  const publishedCount = published.length;
  const syndicatedCount = posts.filter(p => ((p.syndicated_to as string[]) || []).length > 0).length;

  // RSS feed URL
  const rssFeedUrl = `${window.location.origin}/rss.xml`;

  return (
    <section className="py-6 border-b border-dark-section-foreground/10 bg-dark-section text-dark-section-foreground">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-accent/15 flex items-center justify-center text-xs font-bold text-accent">3</div>
              <h2 className="text-lg font-semibold">Distribute</h2>
              <span className="text-xs text-muted-foreground ml-1">Syndicate, email & social</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-[10px]">{publishedCount} published</Badge>
              <Badge variant="outline" className="text-[10px] border-accent/30 text-accent">{syndicatedCount} syndicated</Badge>
            </div>
          </div>

          {/* Internal tools */}
          <div>
            <p className="text-[11px] text-muted-foreground font-medium mb-2 uppercase tracking-wider">Internal Tools</p>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <PlatformCard icon={Mail} label="Broadcasts" description="Email & SMS campaigns" href="/admin/broadcasts" badge="Email + SMS" />
              <PlatformCard icon={FolderOpen} label="Media Gallery" description="Manage images & assets" href="/media-gallery" />
              <PlatformCard icon={Video} label="Video Generator" description="AI video from text" href="/video-generator" badge="AI" />
              <PlatformCard icon={Youtube} label="YouTube Queue" description="Schedule auto-publish uploads" href="/content-admin?mode=create&tab=youtube-queue" badge="Auto-publish" />
              <PlatformCard icon={Share2} label="Syndication Queue" description="Manage cross-posting" href="/content-admin?mode=create" />
            </div>
          </div>

          {/* RSS Feed */}
          <Card className="border-accent/20">
            <CardContent className="pt-4 pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Rss className="w-4 h-4 text-accent" />
                  <div>
                    <p className="text-xs font-medium">RSS Feed Auto-Distribution</p>
                    <p className="text-[10px] text-muted-foreground">Subscribers & aggregators get new posts automatically</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Input value={rssFeedUrl} readOnly className="text-[10px] h-7 w-48 bg-muted/30" />
                  <Button size="sm" variant="outline" className="h-7 text-[10px]" onClick={() => { navigator.clipboard.writeText(rssFeedUrl); toast.success("RSS URL copied!"); }}>
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cross-posting with content formatter */}
          <div>
            <p className="text-[11px] text-muted-foreground font-medium mb-2 uppercase tracking-wider">Cross-Post to Platforms</p>
            
            {/* Post selector */}
            <div className="mb-3">
              <select
                value={selectedPostId}
                onChange={(e) => setSelectedPostId(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-md border bg-background"
              >
                <option value="">Select a post to cross-post...</option>
                {published.slice(0, 30).map(p => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {/* Mastodon - API automated */}
              <Button
                onClick={() => bulkSyndicating ? (bulkSyncAbortRef.current = true) : handleBulkSyndicateToMastodon()}
                variant="outline"
                className={`h-auto py-3 flex-col gap-1 ${bulkSyndicating ? "border-destructive text-destructive" : "border-accent text-accent hover:bg-accent/10"}`}
              >
                {bulkSyndicating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Globe className="w-5 h-5" />}
                <span className="text-[10px] font-medium">{bulkSyndicating ? "Stop" : "Mastodon"}</span>
                <Badge variant="outline" className="text-[8px] px-1 border-green-500/40 text-green-600">API</Badge>
              </Button>

              {/* Formatted copy platforms */}
              {[
                { key: "facebook", icon: Globe, label: "Facebook", url: "https://www.facebook.com/", apiReady: true },
                { key: "instagram", icon: ExternalLink, label: "Instagram", url: "https://www.instagram.com/", apiReady: false },
                { key: "linkedin", icon: Linkedin, label: "LinkedIn", url: "https://www.linkedin.com/feed/", apiReady: true },
                { key: "medium", icon: BookOpen, label: "Medium", url: "https://medium.com/new-story", apiReady: false },
                { key: "substack", icon: PenTool, label: "Substack", url: "https://substack.com", apiReady: false },
                { key: "devto", icon: ExternalLink, label: "Dev.to", url: "https://dev.to/new", apiReady: false },
                { key: "twitter", icon: Twitter, label: "X / Twitter", url: "https://twitter.com/compose/tweet", apiReady: true },
              ].map((platform) => (
                <div key={platform.key} className="flex flex-col gap-1">
                  <Button
                    variant="outline"
                    className={`h-auto py-3 flex-col gap-1 ${platform.apiReady ? "border-green-500/30 hover:border-green-500/50" : "hover:border-accent/50"}`}
                    onClick={() => {
                      handleCopyForPlatform(platform.key);
                      window.open(platform.url, "_blank");
                    }}
                    disabled={!selectedPost}
                  >
                    <platform.icon className="w-5 h-5" />
                    <span className="text-[10px] font-medium">{platform.label}</span>
                    <Badge variant="outline" className={`text-[8px] px-1 ${
                      copiedPlatform === platform.key
                        ? "border-green-500/40 text-green-600"
                        : platform.apiReady
                          ? "border-green-500/40 text-green-600"
                          : "border-blue-500/30 text-blue-500"
                    }`}>
                      {copiedPlatform === platform.key ? <Check className="w-2.5 h-2.5" /> : platform.apiReady ? "API Ready" : "Copy+Open"}
                    </Badge>
                  </Button>
                </div>
              ))}
            </div>
            {!selectedPost && (
              <p className="text-[10px] text-muted-foreground mt-2">☝️ Select a post above to format & copy content for each platform with canonical links</p>
            )}
          </div>

          {/* Progress bar */}
          {bulkSyndicating && (
            <div className="p-3 rounded-lg border bg-muted/30">
              <div className="flex items-center gap-2 mb-2">
                <Loader2 className="w-4 h-4 animate-spin text-accent" />
                <p className="text-sm font-medium">Syndicating... {bulkSyncProgress.completed + bulkSyncProgress.failed}/{bulkSyncProgress.total}</p>
              </div>
              <div className="w-full bg-muted rounded-full h-2 mb-1">
                <div className="bg-accent h-2 rounded-full transition-all duration-500" style={{ width: bulkSyncProgress.total > 0 ? `${((bulkSyncProgress.completed + bulkSyncProgress.failed) / bulkSyncProgress.total) * 100}%` : '0%' }} />
              </div>
              <p className="text-xs text-muted-foreground">✅ {bulkSyncProgress.completed} · ❌ {bulkSyncProgress.failed} · 5s delay</p>
            </div>
          )}

          {/* Social Scheduler link */}
          <Card className="border-dashed border-accent/30">
            <CardContent className="pt-4 pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-accent" />
                  <p className="text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">Schedule posts</span> with optimal timing in{" "}
                    <span className="text-accent font-medium">Create → Social Scheduler</span>
                  </p>
                </div>
                <Link to="/content-admin?mode=create&tab=social">
                  <Button size="sm" variant="outline" className="text-xs gap-1">
                    <Clock className="w-3 h-3" /> Open Scheduler
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
