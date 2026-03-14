import { useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowRight, Check, ShieldCheck, Star, Zap } from "lucide-react";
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
import FunnelMobileCTA from "@/components/funnel/FunnelMobileCTA";
import FunnelTestMode from "@/components/funnel/FunnelTestMode";
import FunnelAuthoritySection from "@/components/funnel/FunnelAuthoritySection";
import FunnelValueStack from "@/components/funnel/FunnelValueStack";
import FunnelEducationalSection from "@/components/funnel/FunnelEducationalSection";
import FunnelAssessmentCTA from "@/components/funnel/FunnelAssessmentCTA";
import FunnelRiskReversal from "@/components/funnel/FunnelRiskReversal";
import FunnelStrategyCallCTA from "@/components/funnel/FunnelStrategyCallCTA";
import AsSeenIn from "@/components/AsSeenIn";

const SITE_URL = "https://coachlyman.com";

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      toast({ title: "Please enter a valid email", variant: "destructive" });
      return;
    }
    setSubmitting(true);

    try {
      // Save lead
      await supabase.from("funnel_leads" as any).insert({
        funnel_id: funnel.id,
        email,
        name: name || null,
        step: "landing",
      });

      // Also add to broadcast contacts
      await supabase.from("broadcast_contacts" as any).upsert(
        { email, name: name || null, source: `funnel_${funnel.slug}`, tags: ["funnel-lead", funnel.pillar] },
        { onConflict: "email" }
      );

      // Create checkout
      const priceId = funnel.main_price_id;

      const origin = window.location.origin;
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
          success_url: `${origin}/funnel/${funnel.slug}/offer${testSuffix}`,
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
  };

  return (
    <>
      <FunnelTestMode slug={funnel.slug} currentStep="landing" />
      <Helmet>
        <title>{funnel.main_product_name} | Dr. Lyman Montgomery</title>
        <meta name="description" content={funnel.description} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={`${funnel.main_product_name} | Dr. Lyman Montgomery`} />
        <meta property="og:description" content={funnel.description} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="product" />
        {funnel.hero_image_url && <meta property="og:image" content={funnel.hero_image_url} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={funnel.main_product_name} />
        <meta name="twitter:description" content={funnel.description} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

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

      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex items-center" style={{ background: "var(--gradient-dark)" }}>
        <div className="absolute inset-0 bg-[var(--gradient-radial-glow)] opacity-60" />
        <div className="container mx-auto px-4 py-16 relative z-10">
          <motion.div
            variants={staggerContainer(0.12)}
            initial="hidden"
            animate="visible"
            className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-12 items-center"
          >
            {/* Left: Copy */}
            <div>
              {/* VSL Video — above title */}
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
                    <video
                      src={funnel.vsl_video_url}
                      controls
                      className="w-full h-full object-cover"
                      preload="metadata"
                    />
                  )}
                </motion.div>
              )}

              <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full" />
              <motion.p variants={fadeUp} className="text-accent font-semibold font-body text-sm uppercase tracking-wider mb-3">
                {funnel.pillar} • Dr. Lyman Montgomery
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

              {/* Trust badges */}
              <motion.div variants={fadeUp} className="flex gap-4 mb-6">
                {[
                  { icon: ShieldCheck, text: "Secure Checkout" },
                  { icon: Star, text: "4.9/5 Rating" },
                  { icon: Zap, text: "Instant Access" },
                ].map(({ icon: Icon, text }) => (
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
                  {funnel.main_image_url && (
                    <img
                      src={funnel.main_image_url}
                      alt={funnel.main_product_name}
                      className="w-full rounded-lg mb-6"
                    />
                  )}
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
                          Yes, I Want This!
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

      {/* Sticky Mobile CTA */}
      <FunnelMobileCTA
        label="Get It Now"
        price={formatCents(funnel.main_price_cents)}
        onClick={() => {
          const el = document.getElementById("funnel-form");
          el?.scrollIntoView({ behavior: "smooth" });
        }}
      />

      {/* Social Proof */}
      <AsSeenIn />

      {/* What You'll Get */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center"
          >
            <motion.h2 variants={textReveal} className="font-heading text-3xl font-bold mb-8">
              What You'll Discover Inside
            </motion.h2>
            <motion.div variants={staggerContainer(0.08)} className="grid sm:grid-cols-2 gap-4 text-left">
              {[
                "Proven frameworks for immediate transformation",
                "Step-by-step action plans you can implement today",
                "Real-world case studies and success stories",
                "Access to exclusive bonus resources",
                "Expert insights from Dr. Lyman Montgomery",
                "Strategies backed by decades of experience",
              ].map((item) => (
                <motion.div key={item} variants={fadeUp} className="flex items-start gap-3 p-3">
                  <Check className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span className="text-sm font-body">{item}</span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>
    </>
  );
};

export default FunnelLanding;
