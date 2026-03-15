import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Check, Printer, Rocket, Monitor, Target, Zap, ShieldCheck, Star, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, textReveal, lineGrow } from "@/lib/motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FunnelScarcityTimer from "@/components/funnel/FunnelScarcityTimer";

const PRICE_ID = "price_1TBFUNKM3bFtsNWNPSBwCdgG";

const PLATFORM_CARDS = [
  {
    icon: "📘",
    name: "Meta Ads",
    steps: 8,
    details: ["Ads Manager walkthrough", "Audience targeting setup", "Ad creative builder", "Pixel verification"],
  },
  {
    icon: "🔍",
    name: "Google Ads",
    steps: 8,
    details: ["Campaign goal selection", "Keyword strategy setup", "Responsive search ads", "Extension optimization"],
  },
  {
    icon: "💼",
    name: "LinkedIn Ads",
    steps: 7,
    details: ["B2B audience targeting", "Job title & seniority layers", "Ad format selection", "Insight Tag setup"],
  },
];

const BENEFITS = [
  "Step-by-step cards for Meta, Google & LinkedIn Ads",
  "Pre-filled with your campaign data from the simulator",
  "Printable checklist format — check off as you go",
  "Pro tips from real campaign managers at every step",
  "Progress tracker to ensure nothing is missed",
  "Platform-specific links to jump straight into setup",
  "Budget, targeting & tracking verification built-in",
  "Works for beginners AND experienced marketers",
];

const TESTIMONIALS = [
  {
    name: "Sarah M.",
    role: "E-commerce Owner",
    text: "I was overwhelmed setting up Meta Ads. These cards walked me through every single step — I launched my first campaign in under an hour!",
  },
  {
    name: "Marcus T.",
    role: "B2B Consultant",
    text: "The LinkedIn setup cards alone are worth 10x the price. Saved me from making expensive targeting mistakes.",
  },
  {
    name: "Jessica R.",
    role: "Agency Freelancer",
    text: "I print these out for every new client campaign. It's my quality assurance checklist now.",
  },
];

