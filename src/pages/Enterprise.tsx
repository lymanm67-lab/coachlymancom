import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import { lazy } from "react";
import LazySection from "@/components/LazySection";
import { Button } from "@/components/ui/button";
import { ArrowRight, Building2, Users, Shield, BarChart3, Zap, BookOpen, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import EnterpriseLeadForm from "@/components/enterprise/EnterpriseLeadForm";
import { staggerContainer, fadeUp } from "@/lib/motion";

const Footer = lazy(() => import("@/components/Footer"));

const enterpriseFeatures = [
  { icon: Users, title: "Team Coaching Programs", description: "Scalable coaching for leadership teams, managers, and frontline staff with progress tracking." },
  { icon: Shield, title: "Compliance & HR Solutions", description: "DODD, HCBS, and regulatory compliance consulting for multi-location organizations." },
  { icon: BarChart3, title: "ROI Measurement", description: "Quantifiable outcome tracking with executive reporting and engagement analytics." },
  { icon: Zap, title: "AI-Powered Platform", description: "FocusOS with Clarity Suite AI workers for 24/7 coaching support between sessions." },
  { icon: BookOpen, title: "Custom Training Programs", description: "Tailored curriculum using I WILL™ and Six Sigma frameworks for your organization." },
  { icon: Building2, title: "Dedicated Account Manager", description: "Single point of contact with monthly strategy reviews and performance optimization." },
];

const logos = ["Healthcare System", "DODD Agency Network", "University System", "Government Agency", "Nonprofit Organization", "Faith-Based Institution"];

const Enterprise = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Enterprise Coaching & Compliance | Coach Lyman</title>
      <meta name="description" content="Enterprise coaching, compliance consulting, and leadership development for organizations. Custom programs with measurable ROI." />
      <link rel="canonical" href="https://www.coachlyman.com/enterprise" />
    </Helmet>
    <Header />

    <section className="py-20 md:py-32 bg-dark-section relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] bg-accent rounded-full blur-[150px]" />
      </div>
      <div className="container mx-auto px-4 relative z-10">
        <motion.div variants={staggerContainer(0.12)} initial="hidden" animate="visible" className="max-w-3xl mx-auto text-center space-y-6">
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-1.5">
            <Building2 className="w-4 h-4 text-accent" />
            <span className="text-xs font-bold text-accent">Enterprise Solutions</span>
          </motion.div>
          <motion.h1 variants={fadeUp} className="font-heading text-3xl md:text-5xl font-bold text-dark-section-foreground leading-tight">
            Transform Your Organization from the Inside Out
          </motion.h1>
          <motion.p variants={fadeUp} className="font-body text-dark-section-foreground/70 text-lg max-w-xl mx-auto">
            Custom coaching, compliance consulting, and leadership development programs designed for organizations ready to scale with purpose.
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/apply">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-8 py-6">
                Request a Proposal <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link to="/case-studies">
              <Button size="lg" variant="outline" className="border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10 px-8 py-6">
                View Case Studies
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>

    {/* Trusted By */}
    <section className="py-10 bg-muted/30 border-b border-border/20">
      <div className="container mx-auto px-4">
        <p className="text-center text-[10px] uppercase tracking-[0.25em] text-muted-foreground font-body font-bold mb-6">Trusted by Organizations Nationwide</p>
        <div className="flex flex-wrap items-center justify-center gap-6 max-w-4xl mx-auto">
          {logos.map((name) => (
            <div key={name} className="px-5 py-2 rounded-lg bg-card/50 border border-border/30 text-xs font-heading font-bold text-foreground/50">{name}</div>
          ))}
        </div>
      </div>
    </section>

    {/* Features */}
    <section className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <motion.div variants={staggerContainer(0.08)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-6xl mx-auto space-y-10">
          <div className="text-center space-y-4">
            <motion.h2 variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-foreground">Enterprise-Grade Solutions</motion.h2>
            <motion.p variants={fadeUp} className="font-body text-muted-foreground max-w-xl mx-auto">Everything your organization needs to develop leaders, ensure compliance, and drive measurable outcomes.</motion.p>
          </div>
          <motion.div variants={fadeUp} className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enterpriseFeatures.map(({ icon: Icon, title, description }) => (
              <div key={title} className="p-6 rounded-2xl bg-card border border-border/50 space-y-3 hover:border-accent/30 transition-colors">
                <Icon className="w-8 h-8 text-accent" />
                <h3 className="font-heading text-lg font-bold text-foreground">{title}</h3>
                <p className="font-body text-sm text-muted-foreground leading-relaxed">{description}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>

    {/* Pricing */}
    <section className="py-16 md:py-20 bg-muted/20">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <h2 className="font-heading text-3xl font-bold text-foreground">Enterprise Plans Start at $5,000/month</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { tier: "Starter", price: "$5,000/mo", features: ["Up to 10 team members", "Monthly coaching sessions", "Compliance audit prep", "FocusOS access"] },
              { tier: "Growth", price: "$12,000/mo", features: ["Up to 50 team members", "Weekly coaching", "Full compliance mgmt", "AI Workers suite", "Custom training"] },
              { tier: "Enterprise", price: "Custom", features: ["Unlimited team members", "On-site coaching", "Multi-location support", "Dedicated account team", "Custom integrations"] },
            ].map((plan) => (
              <div key={plan.tier} className={`p-6 rounded-2xl border space-y-4 ${plan.tier === "Growth" ? "bg-accent/5 border-accent/30 shadow-lg" : "bg-card border-border/50"}`}>
                <h3 className="font-heading text-lg font-bold text-foreground">{plan.tier}</h3>
                <p className="font-heading text-2xl font-bold text-accent">{plan.price}</p>
                <ul className="space-y-2 text-left">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm font-body text-muted-foreground">
                      <CheckCircle className="w-4 h-4 text-accent shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>

    {/* Lead Capture Form */}
    <section className="py-16 md:py-20" id="contact">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-3">
            <h2 className="font-heading text-3xl font-bold text-foreground">Request a Consultation</h2>
            <p className="font-body text-muted-foreground">Tell us about your organization and we'll prepare a custom proposal within 24 hours.</p>
          </div>
          <EnterpriseLeadForm />
        </div>
      </div>
    </section>

    <LazySection minHeight="200px"><Footer /></LazySection>
  </div>
);

export default Enterprise;
