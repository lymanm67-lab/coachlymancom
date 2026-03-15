import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CampaignScore } from "../../scoring";
import { AlertTriangle, CheckCircle2, TrendingUp, Shield, ChevronDown, ChevronUp, Trophy, Rocket, PartyPopper, Share2, Download } from "lucide-react";
import { useState, useEffect } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { toast } from "sonner";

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

/* ── Success Celebration Card ── */
function SuccessCard({ score }: { score: CampaignScore }) {
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  const nextSteps = [
    { label: "Export your Build Sheet", icon: Download, action: "Export a PDF/CSV to hand off to your ad manager or launch yourself" },
    { label: "Submit for Approval", icon: CheckCircle2, action: "Route to a stakeholder or mentor for final sign-off" },
    { label: "Schedule Launch", icon: Rocket, action: "Set your campaign live date and enable auto-optimization alerts" },
    { label: "Share Results", icon: Share2, action: "Share your readiness score with your team or coach" },
  ];

  const perfectCategories = Object.entries(score.categoryScores).filter(([_, v]) => v.grade === "A");
  const totalFields = score.fields.length;
  const perfectFields = score.fields.filter(f => f.grade === "A").length;

  return (
    <Card className="border-2 border-green-500/40 bg-gradient-to-br from-green-500/5 to-primary/5 relative overflow-hidden">
      {/* Confetti particles */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          {Array.from({ length: 24 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 60}%`,
                backgroundColor: ["#22c55e", "#f59e0b", "#3b82f6", "#a855f7", "#ef4444", "#14b8a6"][i % 6],
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${1 + Math.random() * 2}s`,
                opacity: 0.7,
              }}
            />
          ))}
        </div>
      )}

      <CardHeader className="pb-3 relative z-10">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2 text-green-600">
            <Trophy className="w-5 h-5" />
            🎉 Campaign Goal Achieved!
          </CardTitle>
          <Badge className="bg-green-500/20 text-green-600 border-green-500/40 text-sm font-bold px-3 py-1 gap-1">
            <PartyPopper className="w-3.5 h-3.5" /> {score.overall}% — Grade {score.grade}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 relative z-10">
        {/* Achievement Summary */}
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-3 rounded-lg bg-green-500/10 border border-green-500/20">
            <p className="text-2xl font-black text-green-600">{score.overall}%</p>
            <p className="text-[10px] text-green-600/70 font-medium">Overall Score</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-primary/10 border border-primary/20">
            <p className="text-2xl font-black text-primary">{perfectFields}/{totalFields}</p>
            <p className="text-[10px] text-primary/70 font-medium">Fields Optimized</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
            <p className="text-2xl font-black text-amber-600">{perfectCategories.length}</p>
            <p className="text-[10px] text-amber-600/70 font-medium">A-Grade Categories</p>
          </div>
        </div>

        {/* Success message */}
        <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/20">
          <p className="text-xs text-green-700 leading-relaxed">
            <strong>🏆 Launch Ready!</strong> Your campaign has met or exceeded all critical benchmarks.
            {score.overall >= 90
              ? " This is an exceptional score — you've covered strategy, audience, creative, and tracking like a pro."
              : " You've hit the launch-ready threshold. Consider optimizing the remaining fields for maximum ROAS."}
          </p>
        </div>

        {/* Category badges */}
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(score.categoryScores).map(([cat, vals]) => (
            <Badge key={cat} variant="outline" className={`text-[10px] ${GRADE_COLORS[vals.grade]}`}>
              {cat}: {vals.grade}
            </Badge>
          ))}
        </div>

        {/* Next Steps */}
        <div className="space-y-2">
          <p className="text-xs font-semibold flex items-center gap-1.5">
            <Rocket className="w-3.5 h-3.5 text-primary" /> Recommended Next Steps
          </p>
          {nextSteps.map((step, i) => (
            <div key={i} className="flex items-start gap-3 p-2.5 rounded-lg border border-border hover:border-primary/30 transition-colors">
              <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                <step.icon className="w-3.5 h-3.5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-semibold">{step.label}</p>
                <p className="text-[10px] text-muted-foreground">{step.action}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Share button */}
        <Button
          variant="outline"
          size="sm"
          className="w-full text-xs gap-2"
          onClick={() => {
            const text = `🏆 Just scored ${score.overall}% (Grade ${score.grade}) on the Campaign Simulator! Campaign is launch-ready. #AdCampaign #MarketingStrategy`;
            navigator.clipboard.writeText(text);
            toast.success("Score summary copied! Share it with your team.");
          }}
        >
          <Share2 className="w-3.5 h-3.5" /> Share Your Achievement
        </Button>
      </CardContent>
    </Card>
  );
}

export function CampaignScorecard({ score }: Props) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="space-y-4">
      {/* Show success card when campaign meets goal (80%+) */}
      {score.launchReady && <SuccessCard score={score} />}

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
    </div>
  );
}
