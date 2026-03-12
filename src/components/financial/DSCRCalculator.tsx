import { useState, useEffect } from "react";
import { Calculator, Info, Save, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const LS_KEY = "focusos_dscr";

const DSCRCalculator = () => {
  const stored = (() => { try { return JSON.parse(localStorage.getItem(LS_KEY) || "{}"); } catch { return {}; } })();
  const [noi, setNoi] = useState(stored.noi ?? 15000);
  const [totalDebt, setTotalDebt] = useState(stored.totalDebt ?? 10000);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify({ noi, totalDebt }));
  }, [noi, totalDebt]);

  const dscr = totalDebt > 0 ? noi / totalDebt : 0;
  const dscrDisplay = dscr.toFixed(2);

  const getStatus = () => {
    if (dscr >= 1.5) return { label: "Strong", color: "text-emerald-500", bg: "bg-emerald-500/10", desc: "Excellent debt service capacity. Attractive to lenders." };
    if (dscr >= 1.2) return { label: "Healthy", color: "text-primary", bg: "bg-primary/10", desc: "Adequate coverage. Most lenders require 1.2+ minimum." };
    if (dscr >= 1.0) return { label: "Marginal", color: "text-amber-500", bg: "bg-amber-500/10", desc: "Break-even. Limited cushion for unexpected costs." };
    return { label: "High Risk", color: "text-destructive", bg: "bg-destructive/10", desc: "Insufficient income to cover debt. Restructuring recommended." };
  };

  const status = getStatus();

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      await supabase.from("financial_snapshots").insert({
        user_id: user.id,
        metadata_json: { dscr: parseFloat(dscrDisplay), noi, totalDebt },
      });
      toast({ title: "DSCR saved", description: `Ratio: ${dscrDisplay}` });
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label className="text-sm text-muted-foreground">Monthly Net Operating Income ($)</Label>
          <Input type="number" value={noi} onChange={e => setNoi(+e.target.value)} className="mt-1" />
          <p className="text-xs text-muted-foreground mt-1">Revenue minus operating expenses (before debt payments)</p>
        </div>
        <div>
          <Label className="text-sm text-muted-foreground">Monthly Total Debt Payments ($)</Label>
          <Input type="number" value={totalDebt} onChange={e => setTotalDebt(+e.target.value)} className="mt-1" />
          <p className="text-xs text-muted-foreground mt-1">All monthly loan, credit line, and lease payments</p>
        </div>
      </div>

      <div className={`rounded-xl p-6 text-center ${status.bg}`}>
        <p className="text-sm font-medium text-muted-foreground mb-1">Debt Service Coverage Ratio</p>
        <p className={`text-5xl font-bold font-display ${status.color}`}>{dscrDisplay}</p>
        <Badge variant="outline" className={`mt-3 ${status.color} border-current`}>{status.label}</Badge>
        <p className="text-sm text-muted-foreground mt-2">{status.desc}</p>
      </div>

      {/* Interpretation Guide */}
      <div className="rounded-xl border bg-muted/30 p-4 space-y-2">
        <p className="text-sm font-medium flex items-center gap-2">
          <Info className="h-4 w-4 text-primary" />
          DSCR Interpretation
        </p>
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-destructive" /> Below 1.0 — High Risk</div>
          <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-amber-500" /> 1.0–1.19 — Marginal</div>
          <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-primary" /> 1.2–1.49 — Healthy</div>
          <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500" /> 1.5+ — Strong</div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button size="sm" variant="outline" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : <Save className="h-3 w-3 mr-1" />}
          Save Snapshot
        </Button>
      </div>

      <p className="text-xs text-muted-foreground">
        <strong>Formula:</strong> DSCR = Net Operating Income ÷ Total Debt Payments. SBA loans typically require 1.25+.
      </p>
    </div>
  );
};

export default DSCRCalculator;
