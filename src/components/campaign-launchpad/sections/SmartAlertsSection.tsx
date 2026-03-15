import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SectionProps } from "./SectionProps";
import { Bell, Plus, Trash2, AlertTriangle, TrendingDown, DollarSign, Target, Clock, CheckCircle, XCircle, Zap } from "lucide-react";
import { toast } from "sonner";

interface AlertRule {
  id: string;
  name: string;
  metric: string;
  condition: "above" | "below" | "equals";
  threshold: number;
  enabled: boolean;
  notifyMethod: "in_app" | "email" | "both";
  checkFrequency: string;
  lastTriggered: string;
}

const ALERT_METRICS = [
  { value: "cpl", label: "Cost Per Lead (CPL)", icon: DollarSign, unit: "$" },
  { value: "cpc", label: "Cost Per Click (CPC)", icon: DollarSign, unit: "$" },
  { value: "ctr", label: "Click-Through Rate (CTR)", icon: Target, unit: "%" },
  { value: "conversion_rate", label: "Conversion Rate", icon: TrendingDown, unit: "%" },
  { value: "daily_spend", label: "Daily Spend", icon: DollarSign, unit: "$" },
  { value: "total_spend", label: "Total Spend", icon: DollarSign, unit: "$" },
  { value: "impressions", label: "Daily Impressions", icon: Target, unit: "" },
  { value: "leads_per_day", label: "Leads Per Day", icon: Target, unit: "" },
  { value: "roas", label: "Return on Ad Spend (ROAS)", icon: TrendingDown, unit: "x" },
  { value: "frequency", label: "Ad Frequency", icon: Clock, unit: "" },
  { value: "no_show_rate", label: "No-Show Rate", icon: AlertTriangle, unit: "%" },
  { value: "lead_quality_score", label: "Lead Quality Score", icon: Target, unit: "/10" },
];

const DEFAULT_RULES: Omit<AlertRule, "id">[] = [
  { name: "CPL Too High", metric: "cpl", condition: "above", threshold: 50, enabled: true, notifyMethod: "in_app", checkFrequency: "daily", lastTriggered: "" },
  { name: "CTR Dropping", metric: "ctr", condition: "below", threshold: 1, enabled: true, notifyMethod: "in_app", checkFrequency: "daily", lastTriggered: "" },
  { name: "Daily Spend Exceeded", metric: "daily_spend", condition: "above", threshold: 100, enabled: true, notifyMethod: "both", checkFrequency: "hourly", lastTriggered: "" },
  { name: "No Leads Today", metric: "leads_per_day", condition: "below", threshold: 1, enabled: true, notifyMethod: "email", checkFrequency: "daily", lastTriggered: "" },
  { name: "Ad Fatigue (High Frequency)", metric: "frequency", condition: "above", threshold: 3, enabled: true, notifyMethod: "in_app", checkFrequency: "daily", lastTriggered: "" },
  { name: "High No-Show Rate", metric: "no_show_rate", condition: "above", threshold: 40, enabled: false, notifyMethod: "in_app", checkFrequency: "weekly", lastTriggered: "" },
];

