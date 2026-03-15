import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Zap, FileText, Loader2, ExternalLink, Flame, ArrowUpRight } from "lucide-react";

interface TrendsTabProps {
  trendResult: any;
  isGenerating: boolean;
  onGenerateFromTrend: (params: { topic: string; angle: string }) => void;
  generateFromTrendPending: boolean;
}

export function TrendsTab({ trendResult, isGenerating, onGenerateFromTrend, generateFromTrendPending }: TrendsTabProps) {
  if (!trendResult) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-12 text-center text-muted-foreground">
          <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p>No trend data yet. Click "Evaluate Trends" above to scan and score topics.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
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
              <Button size="sm" className="w-full bg-accent hover:bg-accent/90" disabled={isGenerating}
                onClick={() => onGenerateFromTrend({ topic: trend.topic, angle: trend.suggested_angle })}>
                {generateFromTrendPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileText className="w-4 h-4 mr-2" />}
                Generate Blog Post
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