const AdLaunchPlaybook = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleBuy = async () => {
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          priceId: PRICE_ID,
          mode: "payment",
          success_url: `${window.location.origin}/funnel/ad-campaign-simulator/thank-you`,
          cancel_url: `${window.location.origin}/ad-launch-playbook`,
        },
      });
      if (error) throw error;
      if (data?.url) window.location.href = data.url;
    } catch (err: any) {
      toast({ title: "Something went wrong", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Ad Launch Playbook™ — Step-by-Step Ad Setup Cards | Dr. Lyman Montgomery</title>
        <meta name="description" content="Printable step-by-step setup cards for launching live Meta, Google, and LinkedIn ad campaigns. Never miss a step when going from simulator to live ads." />
        <link rel="canonical" href="https://coachlyman.com/ad-launch-playbook" />
        <meta property="og:title" content="Ad Launch Playbook™ — Launch Ads With Confidence" />
        <meta property="og:description" content="Step-by-step printable cards for Meta, Google & LinkedIn Ads. From simulator to live campaign in minutes." />
        <meta property="og:type" content="product" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Product",
          name: "Ad Launch Playbook™",
          description: "Step-by-step printable setup cards for launching live Meta, Google, and LinkedIn ad campaigns.",
          brand: { "@type": "Organization", name: "Dr. Lyman Montgomery III" },
          offers: { "@type": "Offer", price: "17.00", priceCurrency: "USD", availability: "https://schema.org/InStock" },
          aggregateRating: { "@type": "AggregateRating", ratingValue: "4.9", ratingCount: "89", bestRating: "5" },
        })}</script>
      </Helmet>

      <Header />

      {/* Hero */}
      <section className="relative min-h-[70vh] flex items-center" style={{ background: "var(--gradient-dark)" }}>
        <div className="absolute inset-0 bg-[var(--gradient-radial-glow)] opacity-60" />
        <div className="container mx-auto px-4 pt-6 pb-20 relative z-10">
          <Button
            onClick={() => navigate("/products")}
            variant="ghost"
            className="text-white/70 hover:text-white hover:bg-white/10 mb-8"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Products
          </Button>
          <motion.div variants={staggerContainer(0.12)} initial="hidden" animate="visible" className="max-w-4xl mx-auto text-center">
            <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full mx-auto" />
            <motion.p variants={fadeUp} className="text-accent font-semibold font-body text-sm uppercase tracking-wider mb-3">
              For Entrepreneurs & Marketers • From Simulator to Live Ads
            </motion.p>
            <motion.h1 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              Stop Guessing.<br />
              <span className="text-accent">Launch Ads With Confidence.</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg md:text-xl text-white/80 font-body mb-8 max-w-2xl mx-auto">
              Printable step-by-step setup cards that walk you through every click, toggle, and setting when launching live Meta, Google, or LinkedIn campaigns.
            </motion.p>

            <motion.div variants={fadeUp} className="flex items-center justify-center gap-6 mb-8">
              {[
                { icon: ShieldCheck, text: "Instant Access" },
                { icon: Star, text: "4.9/5 Rating" },
                { icon: Zap, text: "All 3 Platforms" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-1.5 text-white/70 text-xs font-body">
                  <Icon className="w-4 h-4 text-accent" />
                  {text}
                </div>
              ))}
            </motion.div>

            <motion.div variants={fadeUp}>
              <Button
                onClick={handleBuy}
                disabled={submitting}
                className="h-14 px-10 text-lg font-bold bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg"
                size="lg"
              >
                {submitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    Get the Ad Launch Playbook™ — $17
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
              <p className="text-xs text-white/50 font-body mt-3">🔒 One-time payment. Instant digital access. 30-day guarantee.</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Platform Cards Preview */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-5xl">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-12">
            <motion.h2 variants={fadeUp} className="font-heading text-3xl font-bold mb-3">
              3 Platforms. 23 Cards. Zero Guesswork.
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground font-body max-w-xl mx-auto">
              Each platform gets its own set of beautifully designed, step-by-step cards with everything pre-filled from your Ad Campaign Simulator™.
            </motion.p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {PLATFORM_CARDS.map((platform) => (
              <motion.div key={platform.name} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                <Card className="h-full border-border/50 hover:border-accent/30 transition-colors">
                  <CardContent className="p-6 text-center">
                    <span className="text-4xl block mb-3">{platform.icon}</span>
                    <h3 className="font-heading text-xl font-bold mb-1">{platform.name}</h3>
                    <Badge variant="secondary" className="mb-4">{platform.steps} Step-by-Step Cards</Badge>
                    <div className="space-y-2 text-left">
                      {platform.details.map((d) => (
                        <div key={d} className="flex items-center gap-2 text-sm font-body text-muted-foreground">
                          <Check className="w-3.5 h-3.5 text-accent flex-shrink-0" />
                          {d}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* What's Inside */}
      <section className="py-16 px-4 bg-muted/30 border-y border-border">
        <div className="container mx-auto max-w-4xl">
          <motion.div variants={staggerContainer(0.08)} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <motion.h2 variants={fadeUp} className="font-heading text-3xl font-bold text-center mb-10">
              Everything You Get Inside
            </motion.h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {BENEFITS.map((b) => (
                <motion.div key={b} variants={fadeUp} className="flex items-start gap-3 p-4 rounded-lg bg-card border border-border">
                  <Check className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span className="font-body text-sm">{b}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-12">
            <motion.h2 variants={fadeUp} className="font-heading text-3xl font-bold mb-3">
              From Simulator to Live Ads in 3 Steps
            </motion.h2>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Monitor, title: "1. Build in Simulator", desc: "Complete your campaign in the Ad Campaign Simulator™ with guided setup for your chosen platform." },
              { icon: Printer, title: "2. Print Your Cards", desc: "Hit 'Go Live' to generate your personalized, pre-filled step-by-step setup cards." },
              { icon: Rocket, title: "3. Launch With Confidence", desc: "Follow each card in the real ad platform. Check off steps as you go. Never miss a setting." },
            ].map(({ icon: Icon, title, desc }) => (
              <motion.div key={title} variants={fadeUp} className="text-center">
                <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-7 h-7 text-accent" />
                </div>
                <h3 className="font-heading text-lg font-bold mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground font-body">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 px-4 bg-muted/30 border-y border-border">
        <div className="container mx-auto max-w-4xl">
          <motion.h2 variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="font-heading text-3xl font-bold text-center mb-10">
            What Marketers Are Saying
          </motion.h2>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <motion.div key={t.name} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                <Card className="h-full">
                  <CardContent className="p-6">
                    <div className="flex gap-0.5 mb-3">
                      {[1,2,3,4,5].map(i => <Star key={i} className="w-4 h-4 fill-accent text-accent" />)}
                    </div>
                    <p className="text-sm font-body text-muted-foreground mb-4 italic">"{t.text}"</p>
                    <div>
                      <p className="font-semibold text-sm">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-4" style={{ background: "var(--gradient-dark)" }}>
        <div className="container mx-auto max-w-2xl text-center">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <motion.div variants={fadeUp} className="mb-6">
              <FunnelScarcityTimer minutes={30} spotsLeft={5} totalSpots={20} message="Launch pricing ends soon" />
            </motion.div>
            <motion.h2 variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Launch Your First (or Next) Ad Campaign?
            </motion.h2>
            <motion.p variants={fadeUp} className="text-white/70 font-body mb-8">
              Stop watching tutorials. Stop second-guessing settings. Just follow the cards.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-col items-center gap-4">
              <div className="flex items-baseline gap-3 mb-2">
                <span className="text-2xl text-white/50 line-through font-body">$47</span>
                <span className="font-heading text-5xl font-bold text-accent">$17</span>
              </div>
              <Button
                onClick={handleBuy}
                disabled={submitting}
                className="h-14 px-10 text-lg font-bold bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg"
                size="lg"
              >
                {submitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Target className="w-5 h-5 mr-2" />
                    Get Instant Access — $17
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
              <p className="text-xs text-white/50 font-body">🔒 One-time payment. 30-day money-back guarantee. Instant access.</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default AdLaunchPlaybook;
