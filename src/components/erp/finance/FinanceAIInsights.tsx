import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Sparkles, Loader2 } from "lucide-react";

const FinanceAIInsights = () => {
  const [insights, setInsights] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [{ data: txns }, { data: invoices }] = await Promise.all([
        supabase.from("financial_transactions").select("type, amount_cents, category, transaction_date"),
        supabase.from("invoices").select("amount_cents, status"),
      ]);

      const income = (txns || []).filter((t) => t.type === "income");
      const expenses = (txns || []).filter((t) => t.type === "expense");
      const totalIncome = income.reduce((s, t) => s + t.amount_cents, 0);
      const totalExpenses = expenses.reduce((s, t) => s + t.amount_cents, 0);
      const pendingInvoices = (invoices || []).filter((i) => i.status === "sent");
      const pendingAmount = pendingInvoices.reduce((s, i) => s + i.amount_cents, 0);

      // Category breakdown
      const expByCat: Record<string, number> = {};
      expenses.forEach((e) => {
        expByCat[e.category] = (expByCat[e.category] || 0) + e.amount_cents;
      });
      const topExpenses = Object.entries(expByCat)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
        .map(([cat, amt]) => `${cat}: $${(amt / 100).toFixed(2)}`)
        .join(", ");

      try {
        const { data } = await supabase.functions.invoke("engagement-ai", {
          body: {
            prompt: `You are a solo-founder financial advisor. Analyze these metrics and give 4 concise, actionable recommendations:

- Total income: $${(totalIncome / 100).toFixed(2)}
- Total expenses: $${(totalExpenses / 100).toFixed(2)}
- Net profit: $${((totalIncome - totalExpenses) / 100).toFixed(2)}
- Profit margin: ${totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100).toFixed(1) : 0}%
- Pending invoices: ${pendingInvoices.length} ($${(pendingAmount / 100).toFixed(2)})
- Top expense categories: ${topExpenses || "None yet"}

Focus on: profit margin optimization, cash flow, expense reduction, and revenue diversification. Keep each under 2 sentences. Format as numbered list.`,
          },
        });
        setInsights(data?.generatedText || data?.text || "Unable to generate insights.");
      } catch {
        setInsights("AI insights temporarily unavailable.");
      }
      setLoading(false);
    };
    load();
  }, []);

  return (
    <Card className="bg-card/60 border-border/40">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-primary" /> AI Financial Advisor
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" /> Analyzing financial data...
          </div>
        ) : (
          <p className="text-sm text-muted-foreground whitespace-pre-line">{insights}</p>
        )}
      </CardContent>
    </Card>
  );
};

export default FinanceAIInsights;
