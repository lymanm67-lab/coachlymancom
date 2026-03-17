import { useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowRight, Check, X } from "lucide-react";
import VSLPlayer from "@/components/funnel/VSLPlayer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, textReveal } from "@/lib/motion";
import { useFunnel } from "@/hooks/useFunnel";
import { supabase } from "@/integrations/supabase/client";
import { formatCents } from "@/lib/funnelConfig";
import { toast } from "@/hooks/use-toast";
import FunnelCountdown from "@/components/funnel/FunnelCountdown";
import FunnelMobileCTA from "@/components/funnel/FunnelMobileCTA";
import FunnelTestMode from "@/components/funnel/FunnelTestMode";
import FunnelStepIndicator from "@/components/funnel/FunnelStepIndicator";

const SITE_URL = "https://coachlyman.com";

const FunnelOTM = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const testSuffix = searchParams.get("test") === "1" ? "?test=1" : "";
  const { data: funnel, isLoading } = useFunnel(slug);
  const [submitting, setSubmitting] = useState(false);
  const [expired, setExpired] = useState(false);

  const email = sessionStorage.getItem("funnel_email") || "";

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!funnel || !funnel.otm_product_name) {
    navigate(`/funnel/${slug}/thank-you${testSuffix}`);
    return null;
  }

  const canonicalUrl = `${SITE_URL}/funnel/${slug}/offer`;
  const pageTitle = `Special Offer — ${funnel.otm_product_name} | Dr. Lyman Montgomery`;
  const pageDesc = funnel.otm_description || `Get ${funnel.otm_product_name} at a special one-time price. Limited availability.`;

  const handleAccept = async () => {
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          priceId: funnel.otm_price_id,
          customer_email: email || undefined,
          mode: "payment",
        },
      });
      if (error) throw error;
      if (data?.url) {
        sessionStorage.setItem("funnel_otm_purchased", "true");
        window.location.href = data.url;
      }
    } catch (err: any) {
      toast({ title: "Something went wrong", description: err.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecline = () => {
    if (funnel.downsell_enabled) {
      navigate(`/funnel/${slug}/vip${testSuffix}`);
    } else {
      navigate(`/funnel/${slug}/thank-you${testSuffix}`);
    }
  };

  const savings = funnel.otm_original_price_cents - funnel.otm_price_cents;
  const savingsPct = Math.round((savings / funnel.otm_original_price_cents) * 100);

  return (
    <>
      <FunnelTestMode slug={slug || ""} currentStep="offer" />
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={canonicalUrl} />
        <meta name="robots" content="noindex, nofollow" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDesc} />
        <meta property="og:url" content={canonicalUrl} />
        {funnel.otm_image_url && <meta property="og:image" content={funnel.otm_image_url} />}
      </Helmet>

      <section className="min-h-screen py-16" style={{ background: "var(--gradient-dark)" }}>
        <div className="container mx-auto px-4">
          <FunnelStepIndicator currentStep="offer" />
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            animate="visible"
            className="max-w-2xl mx-auto"
          >
            {/* Header */}
            <motion.div variants={fadeUp} className="text-center mb-8">
              <Badge className="bg-destructive/20 text-destructive border-destructive/30 mb-4 text-sm px-4 py-1">
                ⚡ ONE-TIME OFFER — Do Not Close This Page
              </Badge>
              <h1 className="font-heading text-3xl md:text-4xl font-bold text-white mb-3">
                Wait — There's Something Most Buyers Never See...
              </h1>
              <p className="text-white/70 font-body text-lg">
                The people who get the <span className="text-accent font-semibold">fastest results</span> all add this one thing.
                We're offering it at a price we'll never repeat — <span className="text-accent font-semibold">but only on this page</span>.
              </p>
              <p className="text-white/50 font-body text-sm mt-2 italic">
                94% of our top performers added this upgrade. Here's why ↓
              </p>
            </motion.div>

            {/* Countdown */}
            {!expired && (
              <motion.div variants={fadeUp} className="mb-8">
                <FunnelCountdown minutes={funnel.otm_countdown_minutes} onExpire={() => setExpired(true)} />
              </motion.div>
            )}

            {/* OTM Card */}
            <motion.div variants={fadeUp}>
              <Card className="border-accent/40 shadow-2xl overflow-hidden">
                <div className="bg-accent/10 border-b border-accent/20 px-6 py-3 text-center">
                  <span className="text-sm font-semibold text-accent font-body uppercase tracking-wider">
                    🎯 Exclusive One-Time Offer
                  </span>
                </div>
                <CardContent className="p-6 md:p-8">
                  {/* Hybrid OTM media: Video with product image overlay */}
                  {funnel.otm_video_url ? (
                    <div className="mb-6 space-y-4">
                      <VSLPlayer
                        videoUrl={funnel.otm_video_url}
                        audioUrl={funnel.otm_audio_url || undefined}
                        poster={funnel.otm_image_url || undefined}
                      />
                      {funnel.otm_image_url && (
                        <div className="flex items-center gap-4 p-3 rounded-lg border border-accent/20 bg-accent/5">
                          <img
                            src={funnel.otm_image_url}
                            alt={funnel.otm_product_name || ""}
                            className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                          />
                          <div>
                            <p className="text-xs text-accent font-semibold uppercase tracking-wider">What You're Getting</p>
                            <p className="text-sm font-body font-semibold">{funnel.otm_product_name}</p>
                            <p className="text-xs text-muted-foreground font-body">Digital access • Instant delivery</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : funnel.otm_image_url ? (
                    <img
                      src={funnel.otm_image_url}
                      alt={funnel.otm_product_name || ""}
                      className="w-full rounded-lg mb-6 object-contain max-h-64"
                    />
                  ) : null}

                  <h2 className="font-heading text-2xl font-bold mb-2">{funnel.otm_product_name}</h2>
                  <p className="text-muted-foreground font-body mb-4">
                    {funnel.otm_description || "This is the missing piece most people wish they'd grabbed. It bridges the gap between learning and doing — and it's only available right now."}
                  </p>
                  <div className="bg-accent/5 border border-accent/20 rounded-lg p-3 mb-4">
                    <p className="text-xs font-body text-accent font-semibold">💡 Why this matters:</p>
                    <p className="text-xs font-body text-muted-foreground mt-1">
                      Without this, most people complete the main program but miss the one shortcut that accelerates results by 3-5x. This fills that gap.
                    </p>
                  </div>

                  {/* Pricing */}
                  <div className="flex items-center gap-3 mb-6">
                    <span className="text-2xl text-muted-foreground line-through font-body">
                      {formatCents(funnel.otm_original_price_cents)}
                    </span>
                    <span className="font-heading text-4xl font-bold text-accent">
                      {formatCents(funnel.otm_price_cents)}
                    </span>
                    <Badge className="bg-accent/10 text-accent border-accent/30">
                      Save {savingsPct}%
                    </Badge>
                  </div>

                  {/* Benefits */}
                  <div className="space-y-2 mb-8">
                    {(slug === "rejection-advantage-starter-kit" ? [
                      "Cold Lead Conversion Engine™ — master the 5-7 touch point rejection cycle",
                      "Communication Rhythm Trainer — Nature, Value, Sales rotation strategy",
                      "Interactive scenario simulations with CAN'T barrier analysis",
                      "Outreach tracker + dashboard to turn rejection into data",
                      `You save ${formatCents(savings)} — but only if you act now`,
                      "30-day money-back guarantee — zero risk",
                    ] : [
                      "Instant digital access — start in 2 minutes",
                      "The exact shortcut top performers use (not in the main program)",
                      `You save ${formatCents(savings)} — but only if you act now`,
                      "30-day money-back guarantee — zero risk",
                      "This page disappears when you leave",
                    ]).map((b) => (
                      <div key={b} className="flex items-center gap-2 text-sm font-body">
                        <Check className="w-4 h-4 text-accent flex-shrink-0" />
                        {b}
                      </div>
                    ))}
                  </div>

                  {/* CTA Buttons */}
                  <Button
                    onClick={handleAccept}
                    disabled={submitting || expired}
                    className="w-full h-14 text-lg font-bold bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg mb-3"
                    size="lg"
                  >
                    {submitting ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        YES! Add This To My Order — {formatCents(funnel.otm_price_cents)}
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </Button>

                  <button
                    onClick={handleDecline}
                    className="w-full text-center text-sm text-muted-foreground hover:text-foreground font-body py-2 transition-colors"
                  >
                    No thanks, I don't want to save {savingsPct}%. Take me to my order →
                  </button>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>
      {/* Sticky Mobile CTA */}
      {!expired && (
        <FunnelMobileCTA
          label="Add to Order"
          price={formatCents(funnel.otm_price_cents)}
          onClick={handleAccept}
        />
      )}
    </>
  );
};

export default FunnelOTM;
