import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { CreditCard, DollarSign, Lock } from "lucide-react";
import Header from "@/components/Header";
import Breadcrumbs from "@/components/Breadcrumbs";
import { useIsMobile } from "@/hooks/use-mobile";

const COMPANIES = [
  "Focused Driven Lifestyle Coaching",
  "Focused Driven Compliance",
  "Dr. Lyman A. Montgomery",
];

const DESCRIPTION_PRESETS = ["Speaking", "Consulting", "Book Sales"];

const Pay = () => {
  const isMobile = useIsMobile();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [company, setCompany] = useState("");
  const [description, setDescription] = useState("");
  const [customNote, setCustomNote] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const amountCents = Math.round(parseFloat(amount) * 100);
      if (isNaN(amountCents) || amountCents < 50) {
        throw new Error("Minimum payment is $0.50");
      }

      const descParts = [company, description, customNote.trim()].filter(Boolean).join(" — ") || "Payment to CoachLyman";

      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          item: { kind: "open_payment", amount_cents: amountCents, note: descParts },
          customer_email: email.trim(),
        },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      if (!data?.url) throw new Error("No checkout URL returned");

      window.location.href = data.url;
    } catch (err: any) {
      toast.error(err.message || "Payment failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Make a Payment | CoachLyman</title>
        <meta name="description" content="Make a secure payment to CoachLyman for coaching services, books, or speaking engagements." />
        <link rel="canonical" href="https://www.coachlyman.com/pay" />
      </Helmet>
      {isMobile && <Header />}
      {isMobile && <Breadcrumbs items={[{ label: "Pay" }]} />}
      <div className="container mx-auto px-4 py-12 max-w-lg">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold font-heading text-foreground">Make a Payment</h1>
          <p className="text-muted-foreground mt-2">
            Secure payment powered by Stripe
          </p>
        </div>

        <Card className="border-2 border-border shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-xl">
              <CreditCard className="w-5 h-5 text-primary" />
              Payment Details
            </CardTitle>
            <CardDescription>
              Enter your details and amount below. You'll be redirected to Stripe's secure checkout.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePay} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="pay-email">Email Address *</Label>
                <Input
                  id="pay-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pay-name">Full Name</Label>
                <Input
                  id="pay-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pay-company">Company *</Label>
                <Select value={company} onValueChange={setCompany} required>
                  <SelectTrigger id="pay-company">
                    <SelectValue placeholder="Select a company" />
                  </SelectTrigger>
                  <SelectContent>
                    {COMPANIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="pay-amount">Amount (USD) *</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    id="pay-amount"
                    type="number"
                    step="0.01"
                    min="0.50"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="100.00"
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Description *</Label>
                <div className="flex flex-wrap gap-2">
                  {DESCRIPTION_PRESETS.map((preset) => (
                    <Button
                      key={preset}
                      type="button"
                      size="sm"
                      variant={description === preset ? "default" : "outline"}
                      onClick={() => setDescription(description === preset ? "" : preset)}
                    >
                      {preset}
                    </Button>
                  ))}
                </div>
                <Input
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="Add a custom note (optional)"
                  className="mt-2"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full"
                size="lg"
              >
                {loading ? "Redirecting to Stripe..." : "Pay Now"}
              </Button>

              <p className="text-xs text-muted-foreground text-center flex items-center justify-center gap-1">
                <Lock className="w-3 h-3" />
                Payments are securely processed by Stripe. We never see your card details.
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Pay;
