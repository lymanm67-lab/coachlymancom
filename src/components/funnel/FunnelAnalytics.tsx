import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Users, DollarSign, AlertTriangle } from "lucide-react";
import { formatCents } from "@/lib/funnelConfig";
import type { Funnel } from "@/hooks/useFunnel";

interface FunnelStats {
  funnel_id: string;
  funnel_name: string;
  slug: string;
  landing: number;
  checkout: number;
  otm: number;
  downsell: number;
  converted: number;
  total_leads: number;
  revenue_cents: number;
}

const useFunnelAnalytics = (funnels: Funnel[] | undefined) => {
  return useQuery({
    queryKey: ["funnel-analytics"],
    queryFn: async () => {
      if (!funnels?.length) return [];

      const { data: leads, error } = await supabase
        .from("funnel_leads" as any)
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const statsMap = new Map<string, FunnelStats>();

      // Init stats for each funnel
      for (const f of funnels) {
        statsMap.set(f.id, {
          funnel_id: f.id,
          funnel_name: f.name,
          slug: f.slug,
          landing: 0,
          checkout: 0,
          otm: 0,
          downsell: 0,
          converted: 0,
          total_leads: 0,
          revenue_cents: 0,
        });
      }

      // Aggregate leads
      for (const lead of (leads || []) as any[]) {
        const stats = statsMap.get(lead.funnel_id);
        if (!stats) continue;

        stats.total_leads++;
        if (lead.step === "landing") stats.landing++;
        if (lead.step === "checkout") stats.checkout++;
        if (lead.step === "otm") stats.otm++;
        if (lead.step === "downsell") stats.downsell++;
        if (lead.converted) stats.converted++;
      }

      // Estimate revenue from converted leads
      for (const f of funnels) {
        const stats = statsMap.get(f.id);
        if (stats) {
          stats.revenue_cents = stats.converted * f.main_price_cents;
        }
      }

      return Array.from(statsMap.values());
    },
    enabled: !!funnels?.length,
  });
};

const pct = (num: number, denom: number) =>
  denom === 0 ? "0%" : `${Math.round((num / denom) * 100)}%`;

const FunnelAnalytics = ({ funnels }: { funnels: Funnel[] | undefined }) => {
  const { data: stats, isLoading } = useFunnelAnalytics(funnels);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="w-6 h-6 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!stats?.length) {
    return (
      <p className="text-sm text-muted-foreground font-body text-center py-6">
        No analytics data yet. Leads will appear here once funnels receive traffic.
      </p>
    );
  }

  const totals = stats.reduce(
    (acc, s) => ({
      leads: acc.leads + s.total_leads,
      converted: acc.converted + s.converted,
      revenue: acc.revenue + s.revenue_cents,
      abandoned: acc.abandoned + (s.landing - s.converted),
    }),
    { leads: 0, converted: 0, revenue: 0, abandoned: 0 }
  );

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-heading font-bold">{totals.leads}</p>
              <p className="text-xs text-muted-foreground font-body">Total Leads</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-heading font-bold">{pct(totals.converted, totals.leads)}</p>
              <p className="text-xs text-muted-foreground font-body">Conversion Rate</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-heading font-bold">{formatCents(totals.revenue)}</p>
              <p className="text-xs text-muted-foreground font-body">Est. Revenue</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-heading font-bold">{totals.abandoned}</p>
              <p className="text-xs text-muted-foreground font-body">Abandoned</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Per-Funnel Breakdown */}
      <div className="space-y-3">
        <h3 className="font-heading font-bold text-sm">Funnel Performance</h3>
        {stats.map((s) => (
          <Card key={s.funnel_id}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-heading font-bold text-sm">{s.funnel_name}</h4>
                <Badge variant="outline" className="text-xs">{formatCents(s.revenue_cents)} revenue</Badge>
              </div>
              {/* Step Funnel */}
              <div className="grid grid-cols-4 gap-2 text-center">
                {([
                  { label: "Landing", count: s.landing, rate: pct(s.landing, s.total_leads || s.landing) },
                  { label: "Checkout", count: s.checkout, rate: pct(s.checkout, s.landing) },
                  { label: "OTM", count: s.otm, rate: pct(s.otm, s.checkout || 1) },
                  { label: "Converted", count: s.converted, rate: pct(s.converted, s.landing) },
                ] as const).map((step, i) => (
                  <div key={step.label} className="relative">
                    <p className="text-lg font-heading font-bold">{step.count}</p>
                    <p className="text-[10px] text-muted-foreground font-body">{step.label}</p>
                    <p className="text-[10px] font-semibold text-accent">{step.rate}</p>
                    {i < 3 && (
                      <div className="absolute right-0 top-1/2 -translate-y-1/2 text-muted-foreground/30">→</div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default FunnelAnalytics;
