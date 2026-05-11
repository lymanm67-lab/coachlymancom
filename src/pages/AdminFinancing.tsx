import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { CreditCard, ExternalLink, Save, AlertCircle, CheckCircle2, XCircle, RefreshCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type BnplCheck = {
  account: { id: string; country: string; default_currency: string; charges_enabled: boolean; payouts_enabled: boolean };
  configuration: { id: string; name: string; is_default: boolean } | null;
  methods: { id: string; label: string; available: boolean; preference: string | null; status_reason: string | null }[];
};

type FinancingOption = {
  id: string;
  provider: string;
  display_name: string;
  description: string | null;
  min_amount_cents: number;
  max_amount_cents: number;
  application_url: string | null;
  apr_estimate: string | null;
  term_months_min: number | null;
  term_months_max: number | null;
  enabled: boolean;
  display_order: number;
};

const AdminFinancing = () => {
  useRequireAdmin();
  const [options, setOptions] = useState<FinancingOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [bnpl, setBnpl] = useState<BnplCheck | null>(null);
  const [bnplLoading, setBnplLoading] = useState(false);
  const [bnplError, setBnplError] = useState<string | null>(null);

  const checkBnpl = async () => {
    setBnplLoading(true);
    setBnplError(null);
    const { data, error } = await supabase.functions.invoke("check-stripe-bnpl-eligibility");
    setBnplLoading(false);
    if (error) return setBnplError(error.message);
    if ((data as any)?.error) return setBnplError((data as any).error);
    setBnpl(data as BnplCheck);
  };

  useEffect(() => {
    checkBnpl();
  }, []);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("financing_options")
      .select("*")
      .order("display_order", { ascending: true });
    if (error) toast.error(error.message);
    else setOptions((data as FinancingOption[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (id: string, patch: Partial<FinancingOption>) => {
    setSavingId(id);
    const { error } = await supabase.from("financing_options").update(patch).eq("id", id);
    setSavingId(null);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    setOptions((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  };

  return (
    <div className="min-h-screen bg-dark-section p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <CreditCard className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold text-foreground">Client Financing</h1>
            <p className="text-muted-foreground">
              Configure how clients can pay you for high-ticket offers. You get paid upfront, the
              provider collects from the client.
            </p>
          </div>
        </div>

        <Alert className="border-primary/40 bg-primary/5">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Stripe BNPL is automatic</AlertTitle>
          <AlertDescription className="text-sm">
            Affirm, Klarna, and Afterpay appear automatically in your Stripe Checkout once they are
            enabled in your Stripe Dashboard{" "}
            <a
              href="https://dashboard.stripe.com/settings/payment_methods"
              target="_blank"
              rel="noreferrer"
              className="underline text-primary inline-flex items-center gap-1"
            >
              Settings → Payment Methods <ExternalLink className="h-3 w-3" />
            </a>
            . The toggles below control which providers show in the on-page Financing Calculator.
          </AlertDescription>
        </Alert>

        {loading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : (
          <div className="space-y-3">
            {options.map((o) => (
              <Card key={o.id} className="bg-card/50">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-lg">
                      {o.display_name}
                      <Badge variant="outline" className="text-xs">{o.provider}</Badge>
                      {o.apr_estimate && (
                        <Badge variant="secondary" className="text-xs">{o.apr_estimate}</Badge>
                      )}
                    </CardTitle>
                    <Switch
                      checked={o.enabled}
                      onCheckedChange={(v) => save(o.id, { enabled: v })}
                      disabled={savingId === o.id}
                    />
                  </div>
                  {o.description && (
                    <p className="text-sm text-muted-foreground">{o.description}</p>
                  )}
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-xs text-muted-foreground">Min ($)</label>
                    <Input
                      type="number"
                      defaultValue={o.min_amount_cents / 100}
                      onBlur={(e) =>
                        save(o.id, { min_amount_cents: Math.round(Number(e.target.value) * 100) })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">Max ($)</label>
                    <Input
                      type="number"
                      defaultValue={o.max_amount_cents / 100}
                      onBlur={(e) =>
                        save(o.id, { max_amount_cents: Math.round(Number(e.target.value) * 100) })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">Term max (mo)</label>
                    <Input
                      type="number"
                      defaultValue={o.term_months_max || ""}
                      onBlur={(e) =>
                        save(o.id, { term_months_max: Number(e.target.value) || null })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">Application URL</label>
                    <Input
                      defaultValue={o.application_url || ""}
                      placeholder="https://..."
                      onBlur={(e) => save(o.id, { application_url: e.target.value || null })}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Card className="bg-accent/5 border-accent/30">
          <CardHeader>
            <CardTitle className="text-base">Decision tree shown to clients</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-1 font-mono">
            <p>{"<"} $1,000 → Klarna / Afterpay (Pay-in-4)</p>
            <p>$1,000 to $5,000 → Affirm 3-12 months</p>
            <p>$5,000 to $30,000 → Affirm 12-36 months</p>
            <p>$30,000+ → Bread / Uplift application + Promissory Note fallback</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminFinancing;
