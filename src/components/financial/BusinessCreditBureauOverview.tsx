import { useState, useEffect } from "react";
import { Building2, TrendingUp, AlertTriangle, Save, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const LS_KEY = "focusos_biz_credit_bureau";

interface BureauScore {
  label: string;
  score: number | null;
  max: number;
  description: string;
}

const BusinessCreditBureauOverview = () => {
  const stored = (() => { try { return JSON.parse(localStorage.getItem(LS_KEY) || "{}"); } catch { return {}; } })();
  const [paydex, setPaydex] = useState<number | null>(stored.paydex ?? null);
  const [intelliscore, setIntelliscore] = useState<number | null>(stored.intelliscore ?? null);
  const [equifaxBiz, setEquifaxBiz] = useState<number | null>(stored.equifaxBiz ?? null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify({ paydex, intelliscore, equifaxBiz }));
  }, [paydex, intelliscore, equifaxBiz]);

  const bureaus: BureauScore[] = [
    { label: "D&B PAYDEX", score: paydex, max: 100, description: "Payment history score (0-100). 80+ = on-time payer." },
    { label: "Experian Intelliscore Plus", score: intelliscore, max: 100, description: "Predictive risk score (1-100). Higher = lower risk." },
    { label: "Equifax Business Risk", score: equifaxBiz, max: 100, description: "Business delinquency predictor (101-992 mapped to 0-100)." },
  ];

  const avgScore = bureaus.filter(b => b.score !== null).length > 0
    ? Math.round(bureaus.filter(b => b.score !== null).reduce((a, b) => a + (b.score || 0), 0) / bureaus.filter(b => b.score !== null).length)
    : null;

  const getColor = (score: number | null) => {
    if (score === null) return "text-muted-foreground";
    if (score >= 75) return "text-emerald-500";
    if (score >= 50) return "text-amber-500";
    return "text-destructive";
  };

  const getLabel = (score: number | null) => {
    if (score === null) return "Not Set";
    if (score >= 80) return "Strong";
    if (score >= 60) return "Moderate";
    if (score >= 40) return "Needs Work";
    return "High Risk";
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      await supabase.from("financial_snapshots").insert({
        user_id: user.id,
        business_credit_score: avgScore,
        metadata_json: { paydex, intelliscore, equifaxBiz },
      });
      toast({ title: "Bureau scores saved", description: `Average: ${avgScore}/100` });
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally { setSaving(false); }
  };

  const guidance = [
    "Maintain PAYDEX 80+ by paying all vendor invoices on time or early",
    "Keep business credit utilization below 30% across all revolving accounts",
    "Ensure your D&B, Experian, and Equifax profiles have consistent NAP (Name, Address, Phone)",
    "Add 3-5 vendor tradelines that report to all three bureaus",
    "Monitor all three bureaus monthly for accuracy and unauthorized inquiries",
  ];

  return (
    <div className="space-y-6">
      {/* Score Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {bureaus.map((bureau, i) => (
          <div key={bureau.label} className="rounded-xl border bg-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">{bureau.label}</p>
              <Badge variant="outline" className={getColor(bureau.score)}>{getLabel(bureau.score)}</Badge>
            </div>
            <div className="text-center">
              <p className={`text-4xl font-bold font-display ${getColor(bureau.score)}`}>
                {bureau.score !== null ? bureau.score : "—"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">/ {bureau.max}</p>
            </div>
            <Progress value={bureau.score ?? 0} className="h-2" />
            <p className="text-xs text-muted-foreground">{bureau.description}</p>
          </div>
        ))}
      </div>

      {/* Manual Entry */}
      <div className="rounded-xl border bg-muted/30 p-5 space-y-4">
        <p className="text-sm font-medium flex items-center gap-2">
          <Building2 className="h-4 w-4 text-primary" />
          Manual Score Entry
        </p>
        <p className="text-xs text-muted-foreground">Enter your latest bureau scores. API integration coming soon.</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label className="text-xs">D&B PAYDEX (0-100)</Label>
            <Input type="number" min={0} max={100} value={paydex ?? ""} onChange={e => setPaydex(e.target.value ? +e.target.value : null)} className="mt-1" />
          </div>
          <div>
            <Label className="text-xs">Experian Intelliscore (1-100)</Label>
            <Input type="number" min={1} max={100} value={intelliscore ?? ""} onChange={e => setIntelliscore(e.target.value ? +e.target.value : null)} className="mt-1" />
          </div>
          <div>
            <Label className="text-xs">Equifax Business (0-100)</Label>
            <Input type="number" min={0} max={100} value={equifaxBiz ?? ""} onChange={e => setEquifaxBiz(e.target.value ? +e.target.value : null)} className="mt-1" />
          </div>
        </div>
      </div>

      {/* Average & Save */}
      {avgScore !== null && (
        <div className="flex items-center justify-between rounded-xl border bg-card p-4">
          <div>
            <p className="text-sm text-muted-foreground">Composite Business Credit Score</p>
            <p className={`text-3xl font-bold font-display ${getColor(avgScore)}`}>{avgScore}/100</p>
          </div>
          <Button size="sm" variant="outline" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Save className="h-3 w-3 mr-1" />}
            Save Snapshot
          </Button>
        </div>
      )}

      {/* Guidance */}
      <div className="space-y-2">
        <p className="text-sm font-medium flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          Strong Lending Profile Guidance
        </p>
        {guidance.map((tip, i) => (
          <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
            <span className="text-primary mt-0.5">•</span>
            <span>{tip}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BusinessCreditBureauOverview;
