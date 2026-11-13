import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CreditCard, RefreshCw } from "lucide-react";
import { toast } from "sonner";

interface PaymentModeSelectorProps {
  title: string;
  totalCents: number;
  clientEmail: string;
  description: string;
  successUrl?: string;
  cancelUrl?: string;
  brandPrimaryColor: string;
  brandAccentColor: string;
  /** Share token of the proposal being paid; the server prices it from the saved line items. */
  proposalToken?: string;
}

type PayMode = "full" | "monthly" | "quarterly" | "three_split";

const PaymentModeSelector = ({
  title,
  totalCents,
  clientEmail,
  description,
  successUrl,
  cancelUrl,
  brandPrimaryColor,
  brandAccentColor,
  proposalToken,
}: PaymentModeSelectorProps) => {
  const [payMode, setPayMode] = useState<PayMode>("full");
  const [payLoading, setPayLoading] = useState(false);

  const monthlyAmount = Math.round(totalCents / 12);
  const quarterlyAmount = Math.round(totalCents / 4);
  const threeSplitAmount = Math.round(totalCents / 3);

  const fmt = (cents: number) =>
    (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 });

  const options: { value: PayMode; id: string; icon: React.ReactNode; label: string; desc: string }[] = [
    {
      value: "full",
      id: "pay-full",
      icon: <CreditCard className="w-4 h-4" />,
      label: "Pay in Full",
      desc: `One-time payment of $${fmt(totalCents)}`,
    },
    {
      value: "three_split",
      id: "pay-three",
      icon: <RefreshCw className="w-4 h-4" />,
      label: "3 Split Payments",
      desc: `3 payments of $${fmt(threeSplitAmount)}/mo`,
    },
    {
      value: "quarterly",
      id: "pay-quarterly",
      icon: <RefreshCw className="w-4 h-4" />,
      label: "Quarterly",
      desc: `4 payments of $${fmt(quarterlyAmount)} every 3 months`,
    },
    {
      value: "monthly",
      id: "pay-monthly",
      icon: <RefreshCw className="w-4 h-4" />,
      label: "Monthly",
      desc: `12 payments of $${fmt(monthlyAmount)}/mo`,
    },
  ];

  const handlePay = async () => {
    setPayLoading(true);
    try {
      const body: Record<string, any> = {
        description,
        customer_email: clientEmail || undefined,
        success_url: successUrl || `${window.location.origin}/payment-success`,
        cancel_url: cancelUrl || window.location.href,
      };

      if (payMode === "full") {
        body.amount_cents = Math.round(totalCents);
        body.mode = "payment";
      } else if (payMode === "monthly") {
        body.amount_cents = monthlyAmount;
        body.mode = "subscription";
      } else if (payMode === "quarterly") {
        body.amount_cents = quarterlyAmount;
        body.mode = "subscription";
        body.interval = "quarter";
      } else {
        // three_split — subscription billed monthly, 3 installments
        body.amount_cents = threeSplitAmount;
        body.mode = "subscription";
      }

      if (proposalToken) {
        delete body.amount_cents;
        body.item = { kind: "proposal", token: proposalToken, plan: payMode };
      }
      const { data, error } = await supabase.functions.invoke("create-checkout", { body });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      if (data?.url) window.location.href = data.url;
    } catch (err: any) {
      toast.error(err.message || "Payment failed");
    } finally {
      setPayLoading(false);
    }
  };

  const currentOption = options.find((o) => o.value === payMode)!;

  return (
    <Card style={{ borderColor: `hsl(${brandAccentColor} / 0.3)` }}>
      <CardContent className="pt-6 space-y-5">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <CreditCard className="w-5 h-5" style={{ color: `hsl(${brandAccentColor})` }} />
          {title}
        </h3>

        <RadioGroup
          value={payMode}
          onValueChange={(v) => setPayMode(v as PayMode)}
          className="space-y-3"
        >
          {options.map((opt) => (
            <label
              key={opt.value}
              htmlFor={opt.id}
              className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                payMode === opt.value
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-muted-foreground/30"
              }`}
            >
              <RadioGroupItem value={opt.value} id={opt.id} className="mt-0.5" />
              <div className="flex-1">
                <div className="font-semibold text-foreground flex items-center gap-2">
                  {opt.icon}
                  {opt.label}
                </div>
                <p className="text-sm text-muted-foreground mt-1">{opt.desc}</p>
              </div>
            </label>
          ))}
        </RadioGroup>

        <Button
          onClick={handlePay}
          disabled={payLoading}
          className="w-full gap-2 text-white"
          style={{ backgroundColor: `hsl(${brandPrimaryColor})` }}
        >
          {currentOption.icon}
          {payLoading ? "Redirecting to Stripe..." : `Pay — ${currentOption.label}`}
        </Button>
      </CardContent>
    </Card>
  );
};

export default PaymentModeSelector;
