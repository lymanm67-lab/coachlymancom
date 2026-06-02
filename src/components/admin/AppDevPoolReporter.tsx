import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, Send, CheckCircle2, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface OutboxEntry {
  id: string;
  amount_usd: number;
  credits_used: number;
  note: string | null;
  posted: boolean;
  created_at: string;
}

export default function AppDevPoolReporter() {
  const { toast } = useToast();
  const [amount, setAmount] = useState("");
  const [credits, setCredits] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [entries, setEntries] = useState<OutboxEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEntries = useCallback(async () => {
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const { data, error } = await supabase
      .from("app_dev_pool_outbox")
      .select("id, amount_usd, credits_used, note, posted, created_at")
      .gte("created_at", monthStart.toISOString())
      .order("created_at", { ascending: false });
    if (!error) setEntries(data || []);
    setLoading(false);
  }, []);

  useEffect(() => { fetchEntries(); }, [fetchEntries]);

  const handleSubmit = async () => {
    const amountNum = parseFloat(amount) || 0;
    const creditsNum = parseFloat(credits) || 0;
    if (amountNum === 0 && creditsNum === 0) {
      toast({ title: "Enter $ or credits", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    const { data, error } = await supabase.functions.invoke("report-app-dev-spend", {
      body: { amount_usd: amountNum, credits: creditsNum, note: note || null },
    });
    setSubmitting(false);
    if (error || !data?.ok) {
      toast({
        title: "Failed to log to pool",
        description: data?.hub_error || data?.error || error?.message || "Unknown error",
        variant: "destructive",
      });
    } else {
      toast({ title: "Logged to PrismMoney pool", description: `$${amountNum.toFixed(2)} · ${creditsNum} credits` });
      setAmount(""); setCredits(""); setNote("");
    }
    fetchEntries();
  };

  const totalUsd = entries.reduce((s, e) => s + Number(e.amount_usd), 0);
  const totalCredits = entries.reduce((s, e) => s + Number(e.credits_used), 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">App-Dev Pool Reporter</CardTitle>
        <CardDescription>
          Log this app's Lovable spend & credits into your shared PrismMoney pool.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="adp-amount">$ used</Label>
            <Input
              id="adp-amount" type="number" min="0" step="0.01"
              placeholder="0.00"
              value={amount} onChange={(e) => setAmount(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="adp-credits">Credits used</Label>
            <Input
              id="adp-credits" type="number" min="0" step="1"
              placeholder="0"
              value={credits} onChange={(e) => setCredits(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="adp-note">Note (optional)</Label>
          <Textarea
            id="adp-note" rows={2}
            placeholder="What did you build?"
            value={note} onChange={(e) => setNote(e.target.value)}
          />
        </div>
        <Button onClick={handleSubmit} disabled={submitting} className="w-full sm:w-auto">
          {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
          Log to pool
        </Button>

        <div className="pt-4 border-t border-border">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold">This month</h3>
            <div className="flex gap-2">
              <Badge variant="secondary">${totalUsd.toFixed(2)}</Badge>
              <Badge variant="secondary">{totalCredits} credits</Badge>
            </div>
          </div>
          {loading ? (
            <div className="text-sm text-muted-foreground">Loading...</div>
          ) : entries.length === 0 ? (
            <div className="text-sm text-muted-foreground">No entries yet this month.</div>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {entries.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-3 py-1 border-b border-border/40 last:border-0">
                  <span className="text-muted-foreground tabular-nums">
                    {new Date(e.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  </span>
                  <span className="tabular-nums">${Number(e.amount_usd).toFixed(2)}</span>
                  <span className="tabular-nums">{Number(e.credits_used)} cr</span>
                  <span className="flex-1 truncate text-muted-foreground text-xs">{e.note || ""}</span>
                  {e.posted ? (
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-label="Posted" />
                  ) : (
                    <Clock className="w-4 h-4 text-muted-foreground shrink-0" aria-label="Pending" />
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
