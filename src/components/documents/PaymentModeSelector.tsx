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
}

const PaymentModeSelector = ({
  title,
  totalCents,
  clientEmail,
  description,
  successUrl,
  cancelUrl,
  brandPrimaryColor,
  brandAccentColor,
}: PaymentModeSelectorProps) => {
  const [payMode, setPayMode] = useState<"full" | "subscription">("full");
  const [payLoading, setPayLoading] = useState(false);

  const monthlyAmount = Math.round(totalCents / 3);
  const formattedTotal = (totalCents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 });
  const formattedMonthly = (monthlyAmount / 100).toLocaleString("en-US", { minimumFractionDigits: 2 });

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
      } else {
        // Subscription: 3-month installment plan
        body.amount_cents = monthlyAmount;
        body.mode = "subscription";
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

  return (
    <Card style={{ borderColor: `hsl(${brandAccentColor} / 0.3)` }}>
      <CardContent className="pt-6 space-y-5">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <CreditCard className="w-5 h-5" style={{ color: `hsl(${brandAccentColor})` }} />
          {title}
        </h3>

        <RadioGroup
          value={payMode}
          onValueChange={(v) => setPayMode(v as "full" | "subscription")}
          className="space-y-3"
        >
          <label
            htmlFor="pay-full"
            className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
              payMode === "full"
                ? "border-primary bg-primary/5"
                : "border-border hover:border-muted-foreground/30"
            }`}
          >
            <RadioGroupItem value="full" id="pay-full" className="mt-0.5" />
            <div className="flex-1">
              <div className="font-semibold text-foreground flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                Pay in Full
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                One-time payment of{" "}
                <span className="font-bold text-foreground">${formattedTotal}</span>
              </p>
            </div>
          </label>

          <label
            htmlFor="pay-sub"
            className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
              payMode === "subscription"
                ? "border-primary bg-primary/5"
                : "border-border hover:border-muted-foreground/30"
            }`}
          >
            <RadioGroupItem value="subscription" id="pay-sub" className="mt-0.5" />
            <div className="flex-1">
              <div className="font-semibold text-foreground flex items-center gap-2">
                <RefreshCw className="w-4 h-4" />
                Monthly Installments
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                3 payments of{" "}
                <span className="font-bold text-foreground">${formattedMonthly}/mo</span>
              </p>
            </div>
          </label>
        </RadioGroup>

        <Button
          onClick={handlePay}
          disabled={payLoading}
          className="w-full gap-2 text-white"
          style={{ backgroundColor: `hsl(${brandPrimaryColor})` }}
        >
          {payMode === "full" ? (
            <CreditCard className="w-4 h-4" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          {payLoading
            ? "Redirecting to Stripe..."
            : payMode === "full"
              ? `Pay $${formattedTotal} Now`
              : `Start $${formattedMonthly}/mo Plan`}
        </Button>
      </CardContent>
    </Card>
  );
};

export default PaymentModeSelector;
