import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Check, Shield, Star, Award, BookOpen, Users, Calendar, Target, Zap, Clock, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer, textReveal, lineGrow } from "@/lib/motion";
import AsSeenIn from "@/components/AsSeenIn";

const SITE_URL = "https://coachlyman.com";

const VALUE_STACK = [
  { name: "Compliance System Implementation", value: "$4,500", desc: "Full audit of current systems with custom implementation roadmap" },
  { name: "Operational Process Redesign", value: "$3,500", desc: "Streamline workflows, documentation, and reporting processes" },
  { name: "Leadership Development Coaching", value: "$2,500", desc: "Monthly 1-on-1 executive coaching sessions" },
  { name: "Policy & Documentation Frameworks", value: "$2,000", desc: "Complete policy library aligned with current DODD code" },
  { name: "Staff Training System Design", value: "$2,500", desc: "Certification tracking, competency assessments, and in-service curricula" },
  { name: "Strategic Growth Planning", value: "$3,000", desc: "Revenue diversification, referral strategies, and expansion planning" },
];

const FIVE_SYSTEMS = [
  { name: "Structure", icon: Target, desc: "Organizational design that supports compliance and growth" },
  { name: "Systems", icon: Zap, desc: "Operational processes that run without constant oversight" },
  { name: "Strategies", icon: TrendingUp, desc: "Data-driven approaches to quality and revenue optimization" },
  { name: "Simplicity", icon: Clock, desc: "Elimination of complexity that creates compliance gaps" },
  { name: "Sustainability", icon: Shield, desc: "Long-term frameworks that scale with your agency" },
];

const TESTIMONIALS = [
  { name: "Michelle R.", role: "Agency Owner, Columbus OH", quote: "Before working with Dr. Montgomery, we had three citations in one year. After implementing his systems, we passed our next survey with zero deficiencies." },
  { name: "David T.", role: "Executive Director, Dayton OH", quote: "The compliance framework gave us structure we never had. Our staff retention improved by 40% and billing accuracy went from 82% to 97%." },
  { name: "Sandra K.", role: "Program Director, Cincinnati OH", quote: "Dr. Montgomery doesn't just teach compliance — he transforms how you think about running an agency. Our operational efficiency increased dramatically." },
];

