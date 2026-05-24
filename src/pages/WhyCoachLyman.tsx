import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import { lazy } from "react";
import LazySection from "@/components/LazySection";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check, X, Star, Shield, Zap, Users, BookOpen, Brain, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";
import ScrollReveal from "@/components/ScrollReveal";

const Footer = lazy(() => import("@/components/Footer"));

const competitors = [
  { name: "Coach Lyman", highlight: true },
  { name: "Generic Coaching Platform", highlight: false },
  { name: "Enterprise SaaS", highlight: false },
  { name: "Celebrity Coach", highlight: false },
];

const features = [
  { feature: "1-on-1 Personalized Coaching", values: [true, false, true, false] },
  { feature: "Compliance Consulting (DODD/HCBS)", values: [true, false, false, false] },
  { feature: "Faith-Based Leadership Track", values: [true, false, false, false] },
  { feature: "Proprietary AI Workers (Clarity Suite)", values: [true, false, true, false] },
  { feature: "15+ Coaching Frameworks", values: [true, false, false, true] },
  { feature: "FocusOS Platform Access", values: [true, false, false, false] },
  { feature: "Transparent Pricing", values: [true, false, false, false] },
  { feature: "Books & Content Library", values: [true, false, false, true] },
  { feature: "ROI Calculator", values: [true, false, true, false] },
  { feature: "Community & Network Access", values: [true, true, true, true] },
  { feature: "Sacred Greeks (Faith + Greek Life)", values: [true, false, false, false] },
  { feature: "Six Sigma Methodology", values: [true, false, false, false] },
];

const differentiators = [
  {
    icon: Brain,
    title: "The I WILL™ Framework",
    description: "Our proprietary methodology transforms 'I CAN'T' into 'I WILL' through systematic belief restructuring — no competitor offers this depth of original IP."
  },
  {
    icon: Shield,
    title: "Coaching + Compliance",
    description: "We're the only platform that combines executive coaching with DODD/HCBS compliance consulting — covering your growth AND your regulatory requirements."
  },
  {
    icon: Zap,
    title: "AI-Powered Clarity Suite",
    description: "Six specialized AI workers (Clarity, Maven, Mirror, Forge, Story, Shield) provide 24/7 coaching support between sessions."
  },
  {
    icon: BookOpen,
    title: "Published Author & Researcher",
    description: "Dr. Lyman's PhD research on employee engagement and published books back every framework with academic rigor — not just motivational platitudes."
  },
  {
    icon: Users,
    title: "Niche Expertise",
    description: "Sacred Greeks, agency owners, DODD providers — we serve specific communities deeply rather than being everything to everyone."
  },
  {
    icon: Star,
    title: "Transparent Investment",
    description: "Clear pricing, public price sheet, ROI calculator — know exactly what you're getting. No hidden fees, no bait-and-switch."
  },
];

const WhyCoachLyman = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Why Choose Coach Lyman | Executive Coaching with Six Sigma & Compliance</title>
      <meta name="description" content="Why founders choose Coach Lyman over generic coaching platforms: executive coaching, DODD compliance, Six Sigma frameworks, and faith-based leadership in one practice." />
      <link rel="canonical" href="https://www.coachlyman.com/why-coach-lyman" />
      <meta property="og:title" content="Why Choose Coach Lyman | Executive Coaching with Six Sigma & Compliance" />
      <meta property="og:description" content="Compare Coach Lyman to generic coaching platforms, enterprise SaaS, and celebrity coaches." />
      <meta property="og:url" content="https://www.coachlyman.com/why-coach-lyman" />
      <meta property="og:type" content="website" />
    </Helmet>
    <Header />

    {/* Hero */}
    <section className="py-16 md:py-24 bg-dark-section relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-accent rounded-full blur-[120px]" />
      </div>
      <div className="container mx-auto px-4 relative z-10">
        <motion.div variants={staggerContainer(0.1)} initial="hidden" animate="visible" className="max-w-3xl mx-auto text-center space-y-6">
          <motion.p variants={fadeUp} className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body">Why Choose Us</motion.p>
          <motion.h1 variants={fadeUp} className="font-heading text-3xl md:text-5xl font-bold text-dark-section-foreground leading-tight">
            Why Founders Choose Coach Lyman Over Generic Coaching Platforms
          </motion.h1>
          <motion.p variants={fadeUp} className="font-body text-dark-section-foreground/70 text-base md:text-lg max-w-xl mx-auto">
            Compare Coach Lyman against generic platforms, enterprise solutions, and celebrity coaches to see why leaders choose us.
          </motion.p>
        </motion.div>
      </div>
    </section>

    {/* Comparison Table */}
    <section className="py-16 md:py-20 bg-background">
      <div className="container mx-auto px-4">
        <ScrollReveal>
          <div className="max-w-5xl mx-auto overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="text-left py-4 px-4 font-body text-sm text-muted-foreground font-semibold">Feature</th>
                  {competitors.map((c) => (
                    <th key={c.name} className={`py-4 px-4 text-center font-heading text-sm font-bold ${c.highlight ? "text-accent bg-accent/5 rounded-t-xl" : "text-foreground/70"}`}>
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {features.map(({ feature, values }) => (
                  <tr key={feature} className="border-t border-border/30">
                    <td className="py-3 px-4 font-body text-sm text-foreground">{feature}</td>
                    {values.map((val, i) => (
                      <td key={i} className={`py-3 px-4 text-center ${competitors[i].highlight ? "bg-accent/5" : ""}`}>
                        {val ? <Check className="w-5 h-5 text-accent mx-auto" /> : <X className="w-4 h-4 text-muted-foreground/40 mx-auto" />}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ScrollReveal>
      </div>
    </section>

    {/* Differentiators */}
    <section className="py-16 md:py-24 bg-muted/20">
      <div className="container mx-auto px-4">
        <motion.div variants={staggerContainer(0.08)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-5xl mx-auto space-y-10">
          <div className="text-center space-y-4">
            <motion.h2 variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-foreground">What Sets Us Apart</motion.h2>
          </div>
          <motion.div variants={fadeUp} className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {differentiators.map(({ icon: Icon, title, description }) => (
              <div key={title} className="p-6 rounded-2xl bg-background border border-border/50 space-y-3 hover:border-accent/30 transition-colors">
                <Icon className="w-8 h-8 text-accent" />
                <h3 className="font-heading text-lg font-bold text-foreground">{title}</h3>
                <p className="font-body text-sm text-muted-foreground leading-relaxed">{description}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>

    {/* CTA */}
    <section className="py-16 md:py-20 bg-dark-section">
      <div className="container mx-auto px-4 text-center space-y-6">
        <h2 className="font-heading text-3xl md:text-4xl font-bold text-dark-section-foreground">Ready to Experience the Difference?</h2>
        <p className="font-body text-dark-section-foreground/70 max-w-lg mx-auto">Start with a free assessment and discover which pathway is right for you.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
          <Link to="/quizzes">
            <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-8 py-6">
              Find Your Path <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
          <Link to="/strategy-call">
            <Button size="lg" variant="outline" className="border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10 px-8 py-6">
              <Calendar className="mr-2 w-5 h-5" /> Book a Call
            </Button>
          </Link>
        </div>
      </div>
    </section>

    <LazySection minHeight="200px"><Footer /></LazySection>
  </div>
);

export default WhyCoachLyman;
