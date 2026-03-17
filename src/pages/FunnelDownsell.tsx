import { useState } from "react";
import VSLPlayer from "@/components/funnel/VSLPlayer";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowRight, Calendar, Check, Download, Printer, Rocket, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, textReveal } from "@/lib/motion";
import { useFunnel } from "@/hooks/useFunnel";
import { supabase } from "@/integrations/supabase/client";
import { formatCents } from "@/lib/funnelConfig";
import { toast } from "@/hooks/use-toast";
import FunnelMobileCTA from "@/components/funnel/FunnelMobileCTA";
import FunnelTestMode from "@/components/funnel/FunnelTestMode";
import FunnelStepIndicator from "@/components/funnel/FunnelStepIndicator";

const SITE_URL = "https://coachlyman.com";

const FunnelDownsell = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const testSuffix = searchParams.get("test") === "1" ? "?test=1" : "";
  const { data: funnel, isLoading } = useFunnel(slug);
  const [submitting, setSubmitting] = useState(false);

  const email = sessionStorage.getItem("funnel_email") || "";

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!funnel) {
    navigate("/");
    return null;
  }

  const canonicalUrl = `${SITE_URL}/funnel/${slug}/vip`;
  const pageTitle = funnel.downsell_product_name
    ? `${funnel.downsell_product_name} — Special Offer | Dr. Lyman Montgomery`
    : "Before You Go... | Dr. Lyman Montgomery";
  const pageDesc = funnel.downsell_description || funnel.high_ticket_pitch || "A special offer before you go — take the next step in your leadership journey.";

  const hasDownsellProduct = funnel.downsell_enabled && funnel.downsell_product_name && funnel.downsell_price_id;

  const handleBuyDownsell = async () => {
    if (!funnel.downsell_price_id) return;
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          priceId: funnel.downsell_price_id,
          customer_email: email || undefined,
          mode: "payment",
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
      <FunnelTestMode slug={slug || ""} currentStep="vip" />
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={canonicalUrl} />
        <meta name="robots" content="noindex, nofollow" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDesc} />
        <meta property="og:url" content={canonicalUrl} />
        {funnel.downsell_image_url && <meta property="og:image" content={funnel.downsell_image_url} />}
      </Helmet>

      <section className="min-h-screen py-16" style={{ background: "var(--gradient-dark)" }}>
        <div className="container mx-auto px-4">
          <FunnelStepIndicator currentStep="vip" />
          <motion.div
            variants={staggerContainer(0.12)}
            initial="hidden"
            animate="visible"
            className="max-w-2xl mx-auto"
          >
            {/* Header */}
            <motion.div variants={fadeUp} className="text-center mb-10">
              <h1 className="font-heading text-3xl md:text-4xl font-bold text-white mb-3">
                We Get It — That Last Offer Wasn't Right. But Don't Leave Empty-Handed.
              </h1>
              <p className="text-white/70 font-body text-lg">
                {funnel.high_ticket_pitch || "You've already proven you're serious by getting this far. Here's a lighter option that still gives you the unfair advantage — at a fraction of the cost."}
              </p>
              <p className="text-white/50 font-body text-sm mt-3 italic">
                This is the #1 thing our buyers wish they'd grabbed sooner. ↓
              </p>
            </motion.div>

            {/* Downsell Product Card */}
            {hasDownsellProduct && (
              <motion.div variants={fadeUp} className="mb-8">
                <Card className="border-secondary/30 shadow-xl">
                  <CardContent className="p-6 md:p-8">
                    {funnel.downsell_video_url && (
                      <div className="mb-6">
                        <VSLPlayer
                          videoUrl={funnel.downsell_video_url}
                          audioUrl={funnel.downsell_audio_url || undefined}
                          poster={funnel.downsell_image_url || undefined}
                        />
                      </div>
                    )}
                    {funnel.downsell_image_url && (
                      <img
                        src={funnel.downsell_image_url}
                        alt={funnel.downsell_product_name || ""}
                        className="w-full h-40 object-cover rounded-lg mb-6"
                      />
                    )}
                    <Badge className="bg-secondary/10 text-secondary border-secondary/30 mb-3">
                      🔓 Unlocked Just For You
                    </Badge>
                    <h2 className="font-heading text-xl font-bold mb-2">{funnel.downsell_product_name}</h2>
                    <p className="text-muted-foreground font-body text-sm mb-2">
                      {funnel.downsell_description || "The quick-start version that gets you results in 48 hours — without the full commitment."}
                    </p>
                    <p className="text-xs text-accent font-semibold font-body mb-4">
                      ⚡ Most people who grab this see their first win within a week
                    </p>

                    {/* Enhanced content for Ad Launch Playbook™ downsell */}
                    {slug === "ad-campaign-simulator" && (
                      <div className="bg-accent/5 border border-accent/20 rounded-lg p-4 mb-4 space-y-3">
                        <div className="flex items-center gap-2 text-sm font-semibold text-accent">
                          <Rocket className="w-4 h-4" />
                          What's Inside the Ad Launch Playbook™
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {[
                            { icon: "📘", name: "Meta Ads", cards: "8 cards" },
                            { icon: "🔍", name: "Google Ads", cards: "8 cards" },
                            { icon: "💼", name: "LinkedIn Ads", cards: "7 cards" },
                          ].map((p) => (
                            <div key={p.name} className="text-center p-3 rounded-md bg-card border border-border">
                              <span className="text-2xl">{p.icon}</span>
                              <p className="text-xs font-semibold mt-1">{p.name}</p>
                              <p className="text-[10px] text-muted-foreground">{p.cards}</p>
                            </div>
                          ))}
                        </div>
                        <div className="space-y-1.5">
                          {[
                            "Step-by-step setup for all 3 platforms",
                            "Printable checklist format",
                            "Pre-filled with your simulator data",
                            "Pro tips from campaign experts",
                          ].map((b) => (
                            <div key={b} className="flex items-center gap-2 text-xs font-body text-muted-foreground">
                              <Check className="w-3 h-3 text-accent flex-shrink-0" />
                              {b}
                            </div>
                          ))}
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-accent font-medium">
                          <Printer className="w-3 h-3" />
                          Print & follow along in the real ad platform
                        </div>
                      </div>
                    )}

                    <div className="flex items-baseline gap-2 mb-6">
                      <span className="font-heading text-3xl font-bold text-accent">
                        {formatCents(funnel.downsell_price_cents || 0)}
                      </span>
                      <span className="text-sm text-muted-foreground font-body">one-time</span>
                    </div>
                    <Button
                      onClick={handleBuyDownsell}
                      disabled={submitting}
                      className="w-full font-semibold bg-secondary hover:bg-secondary/90 text-secondary-foreground"
                      size="lg"
                    >
                      {submitting ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <Download className="w-4 h-4 mr-2" />
                          Get It Now — {formatCents(funnel.downsell_price_cents || 0)}
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* High-Ticket CTA */}
            <motion.div variants={fadeUp}>
              <Card className="border-accent/30 shadow-xl bg-gradient-to-br from-card to-accent/5">
                <CardContent className="p-6 md:p-8 text-center">
                  {(funnel as any).high_ticket_video_url && (
                    <div className="rounded-xl overflow-hidden border border-border shadow-lg aspect-video bg-black mb-6">
                      <video
                        src={(funnel as any).high_ticket_video_url}
                        controls
                        className="w-full h-full object-cover"
                        preload="metadata"
                      />
                    </div>
                  )}
                  <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                    <Calendar className="w-8 h-8 text-accent" />
                  </div>
                  <h3 className="font-heading text-2xl font-bold mb-2">
                    Ready for Real Transformation?
                  </h3>
                  <p className="text-muted-foreground font-body mb-6 max-w-md mx-auto">
                    Book a free strategy call with Coach Lyman to discuss your specific goals and
                    discover how personalized coaching can accelerate your results.
                  </p>
                  <div className="space-y-3 text-left max-w-sm mx-auto mb-6">
                    {[
                      "Personalized roadmap for your goals",
                      "Expert guidance from Dr. Montgomery",
                      "No obligation — just clarity",
                    ].map((b) => (
                      <div key={b} className="flex items-center gap-2 text-sm font-body">
                        <Check className="w-4 h-4 text-accent flex-shrink-0" />
                        {b}
                      </div>
                    ))}
                  </div>
                  <a href={funnel.calendly_url} target="_blank" rel="noopener noreferrer">
                    <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold" size="lg">
                      <Calendar className="w-4 h-4 mr-2" />
                      {funnel.calendly_cta_text}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </a>
                </CardContent>
              </Card>
            </motion.div>

            {/* Skip link */}
            <motion.div variants={fadeUp} className="text-center mt-6">
              <button
                onClick={() => navigate(`/funnel/${slug}/thank-you${testSuffix}`)}
                className="text-sm text-white/50 hover:text-white/80 font-body transition-colors"
              >
                No thanks, take me to my purchase →
              </button>
            </motion.div>
          </motion.div>
        </div>
      </section>
      {/* Sticky Mobile CTA */}
      {hasDownsellProduct && (
        <FunnelMobileCTA
          label="Get It Now"
          price={formatCents(funnel.downsell_price_cents || 0)}
          onClick={handleBuyDownsell}
        />
      )}
    </>
  );
};

export default FunnelDownsell;