const ComplianceAccelerator = () => {
  const navigate = useNavigate();
  const totalValue = 18000;
  const investmentLow = 3000;
  const investmentHigh = 5000;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Focused Driven Compliance Accelerator",
    description: "6-month consulting program for DODD provider agencies to implement compliance systems and achieve operational excellence.",
    provider: { "@type": "Person", name: "Dr. Lyman A. Montgomery III" },
    areaServed: "United States",
    offers: {
      "@type": "Offer",
      price: "3000",
      priceCurrency: "USD",
      priceSpecification: { "@type": "UnitPriceSpecification", price: "3000", priceCurrency: "USD", unitText: "MONTH", referenceQuantity: { "@type": "QuantitativeValue", value: "6" } },
    },
  };

  return (
    <>
      <Helmet>
        <title>Focused Driven Compliance Accelerator — DODD Consulting | Coach Lyman</title>
        <meta name="description" content="6-month consulting program for DODD provider agencies. Implement compliance systems, achieve operational excellence, and pass surveys with confidence. $3,000-$5,000/month." />
        <link rel="canonical" href={`${SITE_URL}/compliance-accelerator`} />
        <meta property="og:title" content="Focused Driven Compliance Accelerator — DODD Consulting" />
        <meta property="og:description" content="Transform your DODD agency operations with expert compliance consulting from Dr. Lyman Montgomery." />
        <meta property="og:url" content={`${SITE_URL}/compliance-accelerator`} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      {/* Hero */}
      <section className="relative min-h-[85vh] flex items-center" style={{ background: "linear-gradient(135deg, hsl(215 40% 10%), hsl(215 50% 6%))" }}>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,hsl(45_80%_50%/0.08),transparent_70%)]" />
        <div className="container mx-auto px-4 py-20 relative z-10">
          <motion.div variants={staggerContainer(0.12)} initial="hidden" animate="visible" className="max-w-4xl mx-auto text-center">
            <motion.div variants={fadeUp}>
              <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 mb-6 text-sm px-4 py-1.5">
                APPLICATION-ONLY CONSULTING PROGRAM
              </Badge>
            </motion.div>
            <motion.div variants={lineGrow} className="w-12 h-1 bg-amber-500 mx-auto mb-6 rounded-full" />
            <motion.h1 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
              Focused Driven<br />
              <span className="bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent">Compliance Accelerator</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="text-xl text-white/70 font-body mb-4 max-w-2xl mx-auto">
              The 6-month consulting program that transforms DODD provider agencies from citation-prone to survey-ready.
            </motion.p>
            <motion.p variants={fadeUp} className="text-white/50 font-body mb-10 max-w-xl mx-auto">
              Built on the proprietary 5 Systems Framework™ by Dr. Lyman A. Montgomery III — Master Six Sigma Black Belt and compliance consultant to provider agencies nationwide.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                onClick={() => navigate("/apply")}
                size="lg"
                className="h-14 px-10 text-lg font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-lg"
              >
                Apply Now <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button
                onClick={() => navigate("/compliance-scorecard")}
                variant="outline"
                size="lg"
                className="h-14 px-8 border-white/20 text-white hover:bg-white/10"
              >
                <Shield className="w-5 h-5 mr-2" />
                Take the Free Scorecard First
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Problem → Agitation */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-3xl mx-auto text-center">
            <motion.h2 variants={textReveal} className="font-heading text-3xl md:text-4xl font-bold mb-6">
              The Compliance Crisis Facing Provider Agencies
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground font-body text-lg mb-10">
              Every year, hundreds of DODD provider agencies receive citations, corrective action plans, and sanctions — not because they lack caring staff, but because they lack operational systems.
            </motion.p>
            <motion.div variants={staggerContainer(0.08)} className="grid md:grid-cols-2 gap-4 text-left">
              {[
                "Documentation gaps that trigger audit findings",
                "Staff training certifications expiring without notice",
                "Billing errors and EVV inaccuracies causing claim denials",
                "Policy manuals that haven't been updated in years",
                "Incident reporting failures creating regulatory exposure",
                "No internal audit process to catch issues before DODD does",
              ].map((item) => (
                <motion.div key={item} variants={fadeUp} className="flex items-start gap-3 p-3 rounded-lg bg-destructive/5 border border-destructive/10">
                  <div className="w-2 h-2 rounded-full bg-destructive mt-2 flex-shrink-0" />
                  <span className="text-sm font-body">{item}</span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 5 Systems Framework */}
      <section className="py-20" style={{ background: "var(--gradient-subtle)" }}>
        <div className="container mx-auto px-4">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-4xl mx-auto">
            <motion.div variants={fadeUp} className="text-center mb-12">
              <Badge className="bg-accent/10 text-accent border-accent/30 mb-4">THE FRAMEWORK</Badge>
              <h2 className="font-heading text-3xl md:text-4xl font-bold mb-3">The 5 Systems of Operational Excellence™</h2>
              <p className="text-muted-foreground font-body max-w-xl mx-auto">
                The proprietary framework Dr. Montgomery uses to transform provider agencies from reactive firefighting to proactive operational excellence.
              </p>
            </motion.div>
            <motion.div variants={staggerContainer(0.08)} className="grid md:grid-cols-5 gap-4">
              {FIVE_SYSTEMS.map((sys, i) => (
                <motion.div key={sys.name} variants={fadeUp}>
                  <Card className="h-full text-center hover:border-accent/30 transition-colors">
                    <CardContent className="p-5">
                      <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-3">
                        <sys.icon className="w-6 h-6 text-accent" />
                      </div>
                      <div className="text-xs font-bold text-accent mb-1 font-body">SYSTEM {i + 1}</div>
                      <h3 className="font-heading font-bold mb-2">{sys.name}</h3>
                      <p className="text-xs text-muted-foreground font-body">{sys.desc}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Value Stack */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-3xl mx-auto">
            <motion.div variants={fadeUp} className="text-center mb-12">
              <h2 className="font-heading text-3xl md:text-4xl font-bold mb-3">What's Included</h2>
              <p className="text-muted-foreground font-body">Everything you need to transform your agency's operations in 6 months.</p>
            </motion.div>
            <div className="space-y-3">
              {VALUE_STACK.map((item) => (
                <motion.div key={item.name} variants={fadeUp}>
                  <Card className="hover:border-accent/20 transition-colors">
                    <CardContent className="p-5 flex items-center gap-4">
                      <Check className="w-6 h-6 text-accent flex-shrink-0" />
                      <div className="flex-1">
                        <h4 className="font-heading font-bold text-sm">{item.name}</h4>
                        <p className="text-xs text-muted-foreground font-body">{item.desc}</p>
                      </div>
                      <span className="text-sm font-bold text-muted-foreground font-body">{item.value} value</span>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Pricing */}
            <motion.div variants={fadeUp} className="mt-10">
              <Card className="border-accent/40 shadow-xl overflow-hidden">
                <div className="bg-accent/10 border-b border-accent/20 px-6 py-3 text-center">
                  <span className="text-xs font-semibold text-accent font-body uppercase tracking-wider">PROGRAM INVESTMENT</span>
                </div>
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground font-body mb-2">
                    <span className="line-through text-lg">${totalValue.toLocaleString()} total value</span>
                  </p>
                  <div className="flex items-baseline justify-center gap-1 mb-1">
                    <span className="font-heading text-5xl font-bold text-accent">${investmentLow.toLocaleString()}</span>
                    <span className="text-muted-foreground font-body">—</span>
                    <span className="font-heading text-5xl font-bold text-accent">${investmentHigh.toLocaleString()}</span>
                  </div>
                  <p className="text-muted-foreground font-body mb-6">per month • 6-month program</p>

                  <div className="space-y-2 mb-8 max-w-sm mx-auto text-left">
                    {[
                      "Implementation support guarantee",
                      "Extended coaching if milestones aren't met",
                      "Access to FocusOS platform during engagement",
                      "Direct access to Dr. Montgomery",
                    ].map((item) => (
                      <div key={item} className="flex items-center gap-2 text-sm font-body">
                        <Shield className="w-4 h-4 text-accent flex-shrink-0" />
                        {item}
                      </div>
                    ))}
                  </div>

                  <Button
                    onClick={() => navigate("/apply")}
                    size="lg"
                    className="h-14 px-10 text-lg font-bold bg-amber-500 hover:bg-amber-600 text-white shadow-lg"
                  >
                    Apply for the Accelerator <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                  <p className="text-xs text-muted-foreground mt-3 font-body">Application required • Limited to 10 agencies per cohort</p>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20" style={{ background: "var(--gradient-subtle)" }}>
        <div className="container mx-auto px-4">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-4xl mx-auto">
            <motion.div variants={fadeUp} className="text-center mb-10">
              <h2 className="font-heading text-3xl font-bold mb-2">Agency Owner Success Stories</h2>
            </motion.div>
            <div className="grid md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((t) => (
                <motion.div key={t.name} variants={fadeUp}>
                  <Card className="h-full">
                    <CardContent className="p-6">
                      <div className="flex gap-1 mb-3">
                        {[1, 2, 3, 4, 5].map((s) => <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
                      </div>
                      <p className="text-sm font-body text-muted-foreground mb-4 italic">"{t.quote}"</p>
                      <p className="font-heading font-bold text-sm">{t.name}</p>
                      <p className="text-xs text-muted-foreground font-body">{t.role}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Authority Bridge */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-4xl mx-auto">
            <motion.div variants={fadeUp} className="text-center mb-10">
              <h2 className="font-heading text-3xl font-bold mb-2">Your Consultant</h2>
            </motion.div>
            <motion.div variants={fadeUp}>
              <Card className="overflow-hidden">
                <CardContent className="p-8 md:flex gap-8 items-start">
                  <div className="flex-1">
                    <h3 className="font-heading text-2xl font-bold mb-2">Dr. Lyman A. Montgomery III</h3>
                    <p className="text-accent font-body font-semibold text-sm mb-4">Master Six Sigma Black Belt • DODD Compliance Authority</p>
                    <p className="text-muted-foreground font-body text-sm mb-4">
                      Dr. Montgomery has spent over two decades transforming organizations through operational excellence and leadership development.
                      His work with DODD provider agencies combines Six Sigma methodology with deep compliance expertise to create sustainable operational systems.
                    </p>
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      {[
                        { icon: Award, text: "Master Six Sigma Black Belt" },
                        { icon: BookOpen, text: "Published Author (6 books)" },
                        { icon: Users, text: "200+ Organizations Served" },
                        { icon: Calendar, text: "20+ Years Experience" },
                      ].map(({ icon: Icon, text }) => (
                        <div key={text} className="flex items-center gap-2 text-xs font-body">
                          <Icon className="w-4 h-4 text-accent flex-shrink-0" />
                          <span>{text}</span>
                        </div>
                      ))}
                    </div>
                    <Button onClick={() => navigate("/apply")} className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                      Apply to Work with Dr. Montgomery <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <AsSeenIn />

      {/* Final CTA */}
      <section className="py-20" style={{ background: "linear-gradient(135deg, hsl(215 40% 10%), hsl(215 50% 6%))" }}>
        <div className="container mx-auto px-4 text-center">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-2xl mx-auto">
            <motion.h2 variants={textReveal} className="font-heading text-3xl md:text-4xl font-bold text-white mb-4">
              Ready to Transform Your Agency?
            </motion.h2>
            <motion.p variants={fadeUp} className="text-white/70 font-body mb-8">
              Limited to 10 agencies per cohort. Applications are reviewed within 48 hours.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button onClick={() => navigate("/apply")} size="lg" className="h-14 px-10 text-lg font-bold bg-amber-500 hover:bg-amber-600 text-white">
                Submit Your Application <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button onClick={() => navigate("/compliance-scorecard")} variant="outline" size="lg" className="h-14 px-8 border-white/20 text-white hover:bg-white/10">
                Take the Scorecard First
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </>
  );
};

export default ComplianceAccelerator;
