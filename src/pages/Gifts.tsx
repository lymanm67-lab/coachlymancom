import { useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Gift, ArrowRight, Lock, Unlock, Mail, Sparkles, Check, Heart, Shield, BookOpen, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp, staggerContainer, textReveal, lineGrow } from "@/lib/motion";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const SITE_URL = "https://coachlyman.com";

interface GiftItem {
  name: string;
  description: string;
  icon: React.ElementType;
  features: string[];
  link: string;
  pillar: "coaching" | "compliance" | "faith" | "all";
  badge?: string;
  highlight?: boolean;
}

const GIFTS: GiftItem[] = [
  {
    name: "Clarity Checklist",
    description: "A quick-start checklist to clarify your goals, identify blind spots, and build momentum — delivered instantly.",
    icon: Target,
    features: ["Instant PDF download", "Goal clarity framework", "Action step template", "Print-friendly format"],
    link: "/free-guide",
    pillar: "coaching",
    badge: "Fan Favorite",
    highlight: true,
  },
  {
    name: "Pathway Quiz",
    description: "Discover which growth pathway fits you best — Coaching, Compliance, or Faith-based Leadership — in under 2 minutes.",
    icon: Sparkles,
    features: ["Personalized recommendation", "Curated resource list", "Custom learning path", "Takes 2 minutes"],
    link: "/start-here",
    pillar: "all",
  },
  {
    name: "Compliance Scorecard",
    description: "Assess your DODD agency's compliance readiness with this interactive scorecard. Get your risk level instantly.",
    icon: Shield,
    features: ["Interactive assessment", "Instant risk score", "Category breakdown", "Actionable recommendations"],
    link: "/compliance-scorecard",
    pillar: "compliance",
    badge: "DODD Owners",
  },
  {
    name: "Free Strategy Call",
    description: "A no-pressure conversation with Dr. Montgomery to map out your next steps — whether you buy anything or not.",
    icon: Heart,
    features: ["30-minute session", "Personalized roadmap", "No obligation", "Expert guidance"],
    link: "/strategy-call",
    pillar: "all",
    badge: "Most Requested",
    highlight: true,
  },
];

const PILLAR_COLORS = {
  coaching: "bg-amber-500/10 text-amber-600 border-amber-500/30",
  compliance: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30",
  faith: "bg-rose-500/10 text-rose-600 border-rose-500/30",
  all: "bg-primary/10 text-primary border-primary/30",
};

const PILLAR_LABELS = {
  coaching: "Coaching",
  compliance: "Compliance",
  faith: "Faith",
  all: "All Pillars",
};

