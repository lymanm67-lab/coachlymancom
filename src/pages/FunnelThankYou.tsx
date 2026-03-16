import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { CheckCircle, Download, Users, ArrowRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, textReveal } from "@/lib/motion";
import { useFunnel } from "@/hooks/useFunnel";
import FunnelTestMode from "@/components/funnel/FunnelTestMode";
import FunnelStepIndicator from "@/components/funnel/FunnelStepIndicator";
import PostPurchaseChecklist from "@/components/funnel/PostPurchaseChecklist";

const SITE_URL = "https://coachlyman.com";

const FunnelThankYou = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: funnel, isLoading } = useFunnel(slug);

  const name = sessionStorage.getItem("funnel_name") || "";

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

  const canonicalUrl = `${SITE_URL}/funnel/${slug}/thank-you`;
  const pageTitle = `${funnel.thank_you_headline} | Dr. Lyman Montgomery`;

  return (
    <>
      <FunnelTestMode slug={slug || ""} currentStep="thank-you" />
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={funnel.thank_you_message || "Your purchase was successful. Check your email for access instructions."} />
        <link rel="canonical" href={canonicalUrl} />
        <meta name="robots" content="noindex, nofollow" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:url" content={canonicalUrl} />
      </Helmet>

      <section className="min-h-screen py-16 bg-background">
        <div className="container mx-auto px-4">
          {/* Step Indicator */}
          <FunnelStepIndicator currentStep="thank-you" />

          <motion.div
            variants={staggerContainer(0.12)}
            initial="hidden"
            animate="visible"
            className="max-w-2xl mx-auto text-center"
          >
            {/* Success Icon */}
            <motion.div variants={fadeUp} className="mb-6">
              <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
                <CheckCircle className="w-10 h-10 text-accent" />
              </div>
            </motion.div>

            <motion.h1 variants={textReveal} className="font-heading text-3xl md:text-4xl font-bold mb-3">
              {funnel.thank_you_headline}
            </motion.h1>

            {name && (
              <motion.p variants={fadeUp} className="text-lg text-accent font-semibold font-body mb-2">
                Welcome, {name}! 🎉
              </motion.p>
            )}

            <motion.p variants={fadeUp} className="text-muted-foreground font-body mb-10 max-w-lg mx-auto">
              {funnel.thank_you_message || "Your purchase was successful. Check your email for access instructions and next steps."}
            </motion.p>

            {/* Action Cards */}
            <motion.div variants={staggerContainer(0.1)} className="grid sm:grid-cols-2 gap-4 mb-10">
              {funnel.delivery_url && (
                <motion.div variants={fadeUp}>
                  <a href={funnel.delivery_url} target="_blank" rel="noopener noreferrer">
                    <Card className="h-full hover:border-accent/50 transition-colors cursor-pointer">
                      <CardContent className="p-6 flex flex-col items-center">
                        <Download className="w-8 h-8 text-accent mb-3" />
                        <h3 className="font-heading font-bold mb-1">Access Your Purchase</h3>
                        <p className="text-xs text-muted-foreground font-body">Download or access your content now</p>
                      </CardContent>
                    </Card>
                  </a>
                </motion.div>
              )}
              <motion.div variants={fadeUp}>
                <Link to="/join">
                  <Card className="h-full hover:border-accent/50 transition-colors cursor-pointer">
                    <CardContent className="p-6 flex flex-col items-center">
                      <Users className="w-8 h-8 text-accent mb-3" />
                      <h3 className="font-heading font-bold mb-1">Join the Community</h3>
                      <p className="text-xs text-muted-foreground font-body">Connect with other leaders</p>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            </motion.div>

            {/* Free App Trial CTA */}
            <motion.div variants={fadeUp}>
              <Card className="border-accent/30 bg-gradient-to-br from-card to-accent/5">
                <CardContent className="p-6">
                  <h3 className="font-heading text-xl font-bold mb-2">
                    🎁 You've Unlocked a FREE 30-Day Trial
                  </h3>
                  <p className="text-muted-foreground font-body text-sm mb-4">
                    As a thank you for your purchase, you get complimentary access to our premium leadership tools.
                  </p>
                  <Link to="/network/membership">
                    <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                      Activate Your Free Trial
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>

            {/* Back to site */}
            <motion.div variants={fadeUp} className="mt-8">
              <Link to="/" className="text-sm text-muted-foreground hover:text-accent font-body">
                ← Back to CoachLyman.com
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </>
  );
};

export default FunnelThankYou;
