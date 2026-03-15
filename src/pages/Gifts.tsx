import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Gift, ArrowRight, Lock, Unlock, Sparkles, Check, Heart, Shield, Target, BookOpen, Calculator, Megaphone, Landmark, FileText, MessageSquare, ClipboardList } from "lucide-react";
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
  id: string;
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
    id: "clarity-checklist",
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
    id: "client-onboarding-kit",
    name: "Client Onboarding Swipe Kit",
    description: "Done-for-you email templates, intake forms, and welcome scripts to onboard your first (or next) coaching client like a pro.",
    icon: MessageSquare,
    features: ["5 email templates", "Client intake form", "Welcome script", "Copy-paste ready"],
    link: "/free-guide",
    pillar: "coaching",
    badge: "Swipe File",
    highlight: true,
  },
  {
    id: "compliance-scorecard",
    name: "Compliance Scorecard",
    description: "Assess your DODD agency's compliance readiness with this interactive scorecard. Get your risk level instantly.",
    icon: Shield,
    features: ["Interactive assessment", "Instant risk score", "Category breakdown", "Actionable recommendations"],
    link: "/compliance-scorecard",
    pillar: "compliance",
    badge: "DODD Owners",
  },
  {
    id: "i-will-ebook",
    name: "From I CAN'T to I WILL™ Ebook",
    description: "A 6-chapter ebook — break free from Inaction, Cost, Authority, Need, and Trust with real stories and reflection questions.",
    icon: BookOpen,
    features: ["6 in-depth chapters", "Real-life stories", "Reflection questions", "Instant access"],
    link: "/ebook/i-cant-to-i-will",
    pillar: "coaching",
    badge: "New",
    highlight: true,
  },
  {
    id: "sacred-greeks-field-guide",
    name: "Sacred Greeks™ Field Guide",
    description: "A 5-chapter ebook for pastors, parents, and campus leaders navigating faith and Greek-letter life with the P.R.O.O.F.™ framework.",
    icon: BookOpen,
    features: ["5 chapters", "P.R.O.O.F.™ framework", "Conversation scripts", "Real stories"],
    link: "/ebook/sacred-greeks-field-guide",
    pillar: "faith",
    badge: "New",
  },
  {
    id: "coachs-first-90-days",
    name: "The Coach's First 90 Days™",
    description: "A week-by-week action guide for new coaches — go from certified to practicing with your first paying clients.",
    icon: BookOpen,
    features: ["5 chapters", "Week-by-week plan", "Real coach stories", "Instant access"],
    link: "/ebook/coachs-first-90-days",
    pillar: "coaching",
    badge: "New",
  },
  {
    id: "mask-at-work",
    name: "The Mask You Wear at Work™",
    description: "Explore the five workplace masks, where they came from, and how to lead authentically. Based on Shattered Masks.",
    icon: BookOpen,
    features: ["5 chapters", "5 mask types", "F.I.S.T. Approach", "Real stories"],
    link: "/ebook/mask-you-wear-at-work",
    pillar: "coaching",
    badge: "New",
  },
  {
    id: "proof-pastoral-guide",
    name: "P.R.O.O.F.™ Pastoral Guide",
    description: "Address the 5 most common objections to Greek life — Pledging, Rituals, Oaths, Obscurity, and Founders — with Scripture, context, and Dr. Lyman's personal story.",
    icon: BookOpen,
    features: ["5 objections addressed", "Dr. Lyman's personal story", "Scripture-based responses", "Workshop activities", "Conversation scripts"],
    link: "/ebook/proof-pastoral-guide",
    pillar: "faith",
    badge: "New",
    highlight: true,
  },
  {
    id: "roi-calculator",
    name: "ROI Calculator",
    description: "See exactly how much revenue, time, and profit you're leaving on the table — and what coaching or compliance investment would return.",
    icon: Calculator,
    features: ["Coaching & Compliance modes", "Personalized projections", "Revenue & time savings", "Instant results"],
    link: "/roi-calculator",
    pillar: "all",
    badge: "Interactive",
    highlight: true,
  },
  {
    id: "ad-launch-toolkit",
    name: "Ad Launch Toolkit",
    description: "Everything you need to launch your first paid ad campaign — templates, checklists, compliance tips, and budget planning guides.",
    icon: Megaphone,
    features: ["Ad copy templates", "Budget planner", "Compliance checklist", "Platform quick-start guides"],
    link: "/ad-launch-toolkit",
    pillar: "coaching",
    badge: "New",
  },
  {
    id: "credit-to-capital-toolkit",
    name: "Credit to Capital Toolkit",
    description: "A step-by-step starter kit to build business credit, improve your bankability score, and position your agency for funding.",
    icon: Landmark,
    features: ["Credit-building roadmap", "Vendor starter list", "Bankability scorecard", "Funding readiness checklist"],
    link: "/financial-command-center",
    pillar: "coaching",
    badge: "Capital",
    highlight: true,
  },
  {
    id: "pricing-cheat-sheet",
    name: "Coaching Pricing Cheat Sheet",
    description: "A one-page reference guide with proven pricing models, package structures, and scripts to confidently quote your rates.",
    icon: ClipboardList,
    features: ["3 pricing models", "Package templates", "Rate negotiation scripts", "Print-friendly PDF"],
    link: "/free-guide",
    pillar: "coaching",
    badge: "Cheat Sheet",
    highlight: true,
  },
  {
    id: "social-caption-vault",
    name: "30-Day Social Caption Vault",
    description: "30 days of ready-to-post social media captions for coaches — just customize and publish. Covers launches, testimonials, and authority posts.",
    icon: FileText,
    features: ["30 captions", "Platform-optimized", "Hashtag sets included", "Canva graphic prompts"],
    link: "/free-guide",
    pillar: "coaching",
    badge: "Swipe File",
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

// Helper to fire tracking events
const fireTrackingEvent = (eventName: string, params: Record<string, string | number> = {}) => {
  // Meta Pixel
  if (typeof window !== "undefined" && (window as any).fbq) {
    (window as any).fbq("trackCustom", eventName, params);
  }
  // GA4 / GTM
  if (typeof window !== "undefined" && (window as any).gtag) {
    (window as any).gtag("event", eventName, params);
  }
  // GTM dataLayer
  if (typeof window !== "undefined" && (window as any).dataLayer) {
    (window as any).dataLayer.push({ event: eventName, ...params });
  }
};

type PillarFilter = "coaching" | "compliance" | "faith" | "all";

interface PillarOption {
  value: PillarFilter;
  label: string;
  emoji: string;
  description: string;
}

const PILLAR_OPTIONS: PillarOption[] = [
  { value: "coaching", label: "I'm a Coach or Leader", emoji: "🎯", description: "Grow your coaching practice and lead with clarity" },
  { value: "compliance", label: "I Run a DODD Agency", emoji: "🛡️", description: "Stay audit-ready and scale with confidence" },
  { value: "faith", label: "I Navigate Faith & Greek Life", emoji: "✝️", description: "Bridge faith and fraternity with Scripture" },
  { value: "all", label: "Show Me Everything", emoji: "🎁", description: "Browse the full gift collection" },
];

const Gifts = () => {
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [selectedPillar, setSelectedPillar] = useState<PillarFilter | null>(null);
  const [loading, setLoading] = useState(false);
  const [claimedGifts, setClaimedGifts] = useState<Set<string>>(new Set());
  const { toast } = useToast();
  const navigate = useNavigate();

  const filteredGifts = selectedPillar === "all" || !selectedPillar
    ? GIFTS
    : GIFTS.filter((g) => g.pillar === selectedPillar || g.pillar === "all");

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !firstName.trim()) return;

    setLoading(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = firstName.trim();

      // Save to email_subscribers for lead capture
      const { error } = await supabase.from("email_subscribers").insert({
        email: cleanEmail,
        source: "gift-vault",
      });

      if (error && !error.message.includes("duplicate")) {
        throw error;
      }

      // Add to broadcast contacts with gift-vault tag
      const pillarTag = selectedPillar && selectedPillar !== "all" ? `interest-${selectedPillar}` : null;
      const tags = ["gift-vault", "lead", "nurture-eligible"];
      if (pillarTag) tags.push(pillarTag);

      const { data: contactData } = await supabase.from("broadcast_contacts").upsert(
        {
          email: cleanEmail,
          name: cleanName,
          source: "gift-vault",
          tags,
          status: "active",
        },
        { onConflict: "email" }
      ).select("id").single();

      // Auto-enroll in gift-vault nurture sequence (if one exists)
      if (contactData?.id) {
        const { data: sequence } = await supabase
          .from("broadcast_sequences")
          .select("id")
          .eq("trigger_type", "gift-vault")
          .eq("is_active", true)
          .maybeSingle();

        if (sequence?.id) {
          await supabase.from("broadcast_enrollments").insert({
            contact_id: contactData.id,
            sequence_id: sequence.id,
            status: "active",
            current_step: 0,
          });
        }
      }

      // Store in localStorage for persistence & Products page exit-intent
      localStorage.setItem("cl_gift_vault_unlocked", "true");
      localStorage.setItem("cl_gift_vault_email", cleanEmail);
      localStorage.setItem("cl_gift_vault_name", cleanName);

      // 🔥 Fire Meta Pixel + GA4 conversion events
      fireTrackingEvent("GiftVaultUnlocked", {
        content_name: "Welcome Gift Box",
        content_category: "lead_capture",
        value: 0,
        currency: "USD",
      });

      // Meta standard Lead event for retargeting audiences
      if ((window as any).fbq) {
        (window as any).fbq("track", "Lead", {
          content_name: "Gift Vault",
          content_category: "gift-vault",
        });
      }

      // GA4 generate_lead event
      if ((window as any).gtag) {
        (window as any).gtag("event", "generate_lead", {
          event_category: "gift-vault",
          event_label: "vault_unlock",
          value: 0,
        });
      }

      setUnlocked(true);
      toast({
        title: "🎁 Your gifts are unlocked!",
        description: `Welcome, ${cleanName}! Explore your welcome gifts below.`,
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

  const handleClaimGift = async (gift: GiftItem) => {
    const storedEmail = localStorage.getItem("cl_gift_vault_email") || email.trim().toLowerCase();

    // Track gift claim in database
    await supabase.from("gift_claims").insert({
      email: storedEmail,
      gift_name: gift.name,
      gift_link: gift.link,
      pillar: gift.pillar,
      source: "gift-vault",
    });

    // Fire tracking events for this specific gift claim
    fireTrackingEvent("GiftClaimed", {
      content_name: gift.name,
      content_category: gift.pillar,
      gift_id: gift.id,
    });

    // Mark as claimed locally
    setClaimedGifts((prev) => new Set(prev).add(gift.id));

    toast({
      title: `🎁 ${gift.name} claimed!`,
      description: "Redirecting you now...",
    });

    // Navigate after a brief delay
    setTimeout(() => navigate(gift.link), 600);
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

                    <div className="mt-6 pt-6 border-t border-border">
                      <p className="text-xs text-muted-foreground font-body font-semibold mb-3 text-center">What's inside:</p>
                      <div className="space-y-2">
                        {GIFTS.filter((g) => ["client-onboarding-kit", "pricing-cheat-sheet", "social-caption-vault"].includes(g.id)).map((gift) => (
                          <div key={gift.name} className="flex items-center gap-2 text-sm font-body text-muted-foreground">
                            <Gift className="w-3.5 h-3.5 text-accent/50" />
                            <span>{gift.name}</span>
                            {gift.badge && (
                              <Badge variant="outline" className="text-[9px] ml-auto opacity-60">{gift.badge}</Badge>
                            )}
                          </div>
                        ))}
                        <p className="text-[11px] text-muted-foreground/60 text-center pt-1">+ more based on your interests</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="text-center mt-6">
                  <p className="text-xs text-muted-foreground font-body">
                    Joined by <span className="font-semibold text-foreground">600+</span> leaders who started here
                  </p>
                </div>
              </motion.div>
            ) : !selectedPillar ? (
              /* Step 2: Pillar Selection */
              <motion.div
                key="pillar-select"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="max-w-2xl mx-auto"
              >
                <div className="text-center mb-8">
                  <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/30 rounded-full px-4 py-1.5 mb-4">
                    <Unlock className="w-4 h-4 text-accent" />
                    <span className="text-accent font-semibold font-body text-sm">Gift Box Unlocked!</span>
                  </div>
                  <h2 className="font-heading text-3xl font-bold mb-2">
                    Welcome, {firstName}! 🎉
                  </h2>
                  <p className="text-muted-foreground font-body">
                    One quick question so we can show you the most relevant gifts:
                  </p>
                </div>

                <h3 className="font-heading text-xl font-bold text-center mb-6">What brings you here today?</h3>

                <div className="grid sm:grid-cols-2 gap-4">
                  {PILLAR_OPTIONS.map((opt) => (
                    <motion.button
                      key={opt.value}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        setSelectedPillar(opt.value);
                        // Update contact tags with pillar interest
                        const storedEmail = localStorage.getItem("cl_gift_vault_email");
                        if (storedEmail && opt.value !== "all") {
                          supabase.from("broadcast_contacts").update({
                            tags: ["gift-vault", "lead", "nurture-eligible", `interest-${opt.value}`],
                          }).eq("email", storedEmail);
                        }
                        fireTrackingEvent("GiftBoxSegmented", {
                          content_category: opt.value,
                        });
                      }}
                      className="text-left p-5 rounded-xl border border-border/50 bg-card hover:border-accent/50 hover:shadow-md transition-all group"
                    >
                      <span className="text-2xl mb-2 block">{opt.emoji}</span>
                      <h4 className="font-heading font-bold text-base mb-1 group-hover:text-accent transition-colors">{opt.label}</h4>
                      <p className="text-xs text-muted-foreground font-body">{opt.description}</p>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            ) : (
              /* Step 3: Filtered Gift Display */
              <motion.div
                key="unlocked"
                variants={staggerContainer(0.1)}
                initial="hidden"
                animate="visible"
              >
                <motion.div variants={fadeUp} className="text-center mb-10">
                  <div className="inline-flex items-center gap-2 bg-accent/10 border border-accent/30 rounded-full px-4 py-1.5 mb-4">
                    <Unlock className="w-4 h-4 text-accent" />
                    <span className="text-accent font-semibold font-body text-sm">
                      {selectedPillar === "all" ? "All Gifts" : `${PILLAR_LABELS[selectedPillar]} Gifts`}
                    </span>
                  </div>
                  <h2 className="font-heading text-3xl font-bold mb-2">
                    Your Curated Gifts, {firstName} 🎉
                  </h2>
                  <p className="text-muted-foreground font-body mb-4">
                    {filteredGifts.length} gift{filteredGifts.length !== 1 ? "s" : ""} picked just for you.
                  </p>
                  <button
                    onClick={() => setSelectedPillar(null)}
                    className="text-xs text-accent hover:underline font-semibold font-body"
                  >
                    ← Change my selection
                  </button>
                </motion.div>

                <div className="grid sm:grid-cols-2 gap-6">
                  {filteredGifts.map((gift) => {
                    const Icon = gift.icon;
                    const isClaimed = claimedGifts.has(gift.id);
                    return (
                      <motion.div key={gift.name} variants={fadeUp}>
                        <Card className={`h-full flex flex-col transition-all hover:shadow-lg hover:-translate-y-1 ${gift.highlight ? "border-accent/40 ring-1 ring-accent/20" : "border-border/50"} ${isClaimed ? "opacity-75" : ""}`}>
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
                              <Button
                                variant="outline"
                                className={`w-full font-semibold gap-2 ${isClaimed ? "border-emerald-500 text-emerald-600" : "border-accent text-accent hover:bg-accent hover:text-accent-foreground"}`}
                                size="lg"
                                onClick={() => handleClaimGift(gift)}
                                disabled={isClaimed}
                              >
                                {isClaimed ? (
                                  <>
                                    <Check className="w-4 h-4" />
                                    Claimed!
                                  </>
                                ) : (
                                  <>
                                    <Gift className="w-4 h-4" />
                                    Claim This Gift
                                    <ArrowRight className="w-4 h-4" />
                                  </>
                                )}
                              </Button>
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
