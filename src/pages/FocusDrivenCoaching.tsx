import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import EcosystemBanner from "@/components/EcosystemBanner";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Target, CheckCircle, Calendar, ArrowRight, Heart, Shield, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import heroCoach from "@/assets/hero-coach.jpg";
import drLymanHeadshot from "@/assets/dr-lyman-headshot.png";
import heroBackground from "@/assets/hero-background.jpg";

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
        <meta name="description" content="Focused Driven Coaching helps high capacity leaders gain mental clarity, discipline, and direction. Personalized coaching by Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://coachlyman.com/focus-driven-coaching" />
        <meta property="og:title" content="Focused Driven Coaching | Personal Clarity and Leadership Alignment" />
        <meta property="og:description" content="Coaching frameworks that help leaders cut through distractions and align daily decisions with their deepest values." />
        <meta property="og:url" content="https://coachlyman.com/focus-driven-coaching" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Focused Driven Coaching | Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="Sharpen your focus, boost productivity, and build sustainable leadership habits." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Focused Driven Coaching",
          provider: { "@type": "Person", name: "Dr. Lyman A. Montgomery", url: "https://coachlyman.com" },
          url: "https://coachlyman.com/focus-driven-coaching"
        })}</script>
      </Helmet>
      <Header />
      <EcosystemBanner currentPage="coaching" />
      
      {/* Hero — bold dark asymmetric */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroCoach} alt="" className="w-full h-full object-cover" fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground via-foreground/90 to-foreground/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground via-transparent to-foreground/30" />
        </div>
        <div className="absolute bottom-0 left-0 w-full h-32 bg-background clip-diagonal-top" />

        <div className="container mx-auto px-4 relative z-10 py-24">
          <motion.div
            className="max-w-3xl"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-energy/20 border border-energy/30 text-energy text-sm font-semibold mb-6">
              <Target className="w-4 h-4" />
              Personal Clarity · Leadership Alignment
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight text-background">
              Focused Driven{" "}
              <span className="text-gradient">Coaching</span>
            </h1>

            <p className="text-lg md:text-xl text-background/70 max-w-2xl mb-8 leading-relaxed">
              Take control of your life with personalized coaching designed to sharpen your focus, 
              boost productivity, and create sustainable habits that lead to real transformation.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground text-lg px-8 py-6 w-full shadow-[var(--shadow-glow)]">
                  <Calendar className="w-5 h-5 mr-2" />
                  Schedule Your Clarity Call
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </a>
              <a href="https://www.focusosapp.com" target="_blank" rel="noopener noreferrer">
                <Button size="lg" variant="outline" className="border-background/30 text-background hover:bg-background/10 text-lg px-8 py-6 w-full">
                  <Zap className="w-5 h-5 mr-2" />
                  FocusOS App
                </Button>
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* What You'll Achieve */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-secondary mb-4">
                Results That Matter
              </span>
              <h2 className="text-3xl md:text-5xl font-bold">What You Will Achieve</h2>
            </div>
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 grid md:grid-cols-2 gap-5">
                {benefits.map((benefit, index) => (
                  <motion.div
                    key={index}
                    className="flex items-start gap-4 p-5 rounded-2xl border-2 border-border bg-card hover:border-primary/30 transition-all hover:shadow-[var(--shadow-elegant)]"
                    initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08 }}
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-energy to-energy/70 flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="w-4 h-4 text-energy-foreground" />
                    </div>
                    <span className="font-medium">{benefit}</span>
                  </motion.div>
                ))}
              </div>
              <div className="hidden lg:block">
                <div className="rounded-2xl overflow-hidden border-2 border-primary/20 shadow-[var(--shadow-dramatic)] sticky top-24 border-gradient">
                  <img src={drLymanHeadshot} alt="Dr. Lyman A. Montgomery" className="w-full h-auto object-cover" loading="lazy" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Who This Is For */}
      <section className="py-24 bg-dark-section relative overflow-hidden noise-overlay">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-energy mb-4">
                Is This You?
              </span>
              <h2 className="text-3xl md:text-5xl font-bold text-dark-section-foreground">Is This For You?</h2>
              <p className="text-dark-section-foreground/50 mt-4 max-w-2xl mx-auto leading-relaxed">
                Focused Driven Coaching is designed for professionals and leaders who are ready to stop surviving and start thriving.
              </p>
            </div>
            
            <motion.div
              className="bg-dark-section-foreground/5 border-2 border-primary/20 rounded-2xl p-8"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <p className="text-lg font-bold mb-6 text-dark-section-foreground">This coaching is perfect for you if:</p>
              <ul className="space-y-4">
                {[
                  "Life feels scattered and you need to reset",
                  "You are a high performer who wants to achieve more with less stress",
                  "You want biblical, practical, and operational clarity, not just hype",
                  "You are ready to take action once you know what to do next",
                ].map((item, i) => (
                  <motion.li
                    key={i}
                    className="flex items-start gap-4"
                    initial={{ opacity: 0, x: -15 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-secondary to-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                      <ArrowRight className="w-3 h-3 text-primary-foreground" />
                    </div>
                    <span className="text-dark-section-foreground/70">{item}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Ecosystem Cross-Reference */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-muted/50 to-energy/5" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            className="max-w-4xl mx-auto text-center space-y-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-energy mb-2">
              The Bigger Picture
            </span>
            <h3 className="font-heading text-2xl md:text-4xl font-bold">
              Coaching is one part of a larger leadership ecosystem
            </h3>
            <p className="text-muted-foreground font-body text-lg max-w-2xl mx-auto leading-relaxed">
              Focused Driven Coaching helps you gain personal clarity. Explore the other pathways Dr. Lyman has built for identity integration and operational excellence.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link to="/sacred-greeks">
                <Button variant="outline" size="lg" className="w-full sm:w-auto border-2 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all">
                  <Heart className="w-5 h-5 mr-2" />
                  Explore Sacred Greeks
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to="/focused-driven-compliance">
                <Button variant="outline" size="lg" className="w-full sm:w-auto border-2 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all">
                  <Shield className="w-5 h-5 mr-2" />
                  Explore FocusOS and Compliance
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
            <Link to="/">
              <Button variant="ghost" size="lg" className="text-secondary hover:text-secondary">
                View the Full Ecosystem
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-28 overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroBackground} alt="" className="w-full h-full object-cover" loading="lazy" />
          <div className="absolute inset-0 bg-foreground/90" />
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-background">
              Ready to Master Your Focus?
            </h2>
            <p className="text-xl text-background/60 mb-10 max-w-2xl mx-auto leading-relaxed">
              Schedule a free clarity call and discover how focused coaching can transform your life and leadership.
            </p>
            <a href="https://www.focusosapp.com" target="_blank" rel="noopener noreferrer">
              <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground text-lg px-8 py-6 shadow-[var(--shadow-glow)]">
                <Calendar className="w-5 h-5 mr-2" />
                Book Your Free Consultation
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </a>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default FocusDrivenCoaching;
