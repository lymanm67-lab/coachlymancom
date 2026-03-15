import { useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Mail, FolderOpen, Video, Globe, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function DistributeSection({ posts }: { posts: any[] }) {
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

  return (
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
              <Mail className="w-5 h-5 text-accent" /><span className="text-xs font-medium">Broadcasts</span>
            </a>
            <a href="/media-gallery" className="flex flex-col items-center justify-center gap-1 p-3 rounded-lg border bg-background hover:border-accent/50 transition-colors text-center">
              <FolderOpen className="w-5 h-5 text-accent" /><span className="text-xs font-medium">Media Gallery</span>
            </a>
            <a href="/video-generator" className="flex flex-col items-center justify-center gap-1 p-3 rounded-lg border bg-background hover:border-accent/50 transition-colors text-center">
              <Video className="w-5 h-5 text-accent" /><span className="text-xs font-medium">Video Generator</span>
            </a>
            <Button
              onClick={() => bulkSyndicating ? (bulkSyncAbortRef.current = true) : handleBulkSyndicateToMastodon()}
              variant="outline"
              className={`h-auto py-3 flex-col gap-1 ${bulkSyndicating ? "border-destructive text-destructive" : "border-accent text-accent hover:bg-accent/10"}`}
            >
              {bulkSyndicating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Globe className="w-5 h-5" />}
              <span className="text-xs font-medium">{bulkSyndicating ? "Stop Syndication" : "Bulk → Mastodon"}</span>
            </Button>
          </div>
          {bulkSyndicating && (
            <div className="p-3 rounded-lg border bg-muted/30 mt-3">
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
