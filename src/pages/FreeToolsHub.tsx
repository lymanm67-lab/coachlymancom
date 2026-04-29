import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import { lazy } from "react";
import LazySection from "@/components/LazySection";
import { Button } from "@/components/ui/button";
import { ArrowRight, Calculator, Brain, ClipboardCheck, Shield, BookOpen, Mic, Target, FileText, Users, Download } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";

const Footer = lazy(() => import("@/components/Footer"));

type Tool = {
  icon: typeof Calculator;
  title: string;
  description: string;
  link: string;
  category: string;
  external?: boolean;
  download?: boolean;
  cta?: string;
};

const tools: Tool[] = [
  { icon: Download, title: "Compliance Fatigue to Engaged Teams", description: "Free PDF presentation: turn compliance fatigue into confident, engaged teams. Frameworks for HR and DODD leaders.", link: "/downloads/Turning-Compliance-Fatigue-into-Confident-Engaged-Teams.pdf", category: "Compliance", external: true, download: true, cta: "Download PDF" },
  { icon: Calculator, title: "ROI Calculator", description: "Calculate your return on coaching investment with our interactive calculator.", link: "/roi-calculator", category: "Planning" },
  { icon: Brain, title: "Leadership Assessment", description: "Discover your leadership DNA and unlock your potential with this comprehensive assessment.", link: "/leadership-assessment", category: "Assessment" },
  { icon: ClipboardCheck, title: "Compliance Scorecard", description: "Evaluate your organization's compliance readiness with our free diagnostic tool.", link: "/compliance-scorecard", category: "Compliance" },
  { icon: Shield, title: "Courage Value Score", description: "Measure your rejection resilience and courage quotient.", link: "/rejection-advantage/value-score", category: "Assessment" },
  { icon: Target, title: "Shattered Masks Assessment", description: "Identify the masks you wear and break free from limiting identities.", link: "/shattered-masks-assessment", category: "Assessment" },
  { icon: BookOpen, title: "Sacred Greeks Assessment", description: "Explore the intersection of faith and Greek life with our PROOF™ framework.", link: "/sacred-greeks-assessment", category: "Faith" },
  { icon: Mic, title: "Rejection Simulator", description: "Build rejection resilience through interactive scenario training.", link: "/rejection-advantage/simulator", category: "Training" },
  { icon: FileText, title: "Free Guide Download", description: "Get our comprehensive guide to building purpose-driven organizations.", link: "/free-guide", category: "Resource" },
  { icon: Users, title: "EnGAGE Me Suite Demo", description: "Experience our employee engagement diagnostic system.", link: "/engage-me-suite", category: "Business" },
];

const FreeToolsHub = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Free Tools & Assessments | Coach Lyman</title>
      <meta name="description" content="Free coaching tools, ROI calculators, leadership assessments, compliance scorecards, and more. Start your transformation today." />
      <link rel="canonical" href="https://www.coachlyman.com/free-tools" />
    </Helmet>
    <Header />

    <section className="py-16 md:py-24 bg-dark-section">
      <div className="container mx-auto px-4">
        <motion.div variants={staggerContainer(0.1)} initial="hidden" animate="visible" className="max-w-3xl mx-auto text-center space-y-6">
          <motion.p variants={fadeUp} className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body">Free Resources</motion.p>
          <motion.h1 variants={fadeUp} className="font-heading text-3xl md:text-5xl font-bold text-dark-section-foreground">
            Free Tools to Accelerate Your Growth
          </motion.h1>
          <motion.p variants={fadeUp} className="font-body text-dark-section-foreground/70 max-w-xl mx-auto">
            No sign-up required. Start gaining clarity right now with our suite of assessments, calculators, and diagnostic tools.
          </motion.p>
        </motion.div>
      </div>
    </section>

    <section className="py-12 md:py-20">
      <div className="container mx-auto px-4">
        <motion.div variants={staggerContainer(0.06)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {tools.map(({ icon: Icon, title, description, link, category, external, download, cta }) => {
            const cardInner = (
              <div className="p-6 rounded-2xl bg-card border border-border/50 space-y-4 h-full hover:border-accent/30 hover:shadow-lg transition-all group">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-accent" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-muted/50 px-2 py-1 rounded">{category}</span>
                </div>
                <h3 className="font-heading text-lg font-bold text-foreground group-hover:text-accent transition-colors">{title}</h3>
                <p className="font-body text-sm text-muted-foreground leading-relaxed">{description}</p>
                <div className="flex items-center gap-1 text-accent text-sm font-semibold">
                  {cta ?? "Try it free"} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
            return (
              <motion.div key={title} variants={fadeUp}>
                {external ? (
                  <a href={link} {...(download ? { download: true } : {})} target="_blank" rel="noopener noreferrer" className="block h-full">
                    {cardInner}
                  </a>
                ) : (
                  <Link to={link} className="block h-full">{cardInner}</Link>
                )}
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>

    <LazySection minHeight="200px"><Footer /></LazySection>
  </div>
);

export default FreeToolsHub;
