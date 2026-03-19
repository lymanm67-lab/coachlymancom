import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { CheckCircle, ArrowRight, Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, textReveal } from "@/lib/motion";
import { useFunnel } from "@/hooks/useFunnel";
import FunnelTestMode from "@/components/funnel/FunnelTestMode";
import FunnelStepIndicator from "@/components/funnel/FunnelStepIndicator";
import PostPurchaseChecklist from "@/components/funnel/PostPurchaseChecklist";
import PersonalizedRecommendations from "@/components/funnel/PersonalizedRecommendations";
import PrintableReceipt from "@/components/funnel/PrintableReceipt";

const STARTER_KIT_SLUGS = ["prism-budget"];

const SITE_URL = "https://coachlyman.com";

const FunnelThankYou = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: funnel, isLoading } = useFunnel(slug);

  const name = sessionStorage.getItem("funnel_name") || "";
  const email = sessionStorage.getItem("funnel_email") || "";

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

            <motion.p variants={fadeUp} className="text-muted-foreground font-body mb-6 max-w-lg mx-auto">
              {funnel.thank_you_message || "Your purchase was successful. Check your email for access instructions and next steps."}
            </motion.p>

            {/* Printable Receipt */}
            <motion.div variants={fadeUp} className="mb-8">
              <PrintableReceipt funnel={funnel} name={name} email={email} />
            </motion.div>

            {/* Starter Kit Download for Prism Budget */}
            {STARTER_KIT_SLUGS.includes(slug || "") && (
              <motion.div variants={fadeUp} className="mb-8">
                <Card className="border-accent/30 bg-gradient-to-br from-teal-950/30 to-accent/5">
                  <CardContent className="p-6 text-center">
                    <FileText className="w-10 h-10 text-accent mx-auto mb-3" />
                    <h3 className="font-heading text-xl font-bold mb-2">
                      📋 Your Financial Clarity Starter Kit
                    </h3>
                    <p className="text-muted-foreground font-body text-sm mb-4">
                      Fillable budget templates, subscription audit checklist, and quick-start guide — all in one interactive PDF workbook.
                    </p>
                    <a href="/downloads/Financial-Clarity-Starter-Kit.pdf" download>
                      <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2">
                        <Download className="w-4 h-4" />
                        Download Starter Kit (PDF)
                      </Button>
                    </a>
                    <p className="text-xs text-muted-foreground mt-3 font-body">
                      Fill it in, save it, and revisit monthly. Works in Adobe Reader, Preview, or any PDF viewer.
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Post-Purchase Checklist */}
            <motion.div variants={fadeUp} className="mb-8 text-left">
              <PostPurchaseChecklist funnel={funnel} slug={slug || ""} />
            </motion.div>

            {/* Personalized Recommendations based on quiz segment */}
            <div className="mb-8 text-left">
              <PersonalizedRecommendations />
            </div>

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
