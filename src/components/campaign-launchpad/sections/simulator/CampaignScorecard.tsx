import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CampaignScore } from "../../scoring";
import { AlertTriangle, CheckCircle2, TrendingUp, Shield, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

interface Props {
  score: CampaignScore;
}

const GRADE_COLORS: Record<string, string> = {
  A: "bg-green-500/10 text-green-600 border-green-500/40",
  B: "bg-blue-500/10 text-blue-600 border-blue-500/40",
  C: "bg-yellow-500/10 text-yellow-600 border-yellow-500/40",
  D: "bg-orange-500/10 text-orange-600 border-orange-500/40",
  F: "bg-destructive/10 text-destructive border-destructive/40",
};

const GRADE_BG: Record<string, string> = {
  A: "bg-green-500",
  B: "bg-blue-500",
  C: "bg-yellow-500",
  D: "bg-orange-500",
  F: "bg-destructive",
};

export function CampaignScorecard({ score }: Props) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Shield className="w-4 h-4 text-primary" />
            Campaign Readiness Score
          </CardTitle>
          <Badge variant="outline" className={`text-lg font-bold px-3 py-1 ${GRADE_COLORS[score.grade]}`}>
            {score.grade}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall score bar */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Overall Score</span>
            <span className="font-bold">{score.overall}%</span>
          </div>
          <Progress value={score.overall} className="h-3" />
          <p className="text-[10px] text-muted-foreground">
            {score.launchReady
              ? "✅ This campaign is ready to launch!"
              : score.overall >= 60
              ? "⚡ Almost there — address the items below to be launch-ready"
              : "🚧 Needs work — fill in the critical fields before launching"}
          </p>
        </div>

        {/* Category breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {Object.entries(score.categoryScores).map(([cat, vals]) => (
            <div key={cat} className="p-2 rounded-lg border bg-muted/30 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-medium truncate">{cat}</span>
                <Badge variant="outline" className={`text-[9px] h-4 ${GRADE_COLORS[vals.grade]}`}>
                  {vals.grade}
                </Badge>
              </div>
              <Progress value={vals.max > 0 ? (vals.score / vals.max) * 100 : 0} className="h-1.5" />
            </div>
          ))}
        </div>

        {/* Warnings */}
        {score.warnings.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[10px] font-semibold text-destructive flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Issues to Fix ({score.warnings.length})
            </p>
            {score.warnings.map((w, i) => (
              <div key={i} className="text-[10px] p-2 rounded bg-destructive/5 border border-destructive/20 text-destructive">
                {w}
              </div>
            ))}
          </div>
        )}

        {/* Strengths */}
        {score.strengths.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[10px] font-semibold text-green-600 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Strengths ({score.strengths.length})
            </p>
            {score.strengths.map((s, i) => (
              <div key={i} className="text-[10px] p-2 rounded bg-green-500/5 border border-green-500/20 text-green-700">
                {s}
              </div>
            ))}
          </div>
        )}

        {/* Recommendations */}
        {score.recommendations.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[10px] font-semibold text-primary flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> Recommendations
            </p>
            {score.recommendations.map((r, i) => (
              <div key={i} className="text-[10px] p-2 rounded bg-primary/5 border border-primary/20">
                💡 {r}
              </div>
            ))}
          </div>
        )}

        {/* Detailed field breakdown */}
        <Collapsible open={showDetails} onOpenChange={setShowDetails}>
          <CollapsibleTrigger className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground hover:text-foreground transition-colors w-full justify-center py-1">
            {showDetails ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            {showDetails ? "Hide" : "Show"} Field-by-Field Breakdown
          </CollapsibleTrigger>
          <CollapsibleContent className="space-y-1 mt-2">
            {score.fields.map((f, i) => (
              <div key={i} className="flex items-center justify-between p-1.5 rounded text-[10px] hover:bg-muted/50">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <Badge variant="outline" className={`text-[8px] h-4 w-5 justify-center ${GRADE_COLORS[f.grade]}`}>
                    {f.grade}
                  </Badge>
                  <span className="truncate">{f.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">{f.score}/{f.maxPoints}</span>
                  <div className="w-12 h-1 rounded-full bg-muted overflow-hidden">
                    <div className={`h-full rounded-full ${GRADE_BG[f.grade]}`} style={{ width: `${(f.score / f.maxPoints) * 100}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}
