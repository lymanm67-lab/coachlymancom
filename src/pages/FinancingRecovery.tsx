import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { BackToERPButton } from "@/components/bopa/BackToERPButton";
import { CreditCard, Loader2, RefreshCcw, Mail, RotateCcw } from "lucide-react";

interface Recovery {
  id: string;
  stripe_payment_intent_id: string;
  customer_email: string | null;
  customer_name: string | null;
  amount: number | null;
  currency: string | null;
  failure_reason: string | null;
  status: string | null;
  created_at: string;
  recovery_email_sent_at: string | null;
}

const FinancingRecovery = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const { toast } = useToast();
  const [rows, setRows] = useState<Recovery[]>([]);
  const [busy, setBusy] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [customMsg, setCustomMsg] = useState("");

  const refresh = async () => {
    setBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("recover-failed-charge", { body: { action: "list" } });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      setRows(((data as any).recoveries || []) as Recovery[]);
    } catch (e: any) {
      toast({ title: "Failed to load", description: e.message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { if (isAdmin) refresh(); }, [isAdmin]);

  const sendEmail = async (r: Recovery) => {
    if (!r.customer_email) {
      toast({ title: "No email on file", variant: "destructive" });
      return;
    }
    if (!confirm(`Send recovery email to ${r.customer_email}?`)) return;
    try {
      const { data, error } = await supabase.functions.invoke("recover-failed-charge", {
        body: { action: "send_email", payment_intent_id: r.stripe_payment_intent_id, customer_email: r.customer_email, custom_message: customMsg || undefined },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      toast({ title: "Email sent" });
      setCustomMsg("");
      setActiveId(null);
      await refresh();
    } catch (e: any) {
      toast({ title: "Send failed", description: e.message, variant: "destructive" });
    }
  };

  const retry = async (r: Recovery) => {
    if (!confirm("Retry this charge with the saved payment method?")) return;
    try {
      const { data, error } = await supabase.functions.invoke("recover-failed-charge", {
        body: { action: "retry", payment_intent_id: r.stripe_payment_intent_id },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      toast({ title: `Status: ${(data as any).status}` });
      await refresh();
    } catch (e: any) {
      toast({ title: "Retry failed", description: e.message, variant: "destructive" });
    }
  };

  const fmtMoney = (cents: number | null, cur: string | null) =>
    cents == null ? "n/a" : new Intl.NumberFormat("en-US", { style: "currency", currency: (cur || "usd").toUpperCase() }).format(cents / 100);

  if (checking) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin" /></div>;
  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>Card Decline Recovery | Coach Lyman</title></Helmet>
      <BackToERPButton />
      <div className="container mx-auto px-4 py-10 max-w-6xl">
        <header className="mb-6 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <CreditCard className="w-7 h-7 text-amber-400" />
              <h1 className="text-3xl font-bold">Card Decline Recovery</h1>
            </div>
            <p className="text-muted-foreground max-w-2xl">Pull failed Stripe payment intents from the last 30 days. Send recovery emails or retry the charge with the saved payment method. Most "lost" deals are just declined cards.</p>
          </div>
          <Button onClick={refresh} disabled={busy} variant="outline"><RefreshCcw className="w-4 h-4 mr-2" /> Refresh</Button>
        </header>

        <Card>
          <CardHeader><CardTitle className="text-lg">Open Recoveries ({rows.filter(r => r.status !== "recovered").length})</CardTitle></CardHeader>
          <CardContent>
            {rows.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">No failed charges in the last 30 days. Click Refresh to re-sync from Stripe.</p>
            ) : (
              <div className="space-y-3">
                {rows.map(r => (
                  <div key={r.id} className="border rounded-lg p-4 bg-card/50">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{r.customer_name || r.customer_email || "Unknown customer"}</p>
                        {r.customer_email && r.customer_name && <p className="text-xs text-muted-foreground">{r.customer_email}</p>}
                        <p className="text-sm mt-1"><span className="font-mono text-amber-400">{fmtMoney(r.amount, r.currency)}</span> · <span className="text-muted-foreground">{r.failure_reason || "unknown reason"}</span></p>
                        <p className="text-[10px] text-muted-foreground mt-1">{r.stripe_payment_intent_id}</p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${r.status === "recovered" ? "bg-emerald-500/20 text-emerald-400" : r.status === "contacted" ? "bg-sky-500/20 text-sky-400" : "bg-amber-500/20 text-amber-400"}`}>{r.status || "open"}</span>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => setActiveId(activeId === r.id ? null : r.id)}><Mail className="w-3.5 h-3.5 mr-1" /> Email</Button>
                          <Button size="sm" variant="outline" onClick={() => retry(r)}><RotateCcw className="w-3.5 h-3.5 mr-1" /> Retry</Button>
                        </div>
                      </div>
                    </div>
                    {activeId === r.id && (
                      <div className="mt-3 pt-3 border-t space-y-2">
                        <Textarea rows={4} placeholder="Optional: custom message (otherwise a friendly default is used)" value={customMsg} onChange={e => setCustomMsg(e.target.value)} />
                        <div className="flex gap-2 justify-end">
                          <Button size="sm" variant="ghost" onClick={() => { setActiveId(null); setCustomMsg(""); }}>Cancel</Button>
                          <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-black" onClick={() => sendEmail(r)}>Send Email</Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader><CardTitle className="text-lg">Financing & BNPL Setup</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>To recover even more lost revenue, enable installment / BNPL options in your Stripe account:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Affirm</strong> — best for $500+ coaching offers in the US.</li>
              <li><strong>Klarna / Afterpay</strong> — pay-in-4 for lower-ticket products.</li>
              <li><strong>Stripe Capital / ACH</strong> — for larger enterprise contracts.</li>
            </ul>
            <p>Enable these in your Stripe Dashboard → Settings → Payment methods. Once enabled, they'll show automatically on Stripe-hosted checkout pages.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FinancingRecovery;
