import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { CheckCircle, DollarSign, Users, TrendingUp, Percent } from "lucide-react";
import Header from "@/components/Header";

const BENEFITS = [
  { icon: Percent, title: "Up to 30% Commission", desc: "Earn on every sale — books, courses, consulting, and memberships" },
  { icon: DollarSign, title: "Stripe Connect Payouts", desc: "Automatic payouts direct to your bank account" },
  { icon: TrendingUp, title: "Real-Time Dashboard", desc: "Track clicks, conversions, and earnings in real time" },
  { icon: Users, title: "Marketing Assets", desc: "Branded banners, swipe copy, and custom landing pages" },
];

const RATES = [
  { product: "Books & Low-Ticket", rate: "30%", example: "$9.97 book → $2.99 per sale" },
  { product: "Courses & Digital", rate: "25%", example: "$197 course → $49.25 per sale" },
  { product: "High-Ticket Consulting", rate: "10%", example: "$3,000 package → $300 per sale" },
  { product: "Recurring Memberships", rate: "20%", example: "$47/mo → $9.40/mo recurring" },
];

export default function AffiliateSignup() {
  const [form, setForm] = useState({ name: "", email: "", company_name: "", website_url: "", bio: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [affiliateCode, setAffiliateCode] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email || !form.name) { toast.error("Name and email required"); return; }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("affiliate", {
        body: { action: "register", ...form },
      });
      if (error || data?.error) throw new Error(data?.error || error?.message);
      setAffiliateCode(data.affiliate.affiliate_code);
      setSuccess(true);
      toast.success("Welcome to the affiliate program!");
    } catch (err: any) {
      toast.error(err.message || "Registration failed");
    }
    setLoading(false);
  };

  return (
    <>
      <Helmet>
        <title>Affiliate Program | Coach Lyman</title>
        <meta name="description" content="Join the Coach Lyman Affiliate Program. Earn up to 30% commission promoting compliance training, coaching, and leadership products." />
      </Helmet>
      <Header />
      <div className="min-h-screen bg-background">
        {/* Hero */}
        <section className="py-16 px-4 text-center bg-gradient-to-b from-primary/10 to-background">
          <div className="max-w-3xl mx-auto">
            <Badge className="mb-4">Affiliate Program</Badge>
            <h1 className="text-4xl md:text-5xl font-bold font-display mb-4">
              Earn Up to <span className="text-primary">30% Commission</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              Partner with Coach Lyman and earn recurring income by referring DODD agency owners, coaches, and church leaders to our training and compliance products.
            </p>
          </div>
        </section>

        {/* Benefits */}
        <section className="py-12 px-4">
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {BENEFITS.map(b => (
              <Card key={b.title}>
                <CardContent className="pt-6 text-center">
                  <b.icon className="h-10 w-10 mx-auto text-primary mb-3" />
                  <h3 className="font-bold mb-1">{b.title}</h3>
                  <p className="text-sm text-muted-foreground">{b.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Commission Rates */}
        <section className="py-12 px-4 bg-muted/30">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-8">Commission Structure</h2>
            <div className="space-y-3">
              {RATES.map(r => (
                <div key={r.product} className="flex items-center justify-between p-4 bg-card rounded-lg border border-border">
                  <div>
                    <p className="font-semibold">{r.product}</p>
                    <p className="text-xs text-muted-foreground">{r.example}</p>
                  </div>
                  <Badge variant="default" className="text-lg px-4 py-1">{r.rate}</Badge>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Signup Form */}
        <section className="py-16 px-4">
          <div className="max-w-lg mx-auto">
            {success ? (
              <Card>
                <CardContent className="pt-8 pb-8 text-center space-y-4">
                  <CheckCircle className="h-16 w-16 mx-auto text-green-500" />
                  <h2 className="text-2xl font-bold">You're In!</h2>
                  <p className="text-muted-foreground">Your affiliate code is:</p>
                  <div className="bg-muted rounded-lg p-4">
                    <code className="text-2xl font-mono font-bold text-primary">{affiliateCode}</code>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Share links with <code>?ref={affiliateCode}</code> to start earning commissions.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Create an account and log in to access your full affiliate dashboard with tracking, earnings, and payout management.
                  </p>
                  <Button onClick={() => window.location.href = "/login"}>
                    Log In to Dashboard
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Join the Program</CardTitle>
                  <CardDescription>Sign up in 30 seconds — no approval needed</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Full Name *</Label>
                        <Input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Your name" />
                      </div>
                      <div>
                        <Label>Email *</Label>
                        <Input required type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="you@email.com" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Company / Agency</Label>
                        <Input value={form.company_name} onChange={e => setForm(f => ({ ...f, company_name: e.target.value }))} placeholder="Optional" />
                      </div>
                      <div>
                        <Label>Website</Label>
                        <Input value={form.website_url} onChange={e => setForm(f => ({ ...f, website_url: e.target.value }))} placeholder="https://" />
                      </div>
                    </div>
                    <div>
                      <Label>How will you promote? (optional)</Label>
                      <Textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} placeholder="Blog, social media, email list, etc." rows={3} />
                    </div>
                    <Button type="submit" className="w-full" size="lg" disabled={loading}>
                      {loading ? "Signing Up..." : "Join Affiliate Program"}
                    </Button>
                    <p className="text-xs text-center text-muted-foreground">
                      By signing up you agree to our affiliate terms. Commissions are paid monthly via Stripe Connect.
                    </p>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
