import { useState, useEffect } from "react";
import { Trophy, Save, Loader2, ArrowUpRight } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const LS_KEY = "focusos_bankability";

const factors = [
  { key: "personalCredit", label: "Personal Credit Strength", weight: 0.20, max: 100 },
  { key: "paydex", label: "PAYDEX Score", weight: 0.15, max: 100 },
  { key: "bizCredit", label: "Business Credit Bureau Scores", weight: 0.10, max: 100 },
  { key: "revenueStability", label: "Revenue Stability", weight: 0.15, max: 100 },
  { key: "cashFlow", label: "Cash Flow Consistency", weight: 0.15, max: 100 },
  { key: "dscr", label: "Debt Service Coverage Ratio", weight: 0.10, max: 100 },
  { key: "bankRelationship", label: "Bank Relationship Strength", weight: 0.08, max: 100 },
  { key: "medicaidStability", label: "Medicaid Receivable Stability", weight: 0.07, max: 100 },
];

const BankabilityScore = () => {
  const stored = (() => { try { return JSON.parse(localStorage.getItem(LS_KEY) || "{}"); } catch { return {}; } })();

  const [values, setValues] = useState<Record<string, number[]>>(() => {
    const defaults: Record<string, number[]> = {};
    factors.forEach(f => { defaults[f.key] = [stored[f.key] ?? 50]; });
    return defaults;
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const flat: Record<string, number> = {};
    Object.entries(values).forEach(([k, v]) => { flat[k] = v[0]; });
    localStorage.setItem(LS_KEY, JSON.stringify(flat));
  }, [values]);

  const score = Math.round(factors.reduce((acc, f) => acc + (values[f.key]?.[0] ?? 0) * f.weight, 0));

  const getInterpretation = (s: number) => {
    if (s >= 90) return { label: "Highly Bankable", color: "text-emerald-500", bg: "bg-emerald-500/10", desc: "Excellent lending candidate. Multiple financing options available." };
    if (s >= 75) return { label: "Moderately Bankable", color: "text-primary", bg: "bg-primary/10", desc: "Good position. May qualify for most business lending products." };
    if (s >= 60) return { label: "Needs Improvement", color: "text-amber-500", bg: "bg-amber-500/10", desc: "Some factors limiting lending eligibility. Focus on weak areas." };
    return { label: "High Risk", color: "text-destructive", bg: "bg-destructive/10", desc: "Significant improvements needed before approaching lenders." };
  };

  const interp = getInterpretation(score);

  const weakest = [...factors].sort((a, b) => (values[a.key]?.[0] ?? 0) - (values[b.key]?.[0] ?? 0)).slice(0, 3);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const flat: Record<string, number> = {};
      Object.entries(values).forEach(([k, v]) => { flat[k] = v[0]; });
      await supabase.from("financial_snapshots").insert({
        user_id: user.id,
        funding_readiness_score: score,
        metadata_json: { bankabilityScore: score, factors: flat },
      });
      toast({ title: "Bankability score saved", description: `Score: ${score}/100` });
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      {/* Score Display */}
      <div className={`rounded-xl p-6 text-center ${interp.bg}`}>
        <Trophy className={`h-8 w-8 mx-auto mb-2 ${interp.color}`} />
        <p className="text-sm font-medium text-muted-foreground mb-1">Business Bankability Score</p>
        <p className={`text-6xl font-bold font-display ${interp.color}`}>{score}</p>
        <p className="text-sm text-muted-foreground mt-1">out of 100</p>
        <Badge variant="outline" className={`mt-3 ${interp.color} border-current`}>{interp.label}</Badge>
        <p className="text-sm text-muted-foreground mt-2 max-w-sm mx-auto">{interp.desc}</p>
      </div>

      {/* Factor Sliders */}
      <div className="grid gap-4 sm:grid-cols-2">
        {factors.map(f => (
          <div key={f.key} className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">{f.label} <span className="opacity-50">({Math.round(f.weight * 100)}%)</span></span>
              <span className="font-medium">{values[f.key]?.[0]}</span>
            </div>
            <Slider value={values[f.key]} onValueChange={v => setValues(prev => ({ ...prev, [f.key]: v }))} max={f.max} step={1} />
          </div>
        ))}
      </div>

      {/* Weakest Areas */}
      <div className="space-y-2">
        <p className="text-sm font-medium">Priority Improvements</p>
        {weakest.map(f => (
          <div key={f.key} className="flex items-center gap-2 text-sm text-muted-foreground">
            <ArrowUpRight className="h-4 w-4 text-primary shrink-0" />
            <span>Improve <strong>{f.label}</strong> (currently {values[f.key]?.[0]}/100)</span>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <Button size="sm" variant="outline" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Save className="h-3 w-3 mr-1" />}
          Save Snapshot
        </Button>
      </div>
    </div>
  );
};

export default BankabilityScore;
