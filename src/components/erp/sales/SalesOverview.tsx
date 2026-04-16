import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { DollarSign, Receipt, FileCheck, AlertTriangle, TrendingUp, Clock } from "lucide-react";

const SalesOverview = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    paidInvoices: 0,
    pendingInvoices: 0,
    overdueInvoices: 0,
    activeQuotes: 0,
    acceptedProposals: 0,
  });

  useEffect(() => {
    const load = async () => {
      const [
        { data: invoices },
        { data: quotes },
        { data: proposals },
      ] = await Promise.all([
        supabase.from("invoices").select("amount_cents, status"),
        supabase.from("sales_quotes").select("status"),
        supabase.from("proposals").select("status"),
      ]);

      const paid = invoices?.filter((i) => i.status === "paid") || [];
      const pending = invoices?.filter((i) => i.status === "sent") || [];
      const overdue = invoices?.filter((i) => i.status === "overdue") || [];

      setStats({
        totalRevenue: paid.reduce((sum, i) => sum + i.amount_cents, 0),
        paidInvoices: paid.length,
        pendingInvoices: pending.length,
        overdueInvoices: overdue.length,
        activeQuotes: quotes?.filter((q) => q.status === "sent").length || 0,
        acceptedProposals: proposals?.filter((p) => p.status === "accepted").length || 0,
      });
    };
    load();
  }, []);

  const kpis = [
    { label: "Total Revenue", value: `$${(stats.totalRevenue / 100).toLocaleString()}`, icon: DollarSign, color: "text-emerald-400" },
    { label: "Paid Invoices", value: stats.paidInvoices, icon: FileCheck, color: "text-sky-400" },
    { label: "Pending", value: stats.pendingInvoices, icon: Clock, color: "text-amber-400" },
    { label: "Overdue", value: stats.overdueInvoices, icon: AlertTriangle, color: "text-red-400" },
    { label: "Active Quotes", value: stats.activeQuotes, icon: Receipt, color: "text-violet-400" },
    { label: "Won Proposals", value: stats.acceptedProposals, icon: TrendingUp, color: "text-emerald-400" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {kpis.map((kpi) => (
        <Card key={kpi.label} className="bg-card/60 border-border/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-muted-foreground flex items-center gap-2">
              <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
              {kpi.label}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-heading font-bold text-foreground">{kpi.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default SalesOverview;
