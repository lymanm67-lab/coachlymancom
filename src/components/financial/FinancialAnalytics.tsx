import { useState, useEffect } from "react";
import { TrendingUp, TrendingDown, Calendar, Download, Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from "recharts";

interface Snapshot {
  id: string;
  snapshot_date: string;
  funding_readiness_score: number | null;
  payroll_runway_days: number | null;
  survival_index_score: number | null;
  credit_utilization_pct: number | null;
  business_credit_score: number | null;
  cash_reserves_cents: number | null;
}

const FinancialAnalytics = () => {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSnapshots();
  }, []);

  const loadSnapshots = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setLoading(false); return; }

    const { data } = await supabase
      .from("financial_snapshots")
      .select("*")
      .eq("user_id", user.id)
      .order("snapshot_date", { ascending: true })
      .limit(90);

    setSnapshots((data as Snapshot[]) || []);
    setLoading(false);
  };

  const saveSnapshot = async () => {
    setSaving(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setSaving(false); return; }

    await supabase.from("financial_snapshots").insert({
      user_id: user.id,
      snapshot_date: new Date().toISOString().split("T")[0],
    });

    await loadSnapshots();
    setSaving(false);
  };

  const exportCSV = () => {
    if (!snapshots.length) return;
    const headers = ["Date", "Funding Score", "Runway Days", "Survival Index", "Utilization %", "Biz Credit", "Cash Reserves"];
    const rows = snapshots.map(s => [
      s.snapshot_date,
      s.funding_readiness_score ?? "",
      s.payroll_runway_days ?? "",
      s.survival_index_score ?? "",
      s.credit_utilization_pct ?? "",
      s.business_credit_score ?? "",
      s.cash_reserves_cents ? (s.cash_reserves_cents / 100).toFixed(2) : "",
    ]);
    const csv = [headers, ...rows].map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `focusos-capital-analytics-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const chartData = snapshots.map(s => ({
    date: new Date(s.snapshot_date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    "Funding Score": s.funding_readiness_score,
    "Runway Days": s.payroll_runway_days,
    "Survival Index": s.survival_index_score,
    "Utilization %": s.credit_utilization_pct,
    "Biz Credit": s.business_credit_score,
  }));

  const latest = snapshots[snapshots.length - 1];
  const prev = snapshots.length > 1 ? snapshots[snapshots.length - 2] : null;

  const kpis = latest ? [
    { label: "Funding Score", value: latest.funding_readiness_score, prev: prev?.funding_readiness_score, suffix: "/100" },
    { label: "Runway Days", value: latest.payroll_runway_days, prev: prev?.payroll_runway_days, suffix: " days" },
    { label: "Survival Index", value: latest.survival_index_score, prev: prev?.survival_index_score, suffix: "/100" },
    { label: "Utilization", value: latest.credit_utilization_pct, prev: prev?.credit_utilization_pct, suffix: "%", invertTrend: true },
  ] : [];

  if (loading) {
    return <div className="text-center py-12 text-muted-foreground text-sm">Loading analytics...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Actions */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h3 className="font-semibold text-lg">Financial Health Trends</h3>
          <p className="text-sm text-muted-foreground">{snapshots.length} snapshots recorded</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportCSV} disabled={!snapshots.length}>
            <Download className="h-4 w-4 mr-1" /> Export CSV
          </Button>
          <Button size="sm" onClick={saveSnapshot} disabled={saving}>
            <Plus className="h-4 w-4 mr-1" /> Save Snapshot
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      {kpis.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map(kpi => {
            const delta = kpi.value != null && kpi.prev != null ? kpi.value - kpi.prev : null;
            const isGood = delta != null ? (kpi.invertTrend ? delta < 0 : delta > 0) : null;
            return (
              <Card key={kpi.label}>
                <CardContent className="pt-4 pb-3">
                  <p className="text-xs text-muted-foreground">{kpi.label}</p>
                  <div className="flex items-end gap-2 mt-1">
                    <span className="text-2xl font-bold font-display">{kpi.value ?? "—"}</span>
                    <span className="text-xs text-muted-foreground mb-1">{kpi.suffix}</span>
                    {delta != null && (
                      <Badge variant="outline" className={`ml-auto text-xs ${isGood ? "text-emerald-600 border-emerald-300" : "text-red-600 border-red-300"}`}>
                        {isGood ? <TrendingUp className="h-3 w-3 mr-0.5" /> : <TrendingDown className="h-3 w-3 mr-0.5" />}
                        {delta > 0 ? "+" : ""}{delta}
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Trend Chart */}
      {chartData.length > 1 ? (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Score Trends</CardTitle>
            <CardDescription className="text-xs">Funding readiness, survival index, and business credit over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="Funding Score" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Survival Index" stroke="#ef4444" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Biz Credit" stroke="#06b6d4" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-16 text-center">
            <Calendar className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="font-medium text-sm">No trend data yet</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
              Save snapshots regularly to track your financial health over time. Click "Save Snapshot" to record today's metrics.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Runway & Utilization Bar Chart */}
      {chartData.length > 1 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Runway & Utilization</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Runway Days" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Utilization %" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default FinancialAnalytics;
