import { useCallback, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ImageIcon, Sparkles, Loader2, Zap, BarChart3 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

interface OptimizeSectionProps {
  thumbnailScores: Record<string, any>;
  setThumbnailScores: (scores: Record<string, any>) => void;
  isGenerating: boolean;
}

export function OptimizeSection({ thumbnailScores, setThumbnailScores, isGenerating }: OptimizeSectionProps) {
  const queryClient = useQueryClient();
  const batchAbortRef = useRef(false);
  const [batchImageResults, setBatchImageResults] = useState<any[]>([]);
  const [batchProgress, setBatchProgress] = useState<{ running: boolean; completed: number; remaining: number; totalEligible: number }>({
    running: false, completed: 0, remaining: 0, totalEligible: 0,
  });

  const scoreThumbnails = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("ai-blog-worker", { body: { action: "score_thumbnails" } });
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

  const runTestThumbnails = useCallback(async (quality: "fast" | "high" = "fast") => {
    batchAbortRef.current = false;
    setBatchImageResults([]);
    setBatchProgress({ running: true, completed: 0, remaining: 0, totalEligible: 0 });
    try {
      const { data, error } = await supabase.functions.invoke("generate-blog-thumbnails", { body: { quality, limit: 3, offset: 0, only_unsplash: true } });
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
        if (batchAbortRef.current) { toast.info("Batch generation stopped."); break; }
        const { data, error } = await supabase.functions.invoke("generate-blog-thumbnails", { body: { quality, limit: batchSize, offset, only_unsplash: true } });
        if (error) throw error;
        if (data?.error) throw new Error(data.error);
        const batchResults = data.results || [];
        allResults = [...allResults, ...batchResults];
        setBatchImageResults([...allResults]);
        const succeeded = allResults.filter((r: any) => r.status === "success").length;
        setBatchProgress({ running: true, completed: succeeded, remaining: data.summary?.remaining || 0, totalEligible: data.summary?.totalEligible || 0 });
        toast.success(`Batch ${Math.ceil(offset / batchSize) + 1}: ${data.summary?.succeeded || 0} generated`);
        if (data.done || batchResults.length === 0 || (data.summary?.remaining || 0) === 0) break;
        offset = data.summary?.nextOffset || (offset + batchSize);
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    } catch (err) {
      toast.error("Thumbnail generation failed: " + (err as Error).message);
    } finally {
      setBatchProgress((prev) => ({ ...prev, running: false }));
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
    }
  }, [queryClient]);

  const allIsGenerating = isGenerating || scoreThumbnails.isPending || batchProgress.running;

  return (
    <section className="py-6 border-b border-border bg-muted/20">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-secondary/20 flex items-center justify-center text-xs font-bold text-secondary">2</div>
            <h2 className="text-lg font-semibold">Optimize</h2>
            <span className="text-xs text-muted-foreground ml-1">Thumbnails, SEO & quality</span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Button onClick={() => scoreThumbnails.mutate()} disabled={allIsGenerating} variant="outline" className="h-auto py-3 flex-col gap-1">
              {scoreThumbnails.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageIcon className="w-5 h-5" />}
              <span className="text-xs font-medium">Score Thumbnails</span>
            </Button>
            <Button onClick={() => runTestThumbnails("fast")} disabled={allIsGenerating} variant="outline" className="border-accent text-accent hover:bg-accent/10 h-auto py-3 flex-col gap-1">
              {batchProgress.running ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageIcon className="w-5 h-5" />}
              <span className="text-xs font-medium">Test AI Thumbs (3)</span>
            </Button>
            <Button
              onClick={() => batchProgress.running ? (batchAbortRef.current = true) : runBatchThumbnails("fast")}
              disabled={allIsGenerating && !batchProgress.running}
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
              <p className="text-sm font-medium mb-2">✅ {batchImageResults.filter((r: any) => r.status === "success").length} generated, {batchImageResults.filter((r: any) => r.status === "failed").length} failed</p>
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
  );
}
