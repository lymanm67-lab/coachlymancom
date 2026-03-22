import { useState, useEffect } from "react";
import preAuditBundleImg from "@/assets/mockups/pre-audit-survival-kit-bundle.png";
import fastSalesBundleImg from "@/assets/mockups/fast-sales-accelerator-bundle.png";
import courageBundleImg from "@/assets/mockups/entrepreneur-courage-accelerator-bundle.png";
import workflowBundleImg from "@/assets/mockups/workflow-office-system-bundle.png";
import adCampaignBundleImg from "@/assets/mockups/ad-campaign-simulator-bundle.png";
import businessAuditBundleImg from "@/assets/mockups/business-audit-blueprint-bundle.png";
import engagementBundleImg from "@/assets/mockups/engagement-pulse-scorecard-bundle.png";

const BUNDLE_IMAGES: Record<string, string> = {
  "mock-audit-survival-kit": preAuditBundleImg,
  "fast-sales-accelerator": fastSalesBundleImg,
  "entrepreneur-courage-accelerator": courageBundleImg,
  "workflow-office-system": workflowBundleImg,
  "ad-campaign-simulator": adCampaignBundleImg,
  "business-audit-blueprint": businessAuditBundleImg,
  "engagement-pulse-scorecard": engagementBundleImg,
};
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { captureAffiliateRef } from "@/lib/affiliateTracker";
import { Helmet } from "react-helmet-async";
import { ArrowRight, Check, ShieldCheck, Star, Zap, ArrowLeft, BarChart3, Users, Brain, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, textReveal, lineGrow } from "@/lib/motion";
import { useFunnel } from "@/hooks/useFunnel";
import { supabase } from "@/integrations/supabase/client";
import { formatCents } from "@/lib/funnelConfig";
import { toast } from "@/hooks/use-toast";
import FunnelExitIntent from "@/components/funnel/FunnelExitIntent";
import FunnelExitIntentQuiz from "@/components/funnel/FunnelExitIntentQuiz";
import FunnelScarcityTimer from "@/components/funnel/FunnelScarcityTimer";
import InlineROICalculator from "@/components/InlineROICalculator";
import LiveSocialProof from "@/components/LiveSocialProof";
import VSLPlayer from "@/components/funnel/VSLPlayer";
import FunnelMobileCTA from "@/components/funnel/FunnelMobileCTA";
import FunnelTestMode from "@/components/funnel/FunnelTestMode";
import FunnelStepIndicator from "@/components/funnel/FunnelStepIndicator";
import FunnelQuizLeadMagnet, { FINANCIAL_QUESTIONS, FINANCIAL_RESULTS } from "@/components/funnel/FunnelQuizLeadMagnet";
import FunnelAuthoritySection from "@/components/funnel/FunnelAuthoritySection";
import FunnelValueStack from "@/components/funnel/FunnelValueStack";
import FunnelEducationalSection from "@/components/funnel/FunnelEducationalSection";
import FunnelAssessmentCTA from "@/components/funnel/FunnelAssessmentCTA";
import FunnelObjectionHandler from "@/components/funnel/FunnelObjectionHandler";
import FunnelRiskReversal from "@/components/funnel/FunnelRiskReversal";
import FunnelStrategyCallCTA from "@/components/funnel/FunnelStrategyCallCTA";
import FunnelSocialProofBar from "@/components/funnel/FunnelSocialProofBar";
import FunnelFAQ from "@/components/funnel/FunnelFAQ";
import FunnelCuriosityHook from "@/components/funnel/FunnelCuriosityHook";
import FunnelMysteryTestimonial from "@/components/funnel/FunnelMysteryTestimonial";
import { FunnelBonusPlaybook } from "@/components/funnel/FunnelBonusPlaybook";
import AsSeenIn from "@/components/AsSeenIn";

const SITE_URL = "https://coachlyman.com";

/* ── Pillar-specific hero trust badges ── */
const PILLAR_BADGES: Record<string, { icon: any; text: string }[]> = {
  compliance: [
    { icon: ShieldCheck, text: "DODD-Compliant Systems" },
    { icon: Star, text: "Zero-Citation Track Record" },
    { icon: Zap, text: "Instant Access" },
  ],
  coaching: [
    { icon: ShieldCheck, text: "Secure Checkout" },
    { icon: Star, text: "600+ Entrepreneurs Served" },
    { icon: Zap, text: "Instant Access" },
  ],
  faith: [
    { icon: ShieldCheck, text: "Scripture-Grounded" },
    { icon: Star, text: "4.9/5 Reader Rating" },
    { icon: Zap, text: "Instant Access" },
  ],
  finance: [
    { icon: ShieldCheck, text: "Secure Checkout" },
    { icon: Star, text: "Trusted by 600+ Entrepreneurs" },
    { icon: Zap, text: "Instant Access" },
  ],
};

