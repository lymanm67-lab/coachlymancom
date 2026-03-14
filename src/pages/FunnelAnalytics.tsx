import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, TrendingDown, TrendingUp, Users, DollarSign, ArrowDown } from "lucide-react";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

interface FunnelStep {
  step: string;
  count: number;
  pct: number;
  dropOff: number;
}

const STEP_ORDER = ["landing", "checkout", "purchase", "otm_accept", "otm_decline", "downsell_accept", "downsell_decline", "thank_you"];
const STEP_LABELS: Record<string, string> = {
  landing: "Landing Page",
  checkout: "Checkout",
  purchase: "Purchase",
  otm_accept: "OTM Accepted",
  otm_decline: "OTM Declined",
  downsell_accept: "Downsell Accepted",
  downsell_decline: "Downsell Declined",
  thank_you: "Thank You",
};

const FunnelAnalytics = () => {
  const isMobile = useIsMobile();
  const { checking, isAdmin } = useRequireAdmin();
  const [loading, setLoading] = useState(true);
  const [funnels, setFunnels] = useState<any[]>([]);
  const [selectedFunnel, setSelectedFunnel] = useState<string>("all");
  const [leads, setLeads] = useState<any[]>([]);
  const [steps, setSteps] = useState<FunnelStep[]>([]);
  const [totals, setTotals] = useState({ leads: 0, converted: 0, revenue: 0 });

  useEffect(() => {
    loadFunnels();
  }, []);

  useEffect(() => {
    loadLeads();
  }, [selectedFunnel]);

  const loadFunnels = async () => {
    const { data } = await supabase.from("funnels").select("id, name, slug").order("created_at", { ascending: true });
    setFunnels(data || []);
  };

  const loadLeads = async () => {
    setLoading(true);
    let query = supabase.from("funnel_leads").select("*");
    if (selectedFunnel !== "all") query = query.eq("funnel_id", selectedFunnel);
    const { data } = await query;
    const allLeads = data || [];
    setLeads(allLeads);

    // Build funnel steps
    const stepCounts: Record<string, number> = {};
    STEP_ORDER.forEach(s => stepCounts[s] = 0);
    allLeads.forEach(l => {
      if (stepCounts[l.step] !== undefined) stepCounts[l.step]++;
    });

    const total = allLeads.length || 1;
    const builtSteps: FunnelStep[] = STEP_ORDER
      .filter(s => stepCounts[s] > 0)
      .map((s, i, arr) => ({
        step: s,
        count: stepCounts[s],
        pct: Math.round((stepCounts[s] / total) * 100),
        dropOff: i === 0 ? 0 : Math.round(((stepCounts[arr[i - 1]] - stepCounts[s]) / (stepCounts[arr[i - 1]] || 1)) * 100),
      }));

    setSteps(builtSteps);
    setTotals({
      leads: allLeads.length,
      converted: allLeads.filter(l => l.converted).length,
      revenue: 0, // Would need Stripe data
    });
    setLoading(false);
  };

  if (checking || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const conversionRate = totals.leads > 0 ? ((totals.converted / totals.leads) * 100).toFixed(1) : "0";

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>Funnel Analytics | Admin</title></Helmet>
      {isMobile && <Header />}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Funnel Analytics</h1>
            <p className="text-muted-foreground">Visual conversion funnel with drop-off rates</p>
          </div>
          <Select value={selectedFunnel} onValueChange={setSelectedFunnel}>
            <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Funnels</SelectItem>
              {funnels.map(f => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6 text-center">
              <Users className="w-5 h-5 mx-auto mb-1 text-muted-foreground" />
              <p className="text-3xl font-bold">{totals.leads}</p>
              <p className="text-sm text-muted-foreground">Total Leads</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <TrendingUp className="w-5 h-5 mx-auto mb-1 text-primary" />
              <p className="text-3xl font-bold">{totals.converted}</p>
              <p className="text-sm text-muted-foreground">Converted</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <TrendingDown className="w-5 h-5 mx-auto mb-1 text-accent" />
              <p className="text-3xl font-bold">{conversionRate}%</p>
              <p className="text-sm text-muted-foreground">Conversion Rate</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 text-center">
              <DollarSign className="w-5 h-5 mx-auto mb-1 text-primary" />
              <p className="text-3xl font-bold">{steps.length}</p>
              <p className="text-sm text-muted-foreground">Active Steps</p>
            </CardContent>
          </Card>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin" /></div>
        ) : steps.length === 0 ? (
          <Card><CardContent className="py-12 text-center text-muted-foreground">No funnel data yet. Leads will appear as visitors interact with your funnels.</CardContent></Card>
        ) : (
          /* Visual Funnel */
          <Card>
            <CardHeader>
              <CardTitle>Conversion Funnel</CardTitle>
              <CardDescription>Drop-off rates between each step</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {steps.map((step, i) => {
                const widthPct = Math.max(step.pct, 15);
                return (
                  <div key={step.step}>
                    <div className="flex items-center gap-3">
                      <div className="w-32 text-right text-sm font-medium shrink-0">
                        {STEP_LABELS[step.step] || step.step}
                      </div>
                      <div className="flex-1 relative">
                        <div
                          className="h-10 rounded-lg bg-primary/20 flex items-center px-3 transition-all"
                          style={{ width: `${widthPct}%`, background: `hsl(var(--primary) / ${0.15 + (step.pct / 200)})` }}
                        >
                          <span className="text-sm font-bold">{step.count}</span>
                          <span className="text-xs text-muted-foreground ml-2">({step.pct}%)</span>
                        </div>
                      </div>
                    </div>
                    {i < steps.length - 1 && step.dropOff > 0 && (
                      <div className="flex items-center gap-3 py-1">
                        <div className="w-32" />
                        <div className="flex items-center gap-1 text-xs text-destructive ml-4">
                          <ArrowDown className="w-3 h-3" />
                          <span>{step.dropOff}% drop-off</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        {/* Recent Leads Table */}
        {leads.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="text-lg">Recent Leads</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 font-medium">Email</th>
                      <th className="text-left py-2 font-medium">Step</th>
                      <th className="text-left py-2 font-medium">Source</th>
                      <th className="text-left py-2 font-medium">Status</th>
                      <th className="text-left py-2 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.slice(0, 25).map(lead => (
                      <tr key={lead.id} className="border-b border-border/50">
                        <td className="py-2">{lead.email}</td>
                        <td className="py-2"><Badge variant="outline" className="text-xs">{STEP_LABELS[lead.step] || lead.step}</Badge></td>
                        <td className="py-2 text-muted-foreground">{lead.utm_source || "direct"}</td>
                        <td className="py-2">{lead.converted ? <Badge className="text-xs bg-primary/20 text-primary">Converted</Badge> : <Badge variant="outline" className="text-xs">Active</Badge>}</td>
                        <td className="py-2 text-muted-foreground">{new Date(lead.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default FunnelAnalytics;
