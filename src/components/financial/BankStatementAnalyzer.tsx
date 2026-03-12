import { useState, useEffect } from "react";
import { FileUp, TrendingUp, AlertTriangle, Info, Save, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const LS_KEY = "focusos_bank_analyzer";

const BankStatementAnalyzer = () => {
  const stored = (() => { try { return JSON.parse(localStorage.getItem(LS_KEY) || "{}"); } catch { return {}; } })();
  const [avgDailyBalance, setAvgDailyBalance] = useState(stored.avgDailyBalance ?? 25000);
  const [monthlyDeposits, setMonthlyDeposits] = useState(stored.monthlyDeposits ?? 45000);
  const [revenueStability, setRevenueStability] = useState(stored.revenueStability ?? [75]);
  const [nsfCount, setNsfCount] = useState(stored.nsfCount ?? 0);
  const [depositVolatility, setDepositVolatility] = useState(stored.depositVolatility ?? [30]);
  const [months, setMonths] = useState(stored.months ?? 6);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify({ avgDailyBalance, monthlyDeposits, revenueStability: revenueStability, nsfCount, depositVolatility, months }));
  }, [avgDailyBalance, monthlyDeposits, revenueStability, nsfCount, depositVolatility, months]);

  // Calculate Bank Health Score (0-100)
  const balanceScore = Math.min(avgDailyBalance / 500, 100) * 0.25; // higher balance = better
  const depositScore = Math.min(monthlyDeposits / 1000, 100) * 0.20;
  const stabilityScore = revenueStability[0] * 0.25;
  const nsfPenalty = Math.max(0, 100 - nsfCount * 25) * 0.15;
  const volatilityScore = (100 - depositVolatility[0]) * 0.15;

  const healthScore = Math.round(balanceScore + depositScore + stabilityScore + nsfPenalty + volatilityScore);

  const getStatus = (score: number) => {
    if (score >= 80) return { label: "Excellent", color: "text-emerald-500", bg: "bg-emerald-500/10" };
    if (score >= 60) return { label: "Good", color: "text-primary", bg: "bg-primary/10" };
    if (score >= 40) return { label: "Fair", color: "text-amber-500", bg: "bg-amber-500/10" };
    return { label: "Needs Improvement", color: "text-destructive", bg: "bg-destructive/10" };
  };

  const status = getStatus(healthScore);

  const insights: string[] = [];
  if (avgDailyBalance < 10000) insights.push("Average daily balance below $10K may concern lenders");
  if (nsfCount > 0) insights.push(`${nsfCount} NSF occurrence(s) detected — lenders flag any overdrafts`);
  if (depositVolatility[0] > 50) insights.push("High deposit volatility suggests inconsistent revenue");
  if (revenueStability[0] < 60) insights.push("Revenue stability below 60% — focus on diversifying income sources");
  if (insights.length === 0) insights.push("Your bank statement profile looks healthy for lending applications");

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      await supabase.from("financial_snapshots").insert({
        user_id: user.id,
        metadata_json: { bankHealthScore: healthScore, avgDailyBalance, monthlyDeposits, nsfCount, months },
      });
      toast({ title: "Bank analysis saved", description: `Health Score: ${healthScore}/100` });
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Enter your bank statement summary data for the past 3-12 months. This analysis estimates how lenders will evaluate your banking history.
      </p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <Label className="text-xs">Avg Daily Balance ($)</Label>
          <Input type="number" value={avgDailyBalance} onChange={e => setAvgDailyBalance(+e.target.value)} className="mt-1" />
        </div>
        <div>
          <Label className="text-xs">Monthly Deposits ($)</Label>
          <Input type="number" value={monthlyDeposits} onChange={e => setMonthlyDeposits(+e.target.value)} className="mt-1" />
        </div>
        <div>
          <Label className="text-xs">NSF / Overdraft Count</Label>
          <Input type="number" min={0} value={nsfCount} onChange={e => setNsfCount(+e.target.value)} className="mt-1" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Revenue Stability %</span>
            <span className="font-medium">{revenueStability[0]}%</span>
          </div>
          <Slider value={revenueStability} onValueChange={setRevenueStability} max={100} step={1} />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Deposit Volatility %</span>
            <span className="font-medium">{depositVolatility[0]}%</span>
          </div>
          <Slider value={depositVolatility} onValueChange={setDepositVolatility} max={100} step={1} />
        </div>
      </div>

      {/* Score Display */}
      <div className={`rounded-xl p-6 text-center ${status.bg}`}>
        <p className="text-sm font-medium text-muted-foreground mb-1">Bank Health Score</p>
        <p className={`text-5xl font-bold font-display ${status.color}`}>{healthScore}</p>
        <p className="text-sm text-muted-foreground mt-1">out of 100</p>
        <Badge variant="outline" className={`mt-3 ${status.color} border-current`}>{status.label}</Badge>
      </div>

      {/* Insights */}
      <div className="space-y-2">
        {insights.map((insight, i) => (
          <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
            {insight.includes("healthy") ? <TrendingUp className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" /> : <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />}
            <span>{insight}</span>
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

export default BankStatementAnalyzer;
