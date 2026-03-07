import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import EcosystemBanner from "@/components/EcosystemBanner";
import Breadcrumbs from "@/components/Breadcrumbs";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Target, CheckCircle, Calendar, ArrowRight, Heart, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, textReveal, lineGrow, buttonSpring, scaleIn } from "@/lib/motion";
import ScrollReveal from "@/components/ScrollReveal";
import AnimatedCounter from "@/components/AnimatedCounter";
import heroCoach from "@/assets/dr-lyman-coaching-hero.png";
import drLymanHeadshot from "@/assets/dr-lyman-author.jpg";
import CoachingTestimonials from "@/components/coaching/CoachingTestimonials";
import IWillFramework from "@/components/coaching/IWillFramework";
import CoachingPillars from "@/components/coaching/CoachingPillars";
import CoachingServices from "@/components/coaching/CoachingServices";

const MotionButton = motion.create(Button);

const benefits = [
  "Cut through distractions and choose what really matters",
  "Protect your focus and follow through on priorities",
  "Align daily decisions with your deepest values",
  "Build sustainable habits that drive real transformation",
  "Walk into every room with calm confidence",
  "Reset, rebuild, and reclaim your purpose",
];

const FocusDrivenCoaching = () => {
  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Focused Driven Coaching | Clarity, Discipline, Purpose | Dr. Lyman Montgomery</title>
        <meta name="description" content="Focused Driven Coaching helps high capacity leaders gain mental clarity, discipline, and direction. Personalized coaching by Dr. Lyman Montgomery. Visit focusosapp.com." />
        <link rel="canonical" href="https://www.coachlyman.com/focus-driven-coaching" />
        <meta property="og:title" content="Focused Driven Coaching | Personal Clarity and Leadership Alignment" />
        <meta property="og:description" content="Coaching frameworks that help leaders cut through distractions and align daily decisions with their deepest values. Explore the FocusOS App at focusosapp.com." />
        <meta property="og:url" content="https://www.coachlyman.com/focus-driven-coaching" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Focused Driven Coaching | Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="Sharpen your focus, boost productivity, and build sustainable leadership habits. Explore the FocusOS App at focusosapp.com." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Focused Driven Coaching",
          provider: {
            "@type": "Person",
            name: "Dr. Lyman A. Montgomery",
            url: "https://coachlyman.com",
            sameAs: [
              "https://journalofcyberpolicy.com/dr-lyman-montgomery-introduces-clear-framework-for-high-achieving-professionals/",
              "https://www.pipelineology.com/e4/",
              "https://www.trainhrlearning.com/control/speakerprofile?speaker_id=38850",
              "https://gcplearning.com/control/speakerprofile?speaker_id=62344"
            ]
          },
          url: "https://www.coachlyman.com/focus-driven-coaching"
        })}</script>
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "Focused Driven Coaching" }]} />
      <EcosystemBanner currentPage="coaching" />
      
      {/* Hero — split layout */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0d1321] via-[#131b2e] to-[#17203a]">
        {/* Subtle background accents */}
        <div className="absolute top-20 right-[20%] w-96 h-96 bg-accent/[0.06] rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-[10%] w-72 h-72 bg-secondary/[0.05] rounded-full blur-3xl" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center min-h-[75vh] py-16 lg:py-8">
            {/* Text content */}
            <motion.div
              variants={staggerContainer(0.1)}
              initial="hidden"
              animate="visible"
              className="order-2 lg:order-1 text-center lg:text-left"
            >
              <motion.div variants={scaleIn} className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center mx-auto lg:mx-0 mb-6">
                <Target className="w-7 h-7 text-accent-foreground" />
              </motion.div>
              <motion.h1 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold mb-5 text-dark-section-foreground leading-tight">
                Focused Driven{" "}
                <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">Coaching</span>
              </motion.h1>
              <motion.p variants={fadeUp} className="text-xl md:text-2xl text-accent font-medium mb-4 font-heading">
                Personal Clarity and Leadership Alignment
              </motion.p>
              <motion.p variants={fadeUp} className="font-body text-lg text-dark-section-foreground/70 max-w-xl mx-auto lg:mx-0 mb-8">
                Take control of your life with personalized coaching designed to sharpen your focus, 
                boost productivity, and create sustainable habits that lead to real transformation.
              </motion.p>
              <motion.div variants={staggerContainer(0.08)} className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <motion.div variants={fadeUp}>
                  <a href="https://www.focusosapp.com" target="_blank" rel="noopener noreferrer">
                    <MotionButton size="lg" {...buttonSpring} className="btn-premium w-full">
                      <Calendar className="w-5 h-5 mr-2" />
                      Schedule Your Clarity Call
                    </MotionButton>
                  </a>
                </motion.div>
                <motion.div variants={fadeUp}>
                  <a href="https://www.focusosapp.com" target="_blank" rel="noopener noreferrer">
                    <MotionButton size="lg" variant="outline" {...buttonSpring} className="w-full border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10">
                      Clarity App
                    </MotionButton>
                  </a>
                </motion.div>
              </motion.div>
            </motion.div>

            {/* Image */}
            <motion.div
              initial={{ opacity: 0, x: 40, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.3 }}
              className="order-1 lg:order-2 flex justify-center"
            >
              <div className="relative">
                <div className="absolute -inset-3 rounded-3xl bg-gradient-to-br from-accent/20 to-secondary/20 blur-2xl" />
                <img
                  src={heroCoach}
                  alt="Dr. Lyman A. Montgomery"
                  className="relative rounded-2xl border-2 border-white/10 shadow-2xl w-full max-w-md lg:max-w-lg object-cover object-top aspect-[3/4]"
                  fetchPriority="high"
                  width={600}
                  height={800}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats — warm accent band */}
      <section className="py-12 border-y border-accent/30 bg-gradient-to-r from-accent/15 via-secondary/10 to-accent/15">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-3 gap-8 max-w-3xl mx-auto">
            <AnimatedCounter target={90} suffix="-Day" label="Sprint Programs" />
            <AnimatedCounter target={100} suffix="%" label="Virtual Access" />
            <AnimatedCounter target={6} suffix=" Pillars" label="Of Transformation" />
          </div>
        </div>
      </section>

      {/* What You'll Achieve — warm light */}
      <section className="py-20 bg-gradient-to-b from-accent/[0.04] via-background to-accent/[0.06]">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <ScrollReveal>
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-center mb-12">
                What You Will Achieve
              </h2>
            </ScrollReveal>
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 grid md:grid-cols-2 gap-4">
                {benefits.map((benefit, index) => (
                  <ScrollReveal key={index} delay={index * 0.06}>
                    <Card className="border-2 hover:border-accent/30 transition-all card-elevated h-full">
                      <CardContent className="flex items-start gap-3 p-4">
                        <CheckCircle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                        <span className="font-body">{benefit}</span>
                      </CardContent>
                    </Card>
                  </ScrollReveal>
                ))}
              </div>
              <div className="hidden lg:block">
                <ScrollReveal direction="right">
                  <div className="rounded-2xl overflow-hidden border-2 border-accent/20 shadow-lg sticky top-24">
                    <img
                      src={drLymanHeadshot}
                      alt="Dr. Lyman A. Montgomery"
                      className="w-full h-auto object-cover"
                      loading="lazy"
                      width={600}
                      height={600}
                    />
                  </div>
                </ScrollReveal>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Who This Is For — dark navy */}
      <section className="py-20 relative overflow-hidden bg-gradient-to-br from-[hsl(225,30%,12%)] via-[hsl(225,25%,16%)] to-[hsl(225,20%,14%)]">
        <div className="absolute top-10 right-[10%] w-64 h-64 bg-accent/[0.06] rounded-full blur-3xl" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto">
            <ScrollReveal>
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-center mb-6 text-dark-section-foreground">
                Is This For You?
              </h2>
              <p className="font-body text-center text-dark-section-foreground/60 mb-12 max-w-2xl mx-auto">
                Focused Driven Coaching is designed for professionals and leaders who are ready to stop surviving and start thriving.
              </p>
            </ScrollReveal>
            
            <ScrollReveal delay={0.1}>
              <div className="bg-white/[0.05] backdrop-blur-sm rounded-2xl p-8 border border-accent/20">
                <p className="font-body text-lg mb-4 text-dark-section-foreground">This coaching is perfect for you if:</p>
                <ul className="space-y-3">
                  {[
                    "Life feels scattered and you need to reset",
                    "You are a high performer who wants to achieve more with less stress",
                    "You want biblical, practical, and operational clarity, not just hype",
                    "You are ready to take action once you know what to do next",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3 font-body text-dark-section-foreground/80">
                      <ArrowRight className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Clarity → Agency → Influence Pillars */}
      <CoachingPillars />

      {/* From I CAN'T to I WILL Framework */}
      <IWillFramework />

      {/* Coaching Services Breakdown */}
      <CoachingServices />

      {/* Testimonials */}
      <CoachingTestimonials />

      {/* Ecosystem Cross-Reference — warm light */}
      <section className="py-16 bg-gradient-to-b from-accent/[0.04] via-background to-accent/[0.06]">
        <div className="container mx-auto px-4">
          <ScrollReveal>
            <div className="max-w-4xl mx-auto text-center space-y-6">
              <h3 className="font-heading text-2xl md:text-3xl font-bold">
                Coaching is one part of a larger leadership ecosystem
              </h3>
              <p className="text-muted-foreground font-body text-lg max-w-2xl mx-auto">
                Focused Driven Coaching helps you gain personal clarity. Explore the other pathways Dr. Lyman has built for identity integration and operational excellence.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
                <Link to="/sacred-greeks">
                  <MotionButton variant="outline" size="lg" {...buttonSpring} className="w-full sm:w-auto">
                    <Heart className="w-5 h-5 mr-2" />
                    Explore Sacred Greeks
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </MotionButton>
                </Link>
                <Link to="/focused-driven-compliance">
                  <MotionButton variant="outline" size="lg" {...buttonSpring} className="w-full sm:w-auto">
                    <Shield className="w-5 h-5 mr-2" />
                    Explore FocusOS and Compliance
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </MotionButton>
                </Link>
              </div>
              <Link to="/">
                <Button variant="ghost" size="lg" className="text-accent">
                  View the Full Ecosystem
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-20 overflow-hidden section-glow">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(225,30%,12%)] via-[hsl(225,25%,16%)] to-[hsl(26,65%,20%)]" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <ScrollReveal>
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4 text-dark-section-foreground">
              Ready to Master Your Focus?
            </h2>
            <p className="font-body text-xl text-dark-section-foreground/80 mb-8 max-w-2xl mx-auto">
              Schedule a free clarity call and discover how focused coaching can transform your life and leadership.
            </p>
            <a href="https://www.focusosapp.com" target="_blank" rel="noopener noreferrer">
              <MotionButton size="lg" {...buttonSpring} className="bg-secondary hover:bg-secondary/90 text-secondary-foreground">
                <Calendar className="w-5 h-5 mr-2" />
                Book Your Free Consultation
              </MotionButton>
            </a>
          </ScrollReveal>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default FocusDrivenCoaching;
