import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

interface MonthData {
  month: string;
  income: number;
  expenses: number;
  profit: number;
}

const FinancePnL = () => {
  const [months, setMonths] = useState<MonthData[]>([]);
  const [totals, setTotals] = useState({ income: 0, expenses: 0, profit: 0 });

  useEffect(() => {
    const load = async () => {
      const { data: txns } = await supabase
        .from("financial_transactions")
        .select("type, amount_cents, transaction_date")
        .order("transaction_date", { ascending: true });

      if (!txns || txns.length === 0) return;

      const byMonth: Record<string, { income: number; expenses: number }> = {};

      txns.forEach((t) => {
        const key = t.transaction_date.substring(0, 7); // YYYY-MM
        if (!byMonth[key]) byMonth[key] = { income: 0, expenses: 0 };
        if (t.type === "income") byMonth[key].income += t.amount_cents;
        else byMonth[key].expenses += t.amount_cents;
      });

      const monthsArr = Object.entries(byMonth)
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([month, data]) => ({
          month,
          income: data.income,
          expenses: data.expenses,
          profit: data.income - data.expenses,
        }));

      const totalIncome = monthsArr.reduce((s, m) => s + m.income, 0);
      const totalExpenses = monthsArr.reduce((s, m) => s + m.expenses, 0);

      setMonths(monthsArr);
      setTotals({ income: totalIncome, expenses: totalExpenses, profit: totalIncome - totalExpenses });
    };
    load();
  }, []);

  const fmt = (cents: number) => `$${(Math.abs(cents) / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
  const formatMonth = (m: string) => {
    const [y, mo] = m.split("-");
    return new Date(parseInt(y), parseInt(mo) - 1).toLocaleDateString(undefined, { month: "short", year: "numeric" });
  };

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-card/60 border-border/40">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground mb-1">Total Income</p>
            <p className="text-lg font-bold text-emerald-400">{fmt(totals.income)}</p>
          </CardContent>
        </Card>
        <Card className="bg-card/60 border-border/40">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground mb-1">Total Expenses</p>
            <p className="text-lg font-bold text-red-400">{fmt(totals.expenses)}</p>
          </CardContent>
        </Card>
        <Card className="bg-card/60 border-border/40">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground mb-1">Net Profit</p>
            <p className={`text-lg font-bold ${totals.profit >= 0 ? "text-emerald-400" : "text-red-400"}`}>
              {totals.profit >= 0 ? "" : "-"}{fmt(totals.profit)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Monthly breakdown */}
      {months.length === 0 ? (
        <Card className="bg-card/60 border-border/40">
          <CardContent className="py-12 text-center">
            <p className="text-sm text-muted-foreground">No financial data yet. Add transactions to see your P&L breakdown.</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-card/60 border-border/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Monthly Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              {/* Header */}
              <div className="grid grid-cols-4 text-[10px] text-muted-foreground/60 font-medium py-1.5 border-b border-border/30">
                <span>Month</span>
                <span className="text-right">Income</span>
                <span className="text-right">Expenses</span>
                <span className="text-right">Profit</span>
              </div>
              {months.map((m) => (
                <div key={m.month} className="grid grid-cols-4 text-sm py-2 border-b border-border/10 last:border-0">
                  <span className="text-foreground font-medium text-xs">{formatMonth(m.month)}</span>
                  <span className="text-right text-emerald-400 text-xs">{fmt(m.income)}</span>
                  <span className="text-right text-red-400 text-xs">{fmt(m.expenses)}</span>
                  <span className={`text-right font-medium text-xs ${m.profit >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {m.profit >= 0 ? "" : "-"}{fmt(m.profit)}
                  </span>
                </div>
              ))}
              {/* Totals row */}
              <div className="grid grid-cols-4 text-xs font-bold py-2 border-t-2 border-border/40">
                <span className="text-foreground">Total</span>
                <span className="text-right text-emerald-400">{fmt(totals.income)}</span>
                <span className="text-right text-red-400">{fmt(totals.expenses)}</span>
                <span className={`text-right ${totals.profit >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                  {totals.profit >= 0 ? "" : "-"}{fmt(totals.profit)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default FinancePnL;
