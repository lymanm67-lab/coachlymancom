import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { useSubscription, TIERS } from "@/hooks/useSubscription";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, X, Sparkles, Crown, Zap, ArrowRight, Shield } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

const FREE_FEATURES = [
  { text: "Community access (pathway-matched)", included: true },
  { text: "Free courses & modules", included: true },
  { text: "Free events & workshops", included: true },
  { text: "Weekly planning tools", included: true },
  { text: "Member profile & networking", included: true },
  { text: "Premium courses & deep-dives", included: false },
  { text: "Premium events & masterminds", included: false },
  { text: "1-on-1 coaching priority", included: false },
  { text: "Exclusive resource library", included: false },
  { text: "Certificate of completion", included: false },
];

const PREMIUM_FEATURES = [
  { text: "Everything in Free", included: true },
  { text: "All premium courses unlocked", included: true },
  { text: "Premium events & masterminds", included: true },
  { text: "1-on-1 coaching priority booking", included: true },
  { text: "Exclusive resource library", included: true },
  { text: "Certificate of completion", included: true },
  { text: "Priority community support", included: true },
  { text: "Early access to new content", included: true },
];

const Membership = () => {
  const { loading, subscribed, isPremium, subscribe, manageSubscription } = useSubscription();
  const [checkingOut, setCheckingOut] = useState(false);
  const [billingInterval, setBillingInterval] = useState<"monthly" | "annual">("monthly");

  const handleSubscribe = async () => {
    setCheckingOut(true);
    try {
      const priceId = billingInterval === "annual" ? TIERS.premiumAnnual.price_id : TIERS.premium.price_id;
      await subscribe(priceId);
    } catch {
      toast.error("Could not start checkout. Please try again.");
    } finally {
      setCheckingOut(false);
    }
  };

  const handleManage = async () => {
    try {
      await manageSubscription();
    } catch {
      toast.error("Could not open subscription manager.");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Membership Plans | Coach Lyman Leadership Network</title>
        <meta name="description" content="Choose your membership tier — Free access to community and foundational courses, or Premium for the full Coach Lyman leadership experience." />
        <link rel="canonical" href="https://www.coachlyman.com/membership" />
        <meta property="og:title" content="Membership Plans | Coach Lyman Leadership Network" />
        <meta property="og:description" content="Free or Premium — choose the membership tier that fits your leadership journey with Coach Lyman." />
        <meta property="og:url" content="https://www.coachlyman.com/membership" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Membership Plans | Coach Lyman" />
        <meta name="twitter:description" content="Join the leadership network. Start free or go Premium for the full experience." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          "name": "Membership Plans",
          "url": "https://www.coachlyman.com/membership",
          "mainEntity": {
            "@type": "Product",
            "name": "Coach Lyman Premium Membership",
            "description": "Full access to premium courses, events, masterminds, and 1-on-1 coaching priority.",
            "offers": [
              {
                "@type": "Offer",
                "name": "Free Tier",
                "price": "0",
                "priceCurrency": "USD"
              },
              {
                "@type": "Offer",
                "name": "Premium Monthly",
                "price": "29",
                "priceCurrency": "USD",
                "billingIncrement": 1,
                "unitCode": "MON"
              }
            ]
          }
        })}</script>
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "Membership" }]} />

      <main className="pt-20 pb-16">
        {/* Hero */}
        <section className="bg-gradient-to-br from-accent/10 via-primary/5 to-accent/10 border-b border-border/30">
          <div className="container mx-auto px-4 py-12 md:py-20 text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <Badge variant="outline" className="text-accent border-accent/30 mb-4">
                <Sparkles className="w-3 h-3 mr-1" /> Leadership Network
              </Badge>
              <h1 className="text-3xl md:text-5xl font-heading font-bold text-foreground mb-4">
                Invest in Your <span className="text-accent">Leadership Growth</span>
              </h1>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Join a community of mission-driven leaders. Start free and upgrade when you're ready for the full Coach Lyman experience.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Pricing Cards */}
        <section className="container mx-auto px-4 py-12 md:py-16">
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Tier */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card className={`h-full border-border/50 relative ${!isPremium && subscribed ? "" : ""}`}>
                {!isPremium && subscribed && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-muted text-muted-foreground">Your Plan</Badge>
                  </div>
                )}
                <CardHeader className="text-center pb-2">
                  <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-3">
                    <Zap className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <CardTitle className="text-2xl font-heading">Free</CardTitle>
                  <div className="mt-2">
                    <span className="text-4xl font-heading font-bold text-foreground">$0</span>
                    <span className="text-muted-foreground">/month</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">Get started with foundational access</p>
                </CardHeader>
                <CardContent className="pt-4">
                  <ul className="space-y-3">
                    {FREE_FEATURES.map((f, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm">
                        {f.included ? (
                          <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                        ) : (
                          <X className="w-4 h-4 text-muted-foreground/40 shrink-0 mt-0.5" />
                        )}
                        <span className={f.included ? "text-foreground" : "text-muted-foreground/50"}>{f.text}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8">
                    <Link to="/network">
                      <Button variant="outline" className="w-full" size="lg">
                        {subscribed ? "Go to Dashboard" : "Join Free"}
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Premium Tier */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card className={`h-full relative border-2 ${isPremium ? "border-accent shadow-[0_0_30px_-10px_hsl(var(--accent)/0.3)]" : "border-accent/50"}`}>
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-accent text-accent-foreground">
                    {isPremium ? "Your Plan" : "Most Popular"}
                  </Badge>
                </div>
                <CardHeader className="text-center pb-2">
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mx-auto mb-3">
                    <Crown className="w-6 h-6 text-accent" />
                  </div>
                  <CardTitle className="text-2xl font-heading">Premium</CardTitle>

                  {/* Billing toggle */}
                  {!isPremium && (
                    <div className="flex items-center justify-center gap-1 mt-3 p-1 bg-muted rounded-full max-w-[280px] mx-auto">
                      <button
                        onClick={() => setBillingInterval("monthly")}
                        className={`flex-1 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                          billingInterval === "monthly"
                            ? "bg-background text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        Monthly
                      </button>
                      <button
                        onClick={() => setBillingInterval("annual")}
                        className={`flex-1 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 relative ${
                          billingInterval === "annual"
                            ? "bg-background text-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        Annual
                        <span className="absolute -top-2.5 -right-2 text-[10px] font-bold bg-accent text-accent-foreground px-1.5 py-0.5 rounded-full leading-none">
                          -28%
                        </span>
                      </button>
                    </div>
                  )}

                  <div className="mt-3">
                    {billingInterval === "monthly" || isPremium ? (
                      <>
                        <span className="text-4xl font-heading font-bold text-foreground">$29</span>
                        <span className="text-muted-foreground">/month</span>
                      </>
                    ) : (
                      <div>
                        <span className="text-4xl font-heading font-bold text-foreground">$249</span>
                        <span className="text-muted-foreground">/year</span>
                        <p className="text-sm text-accent font-medium mt-1">
                          $20.75/mo — Save $99/year
                        </p>
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">Full access to the leadership ecosystem</p>
                </CardHeader>
                <CardContent className="pt-4">
                  <ul className="space-y-3">
                    {PREMIUM_FEATURES.map((f, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm">
                        <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                        <span className="text-foreground">{f.text}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-8">
                    {loading ? (
                      <Button disabled className="w-full" size="lg">Loading...</Button>
                    ) : isPremium ? (
                      <Button onClick={handleManage} variant="outline" className="w-full border-accent text-accent hover:bg-accent hover:text-accent-foreground" size="lg">
                        Manage Subscription
                      </Button>
                    ) : (
                      <Button onClick={handleSubscribe} disabled={checkingOut} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" size="lg">
                        {checkingOut ? "Redirecting..." : billingInterval === "annual" ? "Upgrade — $249/year" : "Upgrade to Premium"}
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </section>

        {/* Clarity Suite™ Preview */}
        <section className="container mx-auto px-4 py-12 md:py-16 max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <div className="text-center mb-8">
              <Badge variant="outline" className="text-accent border-accent/30 mb-3">
                <Sparkles className="w-3 h-3 mr-1" /> Premium Exclusive
              </Badge>
              <h2 className="text-2xl md:text-3xl font-heading font-bold text-foreground mb-3">
                Meet Your AI Coaching Team
              </h2>
              <p className="text-muted-foreground text-sm max-w-xl mx-auto">
                Five specialized AI workers — built on Dr. Lyman's proprietary frameworks — working for you 24/7 inside the Clarity Suite™.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
              {[
                { name: "Clarity", role: "Pathfinder", color: "text-amber-500", bg: "bg-amber-500/10" },
                { name: "Maven", role: "Strategist", color: "text-blue-500", bg: "bg-blue-500/10" },
                { name: "Mirror", role: "Identity Coach", color: "text-purple-500", bg: "bg-purple-500/10" },
                { name: "Forge", role: "Discipline", color: "text-orange-500", bg: "bg-orange-500/10" },
                { name: "Story", role: "Producer", color: "text-teal-500", bg: "bg-teal-500/10" },
              ].map((w) => (
                <Card key={w.name} className="border-border/50 text-center">
                  <CardContent className="p-4">
                    <div className={`w-10 h-10 rounded-lg ${w.bg} flex items-center justify-center mx-auto mb-2`}>
                      <span className={`text-lg font-bold ${w.color}`}>{w.name[0]}</span>
                    </div>
                    <p className="font-heading text-sm font-bold text-foreground">{w.name}</p>
                    <p className="text-[11px] text-muted-foreground">{w.role}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center">
              <Link to="/clarity-suite">
                <Button variant="outline" className="border-accent/40 text-accent hover:bg-accent hover:text-accent-foreground">
                  Meet the Full Team
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </section>

        {/* Trust / FAQ */}
        <section className="container mx-auto px-4 py-12 max-w-2xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-heading font-bold text-foreground mb-2">Questions?</h2>
          </div>
          <div className="space-y-4">
            {[
              { q: "Can I cancel anytime?", a: "Yes — cancel with one click from your subscription manager. No contracts, no hidden fees." },
              { q: "What payment methods are accepted?", a: "We accept all major credit and debit cards through Stripe's secure payment platform." },
              { q: "Do I need Premium to join communities?", a: "No! Community access and free courses are always available. Premium unlocks advanced content and priority features." },
              { q: "Is my payment secure?", a: "Absolutely. All payments are processed by Stripe with bank-level encryption. We never see your card details." },
            ].map((item, i) => (
              <Card key={i} className="border-border/50">
                <CardContent className="py-4">
                  <p className="font-semibold text-sm text-foreground">{item.q}</p>
                  <p className="text-sm text-muted-foreground mt-1">{item.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="flex items-center justify-center gap-2 mt-8 text-sm text-muted-foreground">
            <Shield className="w-4 h-4" />
            <span>Secured by Stripe • Cancel anytime • No hidden fees</span>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Membership;
