import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, TrendingUp, Shield, Users, Heart, Target, Award, Calendar, CheckCircle, X } from "lucide-react";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";
import heroBackground from "@/assets/hero-background.jpg";

const caseStudies = [
  {
    icon: Shield,
    pillar: "FocusOS Compliance",
    headline: "Zero Citations in 90 Days",
    client: "Marcus W. — DODD Agency Owner",
    before: ["Drowning in compliance issues", "Staff confusion on policies", "Audit anxiety and risk"],
    after: ["Clear, documented policies", "Trained staff at every level", "Passed review with zero citations"],
    metric: "0",
    metricLabel: "Citations at next audit",
    timeframe: "90 Days",
  },
  {
    icon: Target,
    pillar: "Focused Driven Coaching",
    headline: "From Stuck to Strategic in 60 Days",
    client: "Tanya S. — Nonprofit Executive Director",
    before: ["Feeling overwhelmed and unfocused", "No clear leadership strategy", "Reactive decision-making"],
    after: ["Leading with clarity and conviction", "Clear strategic vision", "Proactive, focused leadership"],
    metric: "3x",
    metricLabel: "Increase in team productivity",
    timeframe: "60 Days",
  },
  {
    icon: Heart,
    pillar: "Sacred Greeks",
    headline: "Faith & Identity Reconciled",
    client: "Danielle R. — Soror & Youth Pastor",
    before: ["Faith and Greek life felt at war", "Internal identity conflict", "Isolation from faith community"],
    after: ["Wholeness — not divided", "Confident in both callings", "Leading with integrated identity"],
    metric: "100%",
    metricLabel: "Identity alignment",
    timeframe: "Sacred Greeks Program",
  },
  {
    icon: Users,
    pillar: "Speaking & Workshops",
    headline: "Most Impactful Chapter Workshop",
    client: "Brandon K. — Chapter President, Omega Psi Phi",
    before: ["Chapter engagement declining", "No leadership development plan", "Disconnected from purpose"],
    after: ["Most impactful 2 hours experienced", "Real, raw, and rooted in truth", "Renewed purpose and direction"],
    metric: "2hrs",
    metricLabel: "That changed everything",
    timeframe: "Single Workshop",
  },
];

const overallStats = [
  { value: "500+", label: "Leaders Coached", icon: Users },
  { value: "30+", label: "Organizations Served", icon: TrendingUp },
  { value: "98%", label: "Client Satisfaction", icon: Award },
  { value: "15+", label: "Years Experience", icon: Calendar },
];

const Results = () => (
  <>
    <Helmet>
      <title>Results & Case Studies | Coach Lyman</title>
      <meta name="description" content="See real results from leaders who invested in Focused Driven Coaching, Sacred Greeks, and FocusOS Compliance. Before/after case studies and metrics." />
      <link rel="canonical" href="https://www.coachlyman.com/results" />
    </Helmet>

    <Header />
    <Breadcrumbs items={[{ label: "Results" }]} />

    <main id="main-content" role="main" className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative py-24 md:py-32 overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroBackground} alt="" className="w-full h-full object-cover" fetchPriority="high" aria-hidden="true" width={1920} height={1080} />
          <div className="absolute inset-0 bg-gradient-to-br from-[hsl(225,30%,10%)]/90 via-[hsl(225,25%,14%)]/85 to-[hsl(26,65%,20%)]/75" />
        </div>
        <div className="container mx-auto px-4 text-center max-w-3xl relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <TrendingUp className="w-12 h-12 mx-auto mb-6 text-accent" />
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-dark-section-foreground">
              Real Results. Real Leaders.
            </h1>
            <p className="text-lg md:text-xl text-dark-section-foreground/70 leading-relaxed font-body">
              Before & after transformations from leaders across coaching, compliance, and faith identity programs.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-dark-section">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {overallStats.map((s) => (
              <div key={s.label} className="text-center">
                <s.icon className="w-6 h-6 text-accent mx-auto mb-2" />
                <p className="font-heading text-3xl font-bold text-dark-section-foreground">{s.value}</p>
                <p className="text-sm text-dark-section-foreground/60 font-body">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Case Studies */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 max-w-6xl">
          <motion.div variants={staggerContainer(0.15)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="space-y-12">
            {caseStudies.map((cs, idx) => {
              const Icon = cs.icon;
              return (
                <motion.div key={idx} variants={fadeUp}>
                  <Card className="overflow-hidden">
                    <CardContent className="p-0">
                      <div className="grid md:grid-cols-3 gap-0">
                        <div className="p-8 bg-muted/30 flex flex-col justify-center">
                          <div className="flex items-center gap-2 mb-4">
                            <Icon className="w-5 h-5 text-accent" />
                            <span className="text-xs font-bold uppercase tracking-[0.15em] text-accent font-body">{cs.pillar}</span>
                          </div>
                          <h3 className="font-heading text-2xl font-bold mb-2">{cs.headline}</h3>
                          <p className="text-muted-foreground font-body mb-4">{cs.client}</p>
                          <div className="flex items-center gap-3 mt-auto">
                            <span className="font-heading text-4xl font-bold text-accent">{cs.metric}</span>
                            <div>
                              <p className="text-sm font-semibold font-body">{cs.metricLabel}</p>
                              <p className="text-xs text-muted-foreground font-body">{cs.timeframe}</p>
                            </div>
                          </div>
                        </div>
                        <div className="p-8 border-l border-border/50">
                          <p className="text-xs font-bold uppercase tracking-[0.15em] text-destructive mb-4 font-body">Before</p>
                          <ul className="space-y-3">
                            {cs.before.map((item, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground font-body">
                                <X className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="p-8 border-l border-border/50 bg-accent/[0.03]">
                          <p className="text-xs font-bold uppercase tracking-[0.15em] text-accent mb-4 font-body">After</p>
                          <ul className="space-y-3">
                            {cs.after.map((item, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm font-body">
                                <CheckCircle className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-dark-section text-center">
        <div className="container mx-auto px-4 max-w-2xl">
          <h2 className="font-heading text-3xl font-bold text-dark-section-foreground mb-4">
            Ready to Write Your Success Story?
          </h2>
          <p className="text-dark-section-foreground/60 font-body mb-8">
            Book a free clarity call with Dr. Lyman Montgomery.
          </p>
          <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
            <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
              <Calendar className="w-5 h-5 mr-2" />
              Book Free Consultation
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </a>
        </div>
      </section>
    </main>

    <Footer />
  </>
);

export default Results;