const Gifts = () => {
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !firstName.trim()) return;

    setLoading(true);
    try {
      // Save to email_subscribers for lead capture
      const { error } = await supabase.from("email_subscribers").insert({
        email: email.trim().toLowerCase(),
        source: "gift-vault",
      });

      if (error && !error.message.includes("duplicate")) {
        throw error;
      }

      // Also add to broadcast contacts
      await supabase.from("broadcast_contacts").upsert(
        {
          email: email.trim().toLowerCase(),
          name: firstName.trim(),
          source: "gift-vault",
          tags: ["gift-vault", "lead"],
          status: "active",
        },
        { onConflict: "email" }
      );

      setUnlocked(true);
      toast({
        title: "🎁 Your gifts are unlocked!",
        description: `Welcome, ${firstName}! Explore your welcome gifts below.`,
      });
    } catch (err) {
      toast({
        title: "Something went wrong",
        description: "Please try again in a moment.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Welcome Gift Box — Dr. Lyman Montgomery",
    description: "Unlock free resources, tools, and guides from Dr. Lyman Montgomery. Your welcome gifts are waiting.",
    url: `${SITE_URL}/gifts`,
  };

  return (
    <>
      <Helmet>
        <title>Welcome Gift Box | Free Resources — Dr. Lyman Montgomery</title>
        <meta name="description" content="Unlock your welcome gifts from Dr. Lyman Montgomery — free tools, checklists, and guides to start your leadership journey today." />
        <link rel="canonical" href={`${SITE_URL}/gifts`} />
        <meta property="og:title" content="Welcome Gift Box | Dr. Lyman Montgomery" />
        <meta property="og:description" content="Free tools, checklists, and guides to start your leadership journey." />
        <meta property="og:url" content={`${SITE_URL}/gifts`} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <Header />

      {/* Hero */}
      <section className="relative min-h-[55vh] flex items-center" style={{ background: "var(--gradient-dark)" }}>
        <div className="absolute inset-0 bg-[var(--gradient-radial-glow)] opacity-60" />
        <div className="container mx-auto px-4 py-20 relative z-10">
          <motion.div variants={staggerContainer(0.12)} initial="hidden" animate="visible" className="max-w-3xl mx-auto text-center">
            <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full mx-auto" />
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-accent/20 border border-accent/30 rounded-full px-4 py-1.5 mb-6">
              <Gift className="w-4 h-4 text-accent" />
              <span className="text-accent font-semibold font-body text-sm">Your Welcome Gifts Await</span>
            </motion.div>
            <motion.h1 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-4">
              Welcome Gift Box
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg text-white/80 font-body max-w-xl mx-auto mb-2">
              Dr. Montgomery wants to give you something — no strings attached. Just enter your name and email to unlock your personal gift box.
            </motion.p>
            <motion.p variants={fadeUp} className="text-sm text-white/50 font-body">
              100% free • No credit card • Instant access
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Email Gate / Gift Cards */}
      <section className="py-16 px-4">
        <div className="container mx-auto max-w-5xl">
          <AnimatePresence mode="wait">
            {!unlocked ? (
              /* ── Email Gate ── */
              <motion.div
                key="gate"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-md mx-auto"
              >
                <Card className="border-accent/30 shadow-lg overflow-hidden">
                  <div className="bg-gradient-to-r from-accent/10 to-secondary/10 p-6 text-center border-b border-border">
                    <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-4">
                      <Lock className="w-8 h-8 text-accent" />
                    </div>
                    <h2 className="font-heading text-2xl font-bold mb-1">Unlock Your Gifts</h2>
                    <p className="text-sm text-muted-foreground font-body">
                      {GIFTS.length} handpicked resources waiting for you
                    </p>
                  </div>
                  <CardContent className="p-6">
                    <form onSubmit={handleUnlock} className="space-y-4">
                      <div>
                        <label className="text-sm font-medium font-body mb-1.5 block">First Name</label>
                        <Input
                          placeholder="Your first name"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          required
                          className="border-border"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium font-body mb-1.5 block">Email</label>
                        <Input
                          type="email"
                          placeholder="you@example.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          className="border-border"
                        />
                      </div>
                      <Button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold h-12 gap-2"
                        size="lg"
                      >
                        {loading ? (
                          <div className="w-5 h-5 border-2 border-accent-foreground border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <Gift className="w-5 h-5" />
                            Open My Gift Box
                          </>
                        )}
                      </Button>
                      <p className="text-[11px] text-muted-foreground text-center font-body">
                        We respect your privacy. Unsubscribe anytime.
                      </p>
                    </form>

                    {/* Preview tease */}
                    <div className="mt-6 pt-6 border-t border-border">
                      <p className="text-xs text-muted-foreground font-body font-semibold mb-3 text-center">What's inside:</p>
                      <div className="space-y-2">
                        {GIFTS.map((gift) => (
                          <div key={gift.name} className="flex items-center gap-2 text-sm font-body text-muted-foreground">
                            <Gift className="w-3.5 h-3.5 text-accent/50" />
                            <span>{gift.name}</span>
                            {gift.badge && (
                              <Badge variant="outline" className="text-[9px] ml-auto opacity-60">{gift.badge}</Badge>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Social proof */}
                <div className="text-center mt-6">
                  <p className="text-xs text-muted-foreground font-body">
                    Joined by <span className="font-semibold text-foreground">600+</span> leaders who started here
                  </p>
                </div>
              </motion.div>
            ) : (
              /* ── Unlocked Gift Cards ── */
              <motion.div
                key="unlocked"
                variants={staggerContainer(0.1)}
                initial="hidden"
                animate="visible"
              >
                <motion.div variants={fadeUp} className="text-center mb-10">
                  <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 rounded-full px-4 py-1.5 mb-4">
                    <Unlock className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-600 font-semibold font-body text-sm">Gift Box Unlocked!</span>
                  </div>
                  <h2 className="font-heading text-3xl font-bold mb-2">
                    Welcome, {firstName}! 🎉
                  </h2>
                  <p className="text-muted-foreground font-body">
                    Your {GIFTS.length} welcome gifts are ready. Claim any (or all!) below.
                  </p>
                </motion.div>

                <div className="grid sm:grid-cols-2 gap-6">
                  {GIFTS.map((gift) => {
                    const Icon = gift.icon;
                    return (
                      <motion.div key={gift.name} variants={fadeUp}>
                        <Card className={`h-full flex flex-col transition-all hover:shadow-lg hover:-translate-y-1 ${gift.highlight ? "border-accent/40 ring-1 ring-accent/20" : "border-border/50"}`}>
                          {gift.highlight && (
                            <div className="bg-gradient-to-r from-accent to-secondary text-accent-foreground text-center text-xs font-semibold py-1.5 font-body">
                              🎁 Handpicked for You
                            </div>
                          )}
                          <CardContent className="p-6 flex flex-col flex-1">
                            <div className="flex items-start justify-between gap-2 mb-4">
                              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                                <Icon className="w-6 h-6 text-accent" />
                              </div>
                              <div className="flex gap-1.5">
                                <Badge variant="outline" className={`text-[10px] ${PILLAR_COLORS[gift.pillar]}`}>
                                  {PILLAR_LABELS[gift.pillar]}
                                </Badge>
                                {gift.badge && (
                                  <Badge className="bg-accent/10 text-accent border-accent/30 text-[10px]">
                                    {gift.badge}
                                  </Badge>
                                )}
                              </div>
                            </div>

                            <div className="flex items-baseline gap-2 mb-2">
                              <h3 className="font-heading text-xl font-bold">{gift.name}</h3>
                              <span className="text-xs font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full">FREE</span>
                            </div>
                            <p className="text-sm text-muted-foreground font-body mb-4 flex-grow">{gift.description}</p>

                            <div className="space-y-2 mb-6">
                              {gift.features.map((f) => (
                                <div key={f} className="flex items-start gap-2 text-xs font-body">
                                  <Check className="w-3.5 h-3.5 text-accent flex-shrink-0 mt-0.5" />
                                  <span>{f}</span>
                                </div>
                              ))}
                            </div>

                            <div className="mt-auto">
                              <Link to={gift.link}>
                                <Button variant="outline" className="w-full border-accent text-accent hover:bg-accent hover:text-accent-foreground font-semibold gap-2" size="lg">
                                  <Gift className="w-4 h-4" />
                                  Claim This Gift
                                  <ArrowRight className="w-4 h-4" />
                                </Button>
                              </Link>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Upsell nudge */}
                <motion.div variants={fadeUp} className="mt-12 text-center">
                  <Card className="border-border/50 bg-muted/30">
                    <CardContent className="p-8">
                      <h3 className="font-heading text-xl font-bold mb-2">Ready for the Next Step?</h3>
                      <p className="text-sm text-muted-foreground font-body mb-6 max-w-md mx-auto">
                        When you're ready to go deeper, explore our full catalog of digital products, membership, and premium services.
                      </p>
                      <Link to="/products">
                        <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2" size="lg">
                          <Sparkles className="w-4 h-4" />
                          Explore Products & Services
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default Gifts;
