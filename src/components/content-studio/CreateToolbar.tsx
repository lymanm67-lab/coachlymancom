import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FileText, Sparkles, Lightbulb, Search, TrendingUp, Loader2, Target, CalendarDays, Clapperboard } from "lucide-react";

interface CreateToolbarProps {
  siteUrl: string;
  setSiteUrl: (url: string) => void;
  analyzingSite: boolean;
  publishingNext: boolean;
  isGenerating: boolean;
  onAnalyzeSite: () => void;
  onPublishNext: () => void;
  onGenerateBlog: () => void;
  onGenerateSuggestions: () => void;
  onWeeklyBatch: () => void;
  onScanAndRespond: () => void;
  onEvaluateTrends: () => void;
  onVideoScripts: () => void;
  generateBlogPending: boolean;
  generateSuggestionsPending: boolean;
  weeklyBatchPending: boolean;
  scanAndRespondPending: boolean;
  evaluateTrendsPending: boolean;
}

export function CreateToolbar(props: CreateToolbarProps) {
  return (
    <div className="space-y-4">
      <Card className="border-2 border-accent/20 bg-accent/5">
        <CardContent className="pt-4 space-y-3">
          <div className="flex gap-2">
            <Input value={props.siteUrl} onChange={(e) => props.setSiteUrl(e.target.value)} placeholder="https://example.com" className="flex-1" />
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button onClick={props.onAnalyzeSite} disabled={props.analyzingSite || !props.siteUrl} className="bg-accent hover:bg-accent/90">
              {props.analyzingSite ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Target className="w-4 h-4 mr-2" />}
              {props.analyzingSite ? "Analyzing..." : "Generate 30-Day Plan"}
            </Button>
            <Button onClick={props.onPublishNext} disabled={props.publishingNext} variant="outline">
              {props.publishingNext ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CalendarDays className="w-4 h-4 mr-2" />}
              Publish Next
            </Button>
          </div>
          {props.analyzingSite && (
            <p className="text-sm text-muted-foreground animate-pulse">Scraping site, analyzing niche, and generating 30-day keyword-targeted content plan... 30-60s.</p>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <Button onClick={props.onGenerateBlog} disabled={props.isGenerating} className="bg-accent hover:bg-accent/90 h-auto py-3 flex-col gap-1">
          {props.generateBlogPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
          <span className="text-xs font-medium">Generate Article</span>
        </Button>
        <Button onClick={props.onGenerateSuggestions} disabled={props.isGenerating} variant="outline" className="h-auto py-3 flex-col gap-1">
          {props.generateSuggestionsPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Lightbulb className="w-5 h-5" />}
          <span className="text-xs font-medium">Content Ideas</span>
        </Button>
        <Button onClick={props.onWeeklyBatch} disabled={props.isGenerating} variant="secondary" className="h-auto py-3 flex-col gap-1">
          {props.weeklyBatchPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
          <span className="text-xs font-medium">Weekly Batch</span>
        </Button>
        <Button onClick={props.onScanAndRespond} disabled={props.isGenerating} className="bg-primary hover:bg-primary/90 h-auto py-3 flex-col gap-1">
          {props.scanAndRespondPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
          <span className="text-xs font-medium">Scan & Respond</span>
        </Button>
        <Button onClick={props.onEvaluateTrends} disabled={props.isGenerating} variant="outline" className="border-accent text-accent hover:bg-accent/10 h-auto py-3 flex-col gap-1">
          {props.evaluateTrendsPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <TrendingUp className="w-5 h-5" />}
          <span className="text-xs font-medium">Evaluate Trends</span>
        </Button>
        <Button onClick={props.onVideoScripts} variant="outline" className="h-auto py-3 flex-col gap-1">
          <Clapperboard className="w-5 h-5" />
          <span className="text-xs font-medium">Video Scripts</span>
        </Button>
      </div>

      {props.scanAndRespondPending && <p className="text-sm text-muted-foreground animate-pulse">Scanning the web for renouncement content... 30-60s.</p>}
      {props.evaluateTrendsPending && <p className="text-sm text-muted-foreground animate-pulse">Evaluating trending topics... 20-40s.</p>}
    </div>
  );
}