const FunnelLanding = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const testSuffix = searchParams.get("test") === "1" ? "?test=1" : "";
  const { data: funnel, isLoading } = useFunnel(slug);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [includeBump, setIncludeBump] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showQuiz, setShowQuiz] = useState(() => {
    // Show quiz if no segment stored yet and not coming from a direct link with utm params
    return !sessionStorage.getItem("audience_segment") && !searchParams.get("utm_source");
  });
  const [quizCompleted, setQuizCompleted] = useState(false);

  useEffect(() => { captureAffiliateRef(); }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!funnel) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground font-body">Funnel not found.</p>
      </div>
    );
  }

  const canonicalUrl = `${SITE_URL}/funnel/${funnel.slug}`;
  const isFinancialFunnel = slug?.includes("prism") || slug?.includes("budget") || slug?.includes("financial");
  const effectivePillar = isFinancialFunnel ? "finance" : funnel.pillar;
  const normalizedPillar = effectivePillar?.toLowerCase() === "sacred greeks" ? "faith" : (effectivePillar?.toLowerCase() ?? "coaching");
  const trustBadges = PILLAR_BADGES[normalizedPillar] || PILLAR_BADGES.coaching;
  const financialScoreCalc = (answers: string[]) => {
    const scores: Record<string, number> = { visibility: 0, control: 0, confidence: 0 };
    answers.forEach((a) => {
      if (["visibility", "separation", "fragmented", "guessing", "unified", "cash_flow"].includes(a)) scores.visibility += 1;
      if (["waste", "incomplete", "eliminate_waste", "cut_waste"].includes(a)) scores.control += 1;
      if (["confidence", "manual", "safe_spend", "forecasting", "daily_confidence", "tax_ready"].includes(a)) scores.confidence += 1;
    });
    return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      toast({ title: "Please enter a valid email", variant: "destructive" });
      return;
    }
    setSubmitting(true);

    try {
      const urlParams = new URLSearchParams(window.location.search);
      const audienceSegment = sessionStorage.getItem("audience_segment") || null;

      await supabase.from("funnel_leads" as any).insert({
        funnel_id: funnel.id,
        email,
        name: name || null,
        step: "landing",
        audience_segment: audienceSegment,
        source_page: window.location.pathname,
        utm_source: urlParams.get("utm_source") || null,
        utm_medium: urlParams.get("utm_medium") || null,
        utm_campaign: urlParams.get("utm_campaign") || null,
        tags: [funnel.pillar, audienceSegment].filter(Boolean),
      });

      await supabase.from("broadcast_contacts" as any).upsert(
        {
          email,
          name: name || null,
          source: `funnel_${funnel.slug}`,
          tags: ["funnel-lead", funnel.pillar, audienceSegment].filter(Boolean),
        },
        { onConflict: "email" }
      );

      const origin = window.location.origin;
      const priceId = funnel.main_price_id;
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          priceId: includeBump && funnel.bump_price_id ? undefined : priceId,
          amount_cents: includeBump && funnel.bump_price_id
            ? funnel.main_price_cents + (funnel.bump_price_cents || 0)
            : undefined,
          description: includeBump
            ? `${funnel.main_product_name} + ${funnel.bump_product_name}`
            : funnel.main_product_name,
          customer_email: email,
          mode: "payment",
          success_url: `${origin}/funnel/${funnel.slug}${funnel.slug === "engagement-pulse-scorecard" ? "/suite" : "/offer"}${testSuffix}`,
          cancel_url: `${origin}/funnel/${funnel.slug}${testSuffix}`,
          ...((!includeBump || !funnel.bump_price_id) && { priceId }),
        },
      });

      if (error) throw error;
      if (data?.url) {
        sessionStorage.setItem("funnel_slug", funnel.slug);
        sessionStorage.setItem("funnel_email", email);
        sessionStorage.setItem("funnel_name", name);
        window.location.href = data.url;
      }
    } catch (err: any) {
      toast({ title: "Something went wrong", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: funnel.main_product_name,
    description: funnel.description,
    brand: { "@type": "Organization", name: "Dr. Lyman Montgomery III" },
    offers: {
      "@type": "Offer",
      price: (funnel.main_price_cents / 100).toFixed(2),
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: canonicalUrl,
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      ratingCount: "127",
      bestRating: "5",
    },
  };

  return (
    <>
      <FunnelTestMode slug={funnel.slug} currentStep="landing" />
      <Helmet>
        <title>{funnel.seo_title || `${funnel.main_product_name} | Dr. Lyman Montgomery`}</title>
        <meta name="description" content={funnel.seo_description || funnel.description} />
        {funnel.target_keyword && <meta name="keywords" content={funnel.target_keyword} />}
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={funnel.seo_title || `${funnel.main_product_name} | Dr. Lyman Montgomery`} />
        <meta property="og:description" content={funnel.seo_description || funnel.description} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="product" />
        {funnel.hero_image_url && <meta property="og:image" content={funnel.hero_image_url} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={funnel.seo_title || funnel.main_product_name} />
        <meta name="twitter:description" content={funnel.seo_description || funnel.description} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      {/* Exit Intent: Financial funnels get book-a-call CTA, others get quiz */}
      {isFinancialFunnel ? (
        <FunnelExitIntent
          headline="Let's Find & Stop the Leaks in Your Finances"
          offer="Book a free 15-minute call with our team to uncover hidden money leaks in your personal and business finances — and build a plan to plug them fast."
          ctaLabel="Book My Free Financial Review Call"
          onClaim={() => {
            window.open("/strategy-call", "_blank");
          }}
          dismissLabel="No thanks, I'll figure it out on my own"
        />
      ) : (
        <>
          <FunnelExitIntentQuiz
            onClaim={() => {
              const el = document.getElementById("funnel-form");
              el?.scrollIntoView({ behavior: "smooth" });
            }}
          />
          {funnel.exit_intent_enabled && funnel.exit_intent_headline && (
            <FunnelExitIntent
              headline={funnel.exit_intent_headline}
              offer={funnel.exit_intent_offer || "Get a free resource before you go!"}
              onClaim={() => {
                const el = document.getElementById("funnel-form");
                el?.scrollIntoView({ behavior: "smooth" });
              }}
            />
          )}
        </>
      )}

      {/* Quiz Lead Magnet — shown before hero for first-time visitors */}
      {showQuiz && !quizCompleted && (
        <section className="relative py-16" style={{ background: "var(--gradient-dark)" }}>
          <div className="absolute inset-0 bg-[var(--gradient-radial-glow)] opacity-40" />
          <div className="container mx-auto px-4 relative z-10">
            <FunnelQuizLeadMagnet
              onComplete={() => {
                setQuizCompleted(true);
                setShowQuiz(false);
              }}
              onSkip={() => setShowQuiz(false)}
              {...(isFinancialFunnel ? {
                title: "💰 Discover Your Financial Blind Spot",
                subtitle: "Answer 4 quick questions to see where you're losing money",
                questions: FINANCIAL_QUESTIONS,
                results: FINANCIAL_RESULTS,
                scoreCalculator: financialScoreCalc,
              } : {})}
            />
          </div>
        </section>
      )}

      {/* Step Indicator */}
      {!showQuiz && (
        <div style={{ background: "var(--gradient-dark)" }}>
          <FunnelStepIndicator currentStep="landing" />
        </div>
      )}

      {/* Hero Section */}
      {!showQuiz && (
      <section className="relative min-h-[80vh] flex items-center" style={{ background: "var(--gradient-dark)" }}>
        <div className="absolute inset-0 bg-[var(--gradient-radial-glow)] opacity-60" />
        <div className="container mx-auto px-4 pt-6 pb-16 relative z-10">
          <Button
            onClick={() => navigate("/products")}
            variant="ghost"
            className="text-white/70 hover:text-white hover:bg-white/10 mb-6"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Products
          </Button>
          <motion.div
            variants={staggerContainer(0.12)}
            initial="hidden"
            animate="visible"
            className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-12 items-center"
          >
            {/* Left: Copy */}
            <div>
              {/* VSL Video */}
              {funnel.vsl_video_url && (
                <motion.div variants={fadeUp} className="rounded-xl overflow-hidden border border-border shadow-lg aspect-video bg-black mb-6">
                  {funnel.vsl_video_url.includes("youtube.com") || funnel.vsl_video_url.includes("youtu.be") ? (
                    <iframe
                      src={funnel.vsl_video_url.replace("watch?v=", "embed/").replace("youtu.be/", "youtube.com/embed/")}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      title="Product video"
                    />
                  ) : funnel.vsl_video_url.includes("vimeo.com") ? (
                    <iframe
                      src={funnel.vsl_video_url.replace("vimeo.com/", "player.vimeo.com/video/")}
                      className="w-full h-full"
                      allow="autoplay; fullscreen; picture-in-picture"
                      allowFullScreen
                      title="Product video"
                    />
                  ) : (
                    <VSLPlayer
                      videoUrl={funnel.vsl_video_url}
                      audioUrl={funnel.vsl_audio_url || undefined}
                      className="aspect-video"
                    />
                  )}
                </motion.div>
              )}

              {/* Audio-only intro (when no video but audio exists) */}
              {!funnel.vsl_video_url && funnel.vsl_audio_url && (
                <motion.div variants={fadeUp} className="rounded-xl border border-accent/20 bg-accent/5 p-4 mb-6">
                  <p className="text-xs text-accent font-semibold uppercase tracking-wider mb-2">🎧 Hear from Dr. Lyman Montgomery</p>
                  <audio controls className="w-full" preload="metadata">
                    <source src={funnel.vsl_audio_url} type="audio/mpeg" />
                  </audio>
                </motion.div>
              )}

              <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full" />
              <motion.p variants={fadeUp} className="text-accent font-semibold font-body text-sm uppercase tracking-wider mb-3">
                {funnel.slug === "engagement-pulse-scorecard" ? "For Every Business & Organization" : normalizedPillar === "compliance" ? "For DODD Agency Owners" : normalizedPillar === "faith" ? "For Pastors & Church Leaders" : normalizedPillar === "finance" ? "For Entrepreneurs & Business Owners" : "For Entrepreneurs & Coaches"} • Dr. Lyman Montgomery
              </motion.p>
              <motion.h1 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-4">
                {funnel.headline}
              </motion.h1>
              <motion.p variants={fadeUp} className="text-lg text-white/80 font-body mb-6">
                {funnel.subheadline}
              </motion.p>
              <motion.p variants={fadeUp} className="text-white/60 font-body mb-8">
                {funnel.description}
              </motion.p>

              {/* Pillar-specific trust badges */}
              <motion.div variants={fadeUp} className="flex gap-4 mb-6">
                {trustBadges.map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-1.5 text-white/70 text-xs font-body">
                    <Icon className="w-4 h-4 text-accent" />
                    {text}
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right: Form + Product */}
            <motion.div variants={fadeUp}>
              <Card className="border-accent/30 shadow-xl bg-card" id="funnel-form">
                <CardContent className="p-6 md:p-8">
                  {slug === "mock-audit-survival-kit" ? (
                    <img
                      src={preAuditBundleImg}
                      alt="The Mock Audit Survival Kit™ — Complete Bundle"
                      className="w-full rounded-lg mb-4"
                    />
                  ) : funnel.main_image_url ? (
                    <img
                      src={funnel.main_image_url}
                      alt={funnel.main_product_name}
                      className="w-full rounded-lg mb-4"
                    />
                  ) : null}
                  {/* Scarcity Timer */}
                  <div className="mb-4">
                    <FunnelScarcityTimer
                      minutes={30}
                      spotsLeft={Math.max(2, 7 - Math.floor(Math.random() * 3))}
                      totalSpots={20}
                      message={normalizedPillar === "compliance" ? "Audit-ready pricing ends soon" : normalizedPillar === "finance" ? "Launch pricing ends soon — lock in your rate" : "Special pricing expires soon"}
                    />
                  </div>
                  <Badge className="bg-accent/10 text-accent border-accent/30 mb-3">
                    Limited Time Offer
                  </Badge>
                  <h2 className="font-heading text-2xl font-bold mb-1">{funnel.main_product_name}</h2>
                  <div className="flex items-baseline gap-2 mb-6">
                    <span className="font-heading text-4xl font-bold text-accent">
                      {formatCents(funnel.main_price_cents)}
                    </span>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                      placeholder="Your name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-12"
                    />
                    <Input
                      type="email"
                      placeholder="Your email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="h-12"
                    />

                    {/* Order Bump */}
                    {funnel.bump_enabled && funnel.bump_product_name && (
                      <div className="border-2 border-dashed border-accent/40 rounded-lg p-4 bg-accent/5">
                        <div className="flex items-start gap-3">
                          <Checkbox
                            checked={includeBump}
                            onCheckedChange={(v) => setIncludeBump(!!v)}
                            className="mt-0.5"
                          />
                          <div>
                            <p className="font-semibold font-body text-sm">
                              🎧 YES! Add {funnel.bump_product_name} for just {formatCents(funnel.bump_price_cents || 0)}
                            </p>
                            <p className="text-xs text-muted-foreground font-body mt-1">
                              {funnel.bump_description || "Listen on-the-go with the audiobook companion."}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    <Button
                      type="submit"
                      disabled={submitting}
                      className="w-full h-14 text-lg font-bold bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg"
                      size="lg"
                    >
                      {submitting ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          {normalizedPillar === "compliance" ? "Get Audit-Ready Now" : normalizedPillar === "faith" ? "Get the Book Now" : normalizedPillar === "finance" ? "Start My Financial Control System" : "Yes, I Want This!"}
                          <ArrowRight className="w-5 h-5 ml-2" />
                        </>
                      )}
                    </Button>

                    <p className="text-xs text-center text-muted-foreground font-body">
                      🔒 Your information is 100% secure. We never share your data.
                    </p>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>
      )}

      {/* Sticky Mobile CTA */}
      <FunnelMobileCTA
        label={normalizedPillar === "compliance" ? "Get Audit-Ready" : normalizedPillar === "finance" ? "Start My Financial Control System" : "Get It Now"}
        price={formatCents(funnel.main_price_cents)}
        onClick={() => {
          const el = document.getElementById("funnel-form");
          el?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      {/* NEW: Social Proof Metrics Bar */}
      <FunnelSocialProofBar pillar={effectivePillar} />

      {/* Social Proof — As Seen In */}
      <AsSeenIn />

      {/* 🔥 Curiosity Gap — Open Loops & Mystery Stats */}
      <FunnelCuriosityHook pillar={effectivePillar} productName={funnel.main_product_name} />

      {/* Educational Context — Why This Matters */}
      <FunnelEducationalSection pillar={effectivePillar} />

      {/* Authority & Trust Building */}
      <FunnelAuthoritySection variant="full" showTestimonials pillar={effectivePillar} />

      {/* Value Stack — What You're Getting */}
      <FunnelValueStack funnel={funnel} />

      {/* Engagement Intelligence System — only on engagement-pulse-scorecard */}
      {funnel.slug === "engagement-pulse-scorecard" && (
        <section className="py-16 px-4 bg-gradient-to-b from-muted/30 to-background border-y border-border">
          <div className="container mx-auto max-w-5xl">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-center mb-10"
            >
              <Badge className="bg-accent/10 text-accent border-accent/30 mb-4">Included Add-On Module</Badge>
              <h2 className="font-heading text-3xl md:text-4xl font-bold mb-3">
                Dual Tier Engagement Intelligence System
              </h2>
              <p className="text-muted-foreground font-body max-w-2xl mx-auto">
                Measure engagement at <strong>two levels</strong> — Leadership & Employee — to identify drivers, barriers, and development opportunities without relying on termination or replacement.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-6 mb-10">
              {[
                {
                  icon: Brain,
                  title: "Tier 1: Leadership Engagement",
                  desc: "Diagnose leadership across Ability, Motivation, Opportunity & Courage — 16 targeted questions revealing how leaders energize or suppress team performance.",
                  items: ["Leadership Ability Assessment", "Motivation & Commitment Index", "Opportunity & Authority Gauge", "Leadership Courage Diagnostic"],
                },
                {
                  icon: Users,
                  title: "Tier 2: Employee Engagement (AMO)",
                  desc: "Measure employee engagement through the proven AMO framework — Ability, Motivation, Opportunity — with 12 questions pinpointing what's working and what's breaking.",
                  items: ["Skills & Clarity Assessment", "Intrinsic Motivation Index", "Voice & Opportunity Gauge", "Engagement Driver Map"],
                },
              ].map((tier) => (
                <motion.div
                  key={tier.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4 }}
                >
                  <Card className="h-full border-accent/20 hover:border-accent/40 transition-colors">
                    <CardContent className="p-6">
                      <tier.icon className="w-8 h-8 text-accent mb-3" />
                      <h3 className="font-heading text-xl font-bold mb-2">{tier.title}</h3>
                      <p className="text-muted-foreground font-body text-sm mb-4">{tier.desc}</p>
                      <ul className="space-y-2">
                        {tier.items.map((item) => (
                          <li key={item} className="flex items-center gap-2 text-sm font-body">
                            <Check className="w-4 h-4 text-accent shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            <div className="grid sm:grid-cols-3 gap-4 mb-10">
              {[
                { icon: BarChart3, label: "Leadership Impact Score", desc: "Combined score reflecting overall leadership effectiveness" },
                { icon: TrendingUp, label: "Trend Tracking (30/60/90 day)", desc: "Repeat diagnostics and watch engagement improve over time" },
                { icon: Zap, label: "AI Recommendation Engine", desc: "Auto-generated leadership actions based on lowest-scoring drivers" },
              ].map((feat) => (
                <motion.div
                  key={feat.label}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  className="text-center p-5 rounded-xl border border-border bg-card"
                >
                  <feat.icon className="w-6 h-6 text-accent mx-auto mb-2" />
                  <p className="font-heading font-bold text-sm mb-1">{feat.label}</p>
                  <p className="text-xs text-muted-foreground font-body">{feat.desc}</p>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-accent/5 border border-accent/20 rounded-xl p-6 md:p-8"
            >
              <h3 className="font-heading text-lg font-bold mb-3">What's Inside the Module</h3>
              <div className="grid sm:grid-cols-2 gap-x-8 gap-y-2 text-sm font-body text-muted-foreground">
                {[
                  "Interactive Leadership & Employee Diagnostics",
                  "Color-coded Engagement Dashboard & Heat Maps",
                  "Risk Alerts: Burnout, Retention & Disengagement",
                  "TTS-Narrated Onboarding & Guided Walkthrough",
                  "5 Scenario-Based Learning Challenges",
                  "Common Leadership Pitfalls Library",
                  "Demo Mode with 3 Simulated Organizations",
                  "Downloadable Engagement Intelligence Report",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2 py-1">
                    <Check className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex flex-col sm:flex-row gap-3 items-center">
                <Button
                  onClick={() => navigate(`/funnel/${funnel.slug}/suite${testSuffix}`)}
                  className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-8"
                  size="lg"
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Try the Free Demo
                </Button>
                <span className="text-xs text-muted-foreground font-body">Full diagnostic unlocked after purchase</span>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Bonus: Ad Launch Playbook™ — show on ad/marketing funnels */}
      {(funnel.slug === "ad-campaign-simulator" || funnel.slug === "focused-driven-ad-blueprint") && (
        <section className="py-12 px-4">
          <div className="container mx-auto max-w-2xl">
            <FunnelBonusPlaybook />
          </div>
        </section>
      )}

      {/* Risk Reversal — Remove Hesitation */}
      <FunnelRiskReversal pillar={effectivePillar} />

      {/* 🔥 Mystery Testimonials — "They Almost Didn't Sign Up Either" */}
      <FunnelMysteryTestimonial pillar={effectivePillar} />

      {/* NEW: FAQ Section */}
      <FunnelFAQ pillar={effectivePillar} />

      {/* Inline ROI Calculator — before final CTA */}
      {/* Inline ROI Calculator — now for all pillars */}
      <section className="py-12 px-4 bg-muted/20 border-y border-border">
        <div className="container mx-auto max-w-4xl">
          <InlineROICalculator variant={normalizedPillar === "compliance" ? "compliance" : normalizedPillar === "faith" ? "faith" : normalizedPillar === "finance" ? "finance" : "coaching"} />
        </div>
      </section>

      {/* AI Objection Handler */}
      <div className="container mx-auto px-4 py-8 max-w-xl">
        <FunnelObjectionHandler funnelName={funnel.slug} productName={funnel.main_product_name} />
      </div>

      {/* Assessment CTA — Alternative Entry */}
      <FunnelAssessmentCTA pillar={effectivePillar} />

      {/* Strategy Call CTA — High Ticket Path */}
      <FunnelStrategyCallCTA
        calendlyUrl={funnel.calendly_url}
        ctaText={funnel.calendly_cta_text}
        pillar={effectivePillar}
      />

      {/* Live Social Proof Toasts */}
      <LiveSocialProof />
    </>
  );
};

export default FunnelLanding;
