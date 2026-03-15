import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CampaignDraft } from "./types";
import { scoreCampaign, CampaignScore } from "./scoring";
import { Download, AlertTriangle, CheckCircle, TrendingUp, Zap, Shield, Target, DollarSign, BarChart3 } from "lucide-react";
import { toast } from "sonner";

const GRADE_COLORS: Record<string, string> = {
  A: "text-green-600 bg-green-500/10 border-green-500/30",
  B: "text-blue-600 bg-blue-500/10 border-blue-500/30",
  C: "text-amber-600 bg-amber-500/10 border-amber-500/30",
  D: "text-orange-600 bg-orange-500/10 border-orange-500/30",
  F: "text-red-600 bg-red-500/10 border-red-500/30",
};

const CATEGORY_ICONS: Record<string, typeof Target> = {
  Strategy: Target,
  Audience: TrendingUp,
  Messaging: Zap,
  "Ad Creative": BarChart3,
  Budget: DollarSign,
  Tracking: Shield,
  Funnel: TrendingUp,
};

interface Props {
  draft: CampaignDraft;
}

export function CampaignScorecard({ draft }: Props) {
  const score = useMemo(() => scoreCampaign(draft), [draft]);

  const handleExportCSV = () => {
    try {
      const headers = ["Category", "Field", "Score", "Max", "Grade", "Feedback"];
      const rows = score.fields.map(f => [
        f.category,
        f.label,
        f.score,
        f.maxPoints,
        f.grade,
        `"${f.feedback.replace(/"/g, '""')}"`,
      ]);
      const summaryRows = [
        [],
        ["Overall Score", `${score.overall}%`],
        ["Grade", score.grade],
        ["Launch Ready", score.launchReady ? "Yes" : "No"],
        [],
        ["Warnings"],
        ...score.warnings.map(w => [`"${w.replace(/"/g, '""')}"`]),
        [],
        ["Recommendations"],
        ...score.recommendations.map(r => [`"${r.replace(/"/g, '""')}"`]),
      ];
      const csv = [headers.join(","), ...rows.map(r => r.join(",")), ...summaryRows.map(r => r.join(","))].join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `campaign-scorecard-${draft.strategy.campaignName || "draft"}-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Scorecard exported!");
    } catch {
      toast.error("Export failed");
    }
  };

  const overallColor = score.overall >= 80 ? "text-green-600" : score.overall >= 60 ? "text-amber-600" : "text-red-600";

  return (
    <div className="space-y-4">
      {/* Overall score hero */}
      <Card className={`border-2 ${GRADE_COLORS[score.grade]}`}>
        <CardContent className="pt-5 pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={`text-4xl font-black ${overallColor}`}>{score.overall}%</div>
              <div>
                <div className="flex items-center gap-2">
                  <Badge className={`text-sm font-bold ${GRADE_COLORS[score.grade]}`}>Grade: {score.grade}</Badge>
                  {score.launchReady ? (
                    <Badge className="bg-green-500/10 text-green-600 border-green-500/30 gap-1">
                      <CheckCircle className="w-3 h-3" /> Launch Ready
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-muted-foreground gap-1">
                      <AlertTriangle className="w-3 h-3" /> Needs Work
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {score.fields.filter(f => f.grade === "A").length} of {score.fields.length} fields optimized
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={handleExportCSV}>
              <Download className="w-3.5 h-3.5 mr-1" /> Export CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Category breakdown */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {Object.entries(score.categoryScores).map(([cat, vals]) => {
          const Icon = CATEGORY_ICONS[cat] || Target;
          const pct = vals.max > 0 ? Math.round((vals.score / vals.max) * 100) : 0;
          return (
            <Card key={cat}>
              <CardContent className="pt-3 pb-2">
                <div className="flex items-center gap-2 mb-1.5">
                  <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-[11px] font-medium truncate">{cat}</span>
                  <Badge variant="outline" className={`text-[9px] ml-auto ${GRADE_COLORS[vals.grade]}`}>{vals.grade}</Badge>
                </div>
                <Progress value={pct} className="h-1.5" />
                <p className="text-[10px] text-muted-foreground mt-1">{vals.score}/{vals.max} pts</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Warnings */}
      {score.warnings.length > 0 && (
        <Card className="border-red-500/20">
          <CardHeader className="pb-1.5 pt-3">
            <CardTitle className="text-sm flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-4 h-4" /> Critical Issues ({score.warnings.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-3">
            <ul className="space-y-1">
              {score.warnings.map((w, i) => (
                <li key={i} className="text-xs text-red-600/80 flex items-start gap-2">
                  <span className="shrink-0 mt-0.5">⚠️</span> {w}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Strengths + Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {score.strengths.length > 0 && (
          <Card className="border-green-500/20">
            <CardHeader className="pb-1.5 pt-3">
              <CardTitle className="text-sm flex items-center gap-2 text-green-600">
                <CheckCircle className="w-4 h-4" /> Strengths
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-3">
              <ul className="space-y-1">
                {score.strengths.map((s, i) => (
                  <li key={i} className="text-xs text-green-600/80">{s}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {score.recommendations.length > 0 && (
          <Card className="border-amber-500/20">
            <CardHeader className="pb-1.5 pt-3">
              <CardTitle className="text-sm flex items-center gap-2 text-amber-600">
                <TrendingUp className="w-4 h-4" /> Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-3">
              <ul className="space-y-1">
                {score.recommendations.map((r, i) => (
                  <li key={i} className="text-xs text-amber-600/80">💡 {r}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Field-by-field detail */}
      <Card>
        <CardHeader className="pb-2 pt-3">
          <CardTitle className="text-sm">Field-by-Field Breakdown</CardTitle>
        </CardHeader>
        <CardContent className="pb-3">
          <div className="space-y-1">
            {score.fields.map((f, i) => (
              <div key={i} className="flex items-center gap-3 p-1.5 rounded hover:bg-muted/20 text-xs">
                <Badge variant="outline" className={`text-[9px] w-6 justify-center ${GRADE_COLORS[f.grade]}`}>{f.grade}</Badge>
                <span className="font-medium w-36 shrink-0 truncate">{f.label}</span>
                <div className="flex-1">
                  <Progress value={f.maxPoints > 0 ? (f.score / f.maxPoints) * 100 : 0} className="h-1" />
                </div>
                <span className="text-muted-foreground w-12 text-right shrink-0">{f.score}/{f.maxPoints}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
