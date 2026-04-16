import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { DollarSign, TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight } from "lucide-react";

const FinanceSnapshot = () => {
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    netProfit: 0,
    monthIncome: 0,
    monthExpenses: 0,
    monthProfit: 0,
  });

  useEffect(() => {
    const load = async () => {
      const { data: txns } = await supabase
        .from("financial_transactions")
        .select("type, amount_cents, transaction_date");

      if (!txns) return;

      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split("T")[0];

      let totalIncome = 0, totalExpenses = 0, monthIncome = 0, monthExpenses = 0;

      txns.forEach((t) => {
        const amt = t.amount_cents;
        const isThisMonth = t.transaction_date >= monthStart;
        if (t.type === "income") {
          totalIncome += amt;
          if (isThisMonth) monthIncome += amt;
        } else {
          totalExpenses += amt;
          if (isThisMonth) monthExpenses += amt;
        }
      });

      setStats({
        totalIncome,
        totalExpenses,
        netProfit: totalIncome - totalExpenses,
        monthIncome,
        monthExpenses,
        monthProfit: monthIncome - monthExpenses,
      });
    };
    load();
  }, []);

  const fmt = (cents: number) => `$${(Math.abs(cents) / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}`;

  const kpis = [
    { label: "Total Income", value: fmt(stats.totalIncome), icon: TrendingUp, color: "text-emerald-400", sub: "All time" },
    { label: "Total Expenses", value: fmt(stats.totalExpenses), icon: TrendingDown, color: "text-red-400", sub: "All time" },
    { label: "Net Profit", value: `${stats.netProfit >= 0 ? "" : "-"}${fmt(stats.netProfit)}`, icon: Wallet, color: stats.netProfit >= 0 ? "text-emerald-400" : "text-red-400", sub: "All time" },
    { label: "MTD Income", value: fmt(stats.monthIncome), icon: ArrowUpRight, color: "text-sky-400", sub: "This month" },
    { label: "MTD Expenses", value: fmt(stats.monthExpenses), icon: ArrowDownRight, color: "text-amber-400", sub: "This month" },
    { label: "MTD Profit", value: `${stats.monthProfit >= 0 ? "" : "-"}${fmt(stats.monthProfit)}`, icon: DollarSign, color: stats.monthProfit >= 0 ? "text-emerald-400" : "text-red-400", sub: "This month" },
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
            <p className="text-[10px] text-muted-foreground/60 mt-1">{kpi.sub}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default FinanceSnapshot;
