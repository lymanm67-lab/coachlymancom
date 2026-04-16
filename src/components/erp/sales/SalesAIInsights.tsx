import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Sparkles, AlertTriangle, TrendingUp, DollarSign, Loader2 } from "lucide-react";

const SalesAIInsights = () => {
  const [insights, setInsights] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, paid: 0, pending: 0, overdue: 0, revenue: 0, quotes: 0 });

  useEffect(() => {
    const load = async () => {
      const [{ data: invoices }, { data: quotes }] = await Promise.all([
        supabase.from("invoices").select("amount_cents, status"),
        supabase.from("sales_quotes").select("status"),
      ]);

      const inv = invoices || [];
      const paid = inv.filter((i) => i.status === "paid");
      const pending = inv.filter((i) => i.status === "sent");
      const overdue = inv.filter((i) => i.status === "overdue");
      const revenue = paid.reduce((s, i) => s + i.amount_cents, 0);

      const s = {
        total: inv.length,
        paid: paid.length,
        pending: pending.length,
        overdue: overdue.length,
        revenue,
        quotes: quotes?.filter((q) => q.status === "sent").length || 0,
      };
      setStats(s);

      // Get AI analysis
      try {
        const { data } = await supabase.functions.invoke("engagement-ai", {
          body: {
            prompt: `You are a solo-founder business advisor. Analyze these sales metrics and give 3 concise, actionable recommendations:

- Total invoices: ${s.total}
- Paid: ${s.paid} ($${(s.revenue / 100).toFixed(2)} revenue)
- Pending: ${s.pending}
- Overdue: ${s.overdue}
- Active quotes: ${s.quotes}

Focus on: cash flow improvement, collection strategy, and revenue growth. Keep each recommendation under 2 sentences. Format as numbered list.`,
          },
        });
        setInsights(data?.generatedText || data?.text || "Unable to generate insights at this time.");
      } catch {
        setInsights("AI insights temporarily unavailable.");
      }
      setLoading(false);
    };
    load();
  }, []);

  const alerts = [];
  if (stats.overdue > 0)
    alerts.push({ icon: AlertTriangle, color: "text-red-400", text: `${stats.overdue} overdue invoice(s) need immediate follow-up` });
  if (stats.pending > 3)
    alerts.push({ icon: DollarSign, color: "text-amber-400", text: `${stats.pending} pending invoices - consider sending reminders` });
  if (stats.quotes > 0)
    alerts.push({ icon: TrendingUp, color: "text-sky-400", text: `${stats.quotes} active quotes awaiting client response` });

  return (
    <div className="space-y-4">
      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((a, i) => (
            <Card key={i} className="bg-card/60 border-border/40">
              <CardContent className="p-3 flex items-center gap-3">
                <a.icon className={`w-4 h-4 ${a.color} shrink-0`} />
                <p className="text-sm text-foreground">{a.text}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Card className="bg-card/60 border-border/40">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" /> AI Revenue Advisor
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" /> Analyzing sales data...
            </div>
          ) : (
            <p className="text-sm text-muted-foreground whitespace-pre-line">{insights}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SalesAIInsights;
