import { useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mail, FolderOpen, Video, Globe, Loader2, Linkedin, BookOpen, PenTool, Twitter, Share2, Copy, ExternalLink } from "lucide-react";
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

export function DistributeSectionEnhanced({ posts }: { posts: any[] }) {
  const queryClient = useQueryClient();
  const bulkSyncAbortRef = useRef(false);
  const [bulkSyndicating, setBulkSyndicating] = useState(false);
  const [bulkSyncProgress, setBulkSyncProgress] = useState({ completed: 0, failed: 0, total: 0 });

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

  const publishedCount = posts.filter(p => p.status === "published").length;
  const syndicatedCount = posts.filter(p => ((p.syndicated_to as string[]) || []).length > 0).length;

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
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <PlatformCard icon={Mail} label="Broadcasts" description="Email & SMS campaigns" href="/admin/broadcasts" badge="Email + SMS" />
              <PlatformCard icon={FolderOpen} label="Media Gallery" description="Manage images & assets" href="/media-gallery" />
              <PlatformCard icon={Video} label="Video Generator" description="AI video from text" href="/video-generator" badge="AI" />
              <PlatformCard icon={Share2} label="Syndication Queue" description="Manage cross-posting" href="/content-admin?mode=create" />
            </div>
          </div>

          {/* External platforms */}
          <div>
            <p className="text-[11px] text-muted-foreground font-medium mb-2 uppercase tracking-wider">Cross-Post to Platforms</p>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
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

              {/* Manual platforms with copy */}
              {[
                { icon: Linkedin, label: "LinkedIn", url: "https://www.linkedin.com/feed/" },
                { icon: BookOpen, label: "Medium", url: "https://medium.com/new-story" },
                { icon: PenTool, label: "Substack", url: "https://substack.com" },
                { icon: Twitter, label: "X / Twitter", url: "https://twitter.com/compose/tweet" },
              ].map((platform) => (
                <Button
                  key={platform.label}
                  variant="outline"
                  className="h-auto py-3 flex-col gap-1 hover:border-accent/50"
                  onClick={() => window.open(platform.url, "_blank")}
                >
                  <platform.icon className="w-5 h-5" />
                  <span className="text-[10px] font-medium">{platform.label}</span>
                  <Badge variant="outline" className="text-[8px] px-1 border-muted-foreground/30 text-muted-foreground">Manual</Badge>
                </Button>
              ))}
            </div>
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
        </div>
      </div>
    </section>
  );
}
