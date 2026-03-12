import { useState, useEffect } from "react";
import { AlertTriangle, ArrowUpRight, Save, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const SURVIVAL_LS_KEY = "focusos_survival_index";

const SurvivalIndex = () => {
  const stored = (() => { try { return JSON.parse(localStorage.getItem(SURVIVAL_LS_KEY) || "{}"); } catch { return {}; } })();
  const [cashFlow, setCashFlow] = useState(stored.cashFlow ?? [65]);
  const [payrollCoverage, setPayrollCoverage] = useState(stored.payrollCoverage ?? [70]);
  const [censusTrend, setCensusTrend] = useState(stored.censusTrend ?? [60]);
  const [claimApproval, setClaimApproval] = useState(stored.claimApproval ?? [80]);
  const [complianceReady, setComplianceReady] = useState(stored.complianceReady ?? [55]);
  const [saving, setSaving] = useState(false);

  // Persist to localStorage on change
  useEffect(() => {
    localStorage.setItem(SURVIVAL_LS_KEY, JSON.stringify({ cashFlow, payrollCoverage, censusTrend, claimApproval, complianceReady }));
  }, [cashFlow, payrollCoverage, censusTrend, claimApproval, complianceReady]);

  const score = Math.round(
    cashFlow[0] * 0.25 +
    payrollCoverage[0] * 0.25 +
    censusTrend[0] * 0.15 +
    claimApproval[0] * 0.20 +
    complianceReady[0] * 0.15
  );

  const riskLevel = score >= 75 ? "Low Risk" : score >= 50 ? "Moderate Risk" : "High Risk";
  const riskColor = score >= 75 ? "text-emerald-600" : score >= 50 ? "text-amber-600" : "text-red-600";
  const riskBg = score >= 75 ? "bg-emerald-50" : score >= 50 ? "bg-amber-50" : "bg-red-50";

  const factors = [
    { label: "Cash Flow Stability", value: cashFlow, set: setCashFlow, weight: "25%" },
    { label: "Payroll Coverage", value: payrollCoverage, set: setPayrollCoverage, weight: "25%" },
    { label: "Client Census Trend", value: censusTrend, set: setCensusTrend, weight: "15%" },
    { label: "Claim Approval Rate", value: claimApproval, set: setClaimApproval, weight: "20%" },
    { label: "Compliance Readiness", value: complianceReady, set: setComplianceReady, weight: "15%" },
  ];

  const recommendations: string[] = [];
  if (cashFlow[0] < 60) recommendations.push("Stabilize cash flow by reducing payment cycle gaps — consider receivable factoring");
  if (payrollCoverage[0] < 60) recommendations.push("Build operating reserves to cover 60+ days of payroll obligations");
  if (censusTrend[0] < 50) recommendations.push("Focus on client acquisition and retention — census decline threatens revenue stability");
  if (claimApproval[0] < 70) recommendations.push("Audit billing processes to reduce claim denial rate below 10%");
  if (complianceReady[0] < 50) recommendations.push("Schedule a compliance readiness review before next DODD audit cycle");

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase.from("financial_snapshots").insert({
        user_id: user.id,
        survival_index_score: score,
      });
      if (error) throw error;
      toast({ title: "Snapshot saved", description: `Survival index: ${score}/100` });
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Score Display */}
      <div className={`rounded-xl p-8 text-center ${riskBg}`}>
        <p className="text-sm font-medium text-muted-foreground mb-1">DODD Agency Survival Index</p>
        <p className={`text-7xl font-bold font-display ${riskColor}`}>{score}</p>
        <p className="text-sm text-muted-foreground mt-1">out of 100</p>
        <Badge variant="outline" className={`mt-3 ${riskColor} border-current text-sm`}>
          {riskLevel}
        </Badge>
        <Progress value={score} className="mt-4 h-3 max-w-xs mx-auto" />
      </div>

      {/* Risk Factors */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Risk Factor Inputs</CardTitle>
          <CardDescription className="text-xs">Adjust each factor to model different scenarios</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {factors.map(f => (
            <div key={f.label} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{f.label} <span className="text-xs opacity-50">({f.weight})</span></span>
                <span className={`font-bold ${f.value[0] >= 70 ? "text-emerald-600" : f.value[0] >= 50 ? "text-amber-600" : "text-red-600"}`}>
                  {f.value[0]}
                </span>
              </div>
              <Slider value={f.value} onValueChange={f.set} max={100} step={1} />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Recommendations + Save */}
      <div className="flex items-start justify-between gap-4">
        {recommendations.length > 0 ? (
          <Card className="flex-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Improvement Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {recommendations.map((rec, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <ArrowUpRight className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                  <span>{rec}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        ) : <div />}
        <Button size="sm" variant="outline" onClick={handleSave} disabled={saving} className="shrink-0">
          {saving ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Save className="h-3 w-3 mr-1" />}
          Save Snapshot
        </Button>
      </div>
    </div>
  );
};

export default SurvivalIndex;
