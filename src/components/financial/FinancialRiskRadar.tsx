import { useState, useEffect } from "react";
import { AlertTriangle, ShieldAlert, TrendingDown, Clock, DollarSign, FileWarning, Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { supabase } from "@/integrations/supabase/client";

interface RiskFactor {
  id: string;
  label: string;
  icon: any;
  value: number;
  threshold: number;
  invertScale?: boolean; // if true, lower value = higher risk
  description: string;
}

const LS_KEY = "focusos_risk_radar";

const FinancialRiskRadar = () => {
  const stored = (() => { try { return JSON.parse(localStorage.getItem(LS_KEY) || "{}"); } catch { return {}; } })();

  const [payrollCoverage, setPayrollCoverage] = useState([stored.payrollCoverage ?? 45]);
  const [receivableDelay, setReceivableDelay] = useState([stored.receivableDelay ?? 35]);
  const [revenueVolatility, setRevenueVolatility] = useState([stored.revenueVolatility ?? 25]);
  const [denialRate, setDenialRate] = useState([stored.denialRate ?? 8]);
  const [nsfFrequency, setNsfFrequency] = useState([stored.nsfFrequency ?? 1]);
  const [utilizationRate, setUtilizationRate] = useState([stored.utilizationRate ?? 40]);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify({
      payrollCoverage: payrollCoverage[0], receivableDelay: receivableDelay[0],
      revenueVolatility: revenueVolatility[0], denialRate: denialRate[0],
      nsfFrequency: nsfFrequency[0], utilizationRate: utilizationRate[0],
    }));
  }, [payrollCoverage, receivableDelay, revenueVolatility, denialRate, nsfFrequency, utilizationRate]);

  const risks: RiskFactor[] = [
    { id: "payroll", label: "Payroll Risk", icon: DollarSign, value: payrollCoverage[0], threshold: 30, invertScale: true, description: payrollCoverage[0] < 30 ? "Critical: Less than 30 days runway" : "Coverage adequate" },
    { id: "receivable", label: "Receivable Delays", icon: Clock, value: receivableDelay[0], threshold: 45, description: receivableDelay[0] > 45 ? "Alert: Delays exceeding 45 days" : "Within normal range" },
    { id: "volatility", label: "Revenue Volatility", icon: TrendingDown, value: revenueVolatility[0], threshold: 40, description: revenueVolatility[0] > 40 ? "Warning: High month-to-month variation" : "Revenue relatively stable" },
    { id: "denial", label: "Claim Denial Trend", icon: FileWarning, value: denialRate[0], threshold: 15, description: denialRate[0] > 15 ? "Alert: Denial rate above 15%" : "Denial rate acceptable" },
    { id: "nsf", label: "NSF / Overdraft", icon: ShieldAlert, value: nsfFrequency[0], threshold: 2, description: nsfFrequency[0] >= 2 ? "Warning: Multiple NSF events" : "No significant issues" },
    { id: "utilization", label: "Credit Utilization", icon: Activity, value: utilizationRate[0], threshold: 50, description: utilizationRate[0] > 50 ? "Alert: Utilization above 50%" : "Utilization healthy" },
  ];

  const getAlertLevel = (r: RiskFactor) => {
    if (r.invertScale) {
      return r.value < r.threshold ? "critical" : r.value < r.threshold * 1.5 ? "warning" : "ok";
    }
    return r.value > r.threshold * 1.5 ? "critical" : r.value > r.threshold ? "warning" : "ok";
  };

  const alertColors = { critical: "text-destructive bg-destructive/10 border-destructive/30", warning: "text-amber-600 bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700", ok: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700" };
  const alertLabels = { critical: "Critical", warning: "Warning", ok: "Normal" };

  const criticalCount = risks.filter(r => getAlertLevel(r) === "critical").length;
  const warningCount = risks.filter(r => getAlertLevel(r) === "warning").length;

  const sliderConfigs = [
    { label: "Payroll Coverage (days)", value: payrollCoverage, set: setPayrollCoverage, max: 120 },
    { label: "Avg Receivable Delay (days)", value: receivableDelay, set: setReceivableDelay, max: 90 },
    { label: "Revenue Volatility %", value: revenueVolatility, set: setRevenueVolatility, max: 100 },
    { label: "Claim Denial Rate %", value: denialRate, set: setDenialRate, max: 50 },
    { label: "NSF Events (last 90 days)", value: nsfFrequency, set: setNsfFrequency, max: 10 },
    { label: "Credit Utilization %", value: utilizationRate, set: setUtilizationRate, max: 100 },
  ];

  return (
    <div className="space-y-6">
      {/* Summary Banner */}
      <div className={`rounded-xl p-4 flex items-center gap-3 ${criticalCount > 0 ? "bg-destructive/10 border border-destructive/30" : warningCount > 0 ? "bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700" : "bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700"}`}>
        <AlertTriangle className={`h-6 w-6 shrink-0 ${criticalCount > 0 ? "text-destructive" : warningCount > 0 ? "text-amber-600" : "text-emerald-600"}`} />
        <div>
          <p className="font-medium text-sm">
            {criticalCount > 0 ? `${criticalCount} Critical Alert${criticalCount > 1 ? "s" : ""}` : warningCount > 0 ? `${warningCount} Warning${warningCount > 1 ? "s" : ""}` : "All Systems Normal"}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {criticalCount > 0 ? "Immediate attention required on flagged items" : warningCount > 0 ? "Monitor flagged items closely" : "No financial risk alerts at this time"}
          </p>
        </div>
      </div>

      {/* Risk Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {risks.map(r => {
          const level = getAlertLevel(r);
          return (
            <div key={r.id} className={`rounded-xl border p-4 space-y-2 ${alertColors[level]}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <r.icon className="h-4 w-4" />
                  <p className="text-sm font-medium">{r.label}</p>
                </div>
                <Badge variant="outline" className="text-[10px]">{alertLabels[level]}</Badge>
              </div>
              <p className="text-xs opacity-80">{r.description}</p>
            </div>
          );
        })}
      </div>

      {/* Input Sliders */}
      <div className="rounded-xl border bg-muted/30 p-5 space-y-4">
        <p className="text-sm font-medium">Adjust Risk Indicators</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {sliderConfigs.map(s => (
            <div key={s.label} className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">{s.label}</span>
                <span className="font-medium">{s.value[0]}</span>
              </div>
              <Slider value={s.value} onValueChange={s.set} max={s.max} step={1} />
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Risk indicators are calculated from your manual inputs. Connect your financial data for automated real-time monitoring.
      </p>
    </div>
  );
};

export default FinancialRiskRadar;