export function SmartAlertsSection({ draft }: SectionProps) {
  const [rules, setRules] = useState<AlertRule[]>(() => {
    const stored = localStorage.getItem(`alerts-${draft.id}`);
    if (stored) return JSON.parse(stored);
    return DEFAULT_RULES.map(r => ({ ...r, id: crypto.randomUUID() }));
  });

  const save = (updated: AlertRule[]) => {
    setRules(updated);
    localStorage.setItem(`alerts-${draft.id}`, JSON.stringify(updated));
  };

  const updateRule = (id: string, field: keyof AlertRule, value: any) => {
    save(rules.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const addRule = () => {
    save([...rules, {
      id: crypto.randomUUID(), name: "", metric: "cpl",
      condition: "above", threshold: 0, enabled: true,
      notifyMethod: "in_app", checkFrequency: "daily", lastTriggered: "",
    }]);
  };

  const removeRule = (id: string) => save(rules.filter(r => r.id !== id));

  const enabledCount = rules.filter(r => r.enabled).length;

  // Auto-fill thresholds from budget data
  const autoFillFromBudget = () => {
    const cplGoal = parseFloat(draft.budget.cplGoal) || 50;
    const dailyBudget = parseFloat(draft.budget.dailyBudget) || 100;

    save(rules.map(r => {
      if (r.metric === "cpl") return { ...r, threshold: cplGoal * 1.5 };
      if (r.metric === "daily_spend") return { ...r, threshold: dailyBudget * 1.2 };
      return r;
    }));
    toast.success("Thresholds auto-filled from budget goals");
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Bell className="w-5 h-5 text-primary" /> Smart Alerts & Monitoring
          </CardTitle>
          <CardDescription>
            Set up automated alerts to catch problems early. Never let a campaign waste budget silently.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Stats */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs gap-1">
                <Bell className="w-3 h-3" /> {enabledCount} Active Alert{enabledCount !== 1 ? "s" : ""}
              </Badge>
              <Badge variant="outline" className="text-xs gap-1">
                {rules.length} Total Rules
              </Badge>
            </div>
            <Button variant="outline" size="sm" className="text-xs gap-1" onClick={autoFillFromBudget}>
              <Zap className="w-3 h-3" /> Auto-fill from Budget
            </Button>
          </div>

          {/* Alert rules */}
          <div className="space-y-2">
            {rules.map((rule) => {
              const metricInfo = ALERT_METRICS.find(m => m.value === rule.metric);
              return (
                <div key={rule.id} className={`p-3 rounded-lg border transition-colors ${rule.enabled ? "border-primary/20 bg-primary/5" : "border-border bg-muted/20 opacity-60"}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={rule.enabled}
                        onCheckedChange={v => updateRule(rule.id, "enabled", v)}
                        className="scale-75"
                      />
                      <Input
                        value={rule.name}
                        onChange={e => updateRule(rule.id, "name", e.target.value)}
                        className="h-7 text-xs font-medium border-0 bg-transparent p-0 focus-visible:ring-0 w-40"
                        placeholder="Alert name..."
                      />
                    </div>
                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => removeRule(rule.id)}>
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] text-muted-foreground">When</span>
                    <Select value={rule.metric} onValueChange={v => updateRule(rule.id, "metric", v)}>
                      <SelectTrigger className="h-7 w-44 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {ALERT_METRICS.map(m => (
                          <SelectItem key={m.value} value={m.value} className="text-xs">{m.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <span className="text-[10px] text-muted-foreground">is</span>
                    <Select value={rule.condition} onValueChange={v => updateRule(rule.id, "condition", v as any)}>
                      <SelectTrigger className="h-7 w-24 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="above" className="text-xs">above</SelectItem>
                        <SelectItem value="below" className="text-xs">below</SelectItem>
                        <SelectItem value="equals" className="text-xs">equals</SelectItem>
                      </SelectContent>
                    </Select>

                    <div className="flex items-center gap-1">
                      {metricInfo?.unit === "$" && <span className="text-xs text-muted-foreground">$</span>}
                      <Input
                        type="number"
                        value={rule.threshold}
                        onChange={e => updateRule(rule.id, "threshold", parseFloat(e.target.value) || 0)}
                        className="h-7 w-20 text-xs"
                      />
                      {metricInfo?.unit && metricInfo.unit !== "$" && (
                        <span className="text-xs text-muted-foreground">{metricInfo.unit}</span>
                      )}
                    </div>

                    <span className="text-[10px] text-muted-foreground">check</span>
                    <Select value={rule.checkFrequency} onValueChange={v => updateRule(rule.id, "checkFrequency", v)}>
                      <SelectTrigger className="h-7 w-24 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hourly" className="text-xs">Hourly</SelectItem>
                        <SelectItem value="daily" className="text-xs">Daily</SelectItem>
                        <SelectItem value="weekly" className="text-xs">Weekly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              );
            })}
          </div>

          <Button variant="outline" size="sm" onClick={addRule} className="w-full text-xs gap-1">
            <Plus className="w-3 h-3" /> Add Alert Rule
          </Button>

          {/* Recommended alerts notice */}
          <div className="p-3 rounded-lg border-dashed border bg-muted/20">
            <p className="text-xs font-medium mb-1">💡 Alert Best Practices for Entrepreneurs</p>
            <ul className="text-[11px] text-muted-foreground space-y-0.5">
              <li>• Set CPL alerts at 1.5× your target — catch overspending before it drains budget</li>
              <li>• Monitor CTR daily — a drop below 1% usually means creative fatigue</li>
              <li>• Track ad frequency — above 3× means your audience is seeing ads too often</li>
              <li>• Set daily spend caps to prevent budget overruns on automated campaigns</li>
              <li>• Check no-show rates weekly — high rates mean your qualification needs tightening</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
