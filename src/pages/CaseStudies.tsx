import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import { lazy } from "react";
import LazySection from "@/components/LazySection";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp, Clock, CheckCircle, Target } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";

const Footer = lazy(() => import("@/components/Footer"));

const caseStudies = [
  {
    title: "From Audit Anxiety to Audit-Ready in 90 Days",
    client: "Regional DODD Agency",
    industry: "Healthcare / DODD",
    pillar: "Compliance",
    challenge: "Facing potential license revocation after consecutive failed audits. Staff turnover at 40%. No documented compliance procedures.",
    solution: "Implemented Focused Driven Compliance™ framework with structured documentation, staff training, and ongoing monitoring systems.",
    results: [
      { metric: "Audit Score", before: "62%", after: "98%", icon: TrendingUp },
      { metric: "Staff Turnover", before: "40%", after: "12%", icon: Target },
      { metric: "Time to Compliance", before: "N/A", after: "90 days", icon: Clock },
      { metric: "Deficiency Items", before: "23", after: "1", icon: CheckCircle },
    ],
    quote: "Dr. Lyman turned our organization around. We went from dreading audits to welcoming them.",
    color: "accent",
  },
  {
    title: "Solo Coach to $250K Practice in 12 Months",
    client: "Executive Coach",
    industry: "Professional Coaching",
    pillar: "Coaching",
    challenge: "Struggling to generate consistent revenue. No systematic client acquisition process. Imposter syndrome limiting growth.",
    solution: "Applied the I WILL™ framework for mindset transformation plus FocusOS business systems for client pipeline management.",
    results: [
      { metric: "Annual Revenue", before: "$45K", after: "$250K", icon: TrendingUp },
      { metric: "Client Retention", before: "55%", after: "92%", icon: Target },
      { metric: "Monthly Clients", before: "3-4", after: "18", icon: Clock },
      { metric: "Referral Rate", before: "10%", after: "60%", icon: CheckCircle },
    ],
    quote: "The frameworks gave me structure. The coaching gave me confidence. Together, they changed everything.",
    color: "primary",
  },
  {
    title: "University Greek Life Ministry Program Launch",
    client: "Pastor & University Chaplain",
    industry: "Faith-Based Leadership",
    pillar: "Sacred Greeks",
    challenge: "Christian students felt they had to choose between faith and Greek life. No framework existed to bridge the gap.",
    solution: "Deployed the P.R.O.O.F.™ framework with pastoral training, student workshops, and institutional partnership model.",
    results: [
      { metric: "Students Served", before: "0", after: "200+", icon: TrendingUp },
      { metric: "Chapters Partnered", before: "0", after: "8", icon: Target },
      { metric: "Program Rating", before: "N/A", after: "4.9/5", icon: Clock },
      { metric: "Universities Adopting", before: "0", after: "3", icon: CheckCircle },
    ],
    quote: "For the first time, students saw that faith and Greek life can coexist — beautifully.",
    color: "accent",
  },
  {
    title: "Multi-Location Agency Scaled from 2 to 7 Offices",
    client: "Home Healthcare Agency Owner",
    industry: "Healthcare Services",
    pillar: "Compliance + Coaching",
    challenge: "Owner burned out managing 2 locations. Compliance inconsistencies across sites. Leadership team underdeveloped.",
    solution: "Combined compliance systemization with leadership coaching to build a scalable management structure.",
    results: [
      { metric: "Locations", before: "2", after: "7", icon: TrendingUp },
      { metric: "Revenue Growth", before: "Flat", after: "+340%", icon: Target },
      { metric: "Owner Hours/Week", before: "70+", after: "40", icon: Clock },
      { metric: "Manager Readiness", before: "Low", after: "95%", icon: CheckCircle },
    ],
    quote: "I finally built a business that runs without me being in every room.",
    color: "primary",
  },
];

const CaseStudies = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Case Studies | Real Results from Real Leaders</title>
      <meta name="description" content="See measurable ROI outcomes from coaching, compliance, and faith-based leadership clients. Before/after metrics included." />
      <link rel="canonical" href="https://www.coachlyman.com/case-studies" />
    </Helmet>
    <Header />

    <section className="py-16 md:py-24 bg-dark-section">
      <div className="container mx-auto px-4 text-center space-y-6">
        <motion.div variants={staggerContainer(0.1)} initial="hidden" animate="visible" className="max-w-3xl mx-auto space-y-6">
          <motion.p variants={fadeUp} className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body">Case Studies</motion.p>
          <motion.h1 variants={fadeUp} className="font-heading text-3xl md:text-5xl font-bold text-dark-section-foreground leading-tight">
            Real Leaders. Measurable Results.
          </motion.h1>
          <motion.p variants={fadeUp} className="font-body text-dark-section-foreground/70 max-w-xl mx-auto">
            Every engagement is designed for measurable impact. Here are the outcomes that speak for themselves.
          </motion.p>
        </motion.div>
      </div>
    </section>

    <section className="py-12 md:py-20">
      <div className="container mx-auto px-4 space-y-16 max-w-5xl">
        {caseStudies.map((study, idx) => (
          <motion.div
            key={study.title}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="rounded-2xl border border-border/50 overflow-hidden bg-card"
          >
            <div className="p-6 md:p-10 space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-bold">{study.pillar}</span>
                <span className="text-xs text-muted-foreground">{study.industry}</span>
              </div>
              <h3 className="font-heading text-xl md:text-2xl font-bold text-foreground">{study.title}</h3>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-heading text-sm font-bold text-foreground uppercase tracking-wide">Challenge</h4>
                  <p className="font-body text-sm text-muted-foreground leading-relaxed">{study.challenge}</p>
                </div>
                <div className="space-y-3">
                  <h4 className="font-heading text-sm font-bold text-foreground uppercase tracking-wide">Solution</h4>
                  <p className="font-body text-sm text-muted-foreground leading-relaxed">{study.solution}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                {study.results.map(({ metric, before, after, icon: Icon }) => (
                  <div key={metric} className="p-4 rounded-xl bg-muted/30 text-center space-y-1">
                    <Icon className="w-5 h-5 text-accent mx-auto" />
                    <p className="font-body text-[10px] text-muted-foreground uppercase tracking-wide">{metric}</p>
                    <div className="flex items-center justify-center gap-2">
                      <span className="text-xs text-muted-foreground line-through">{before}</span>
                      <ArrowRight className="w-3 h-3 text-accent" />
                      <span className="text-sm font-bold text-accent">{after}</span>
                    </div>
                  </div>
                ))}
              </div>

              <blockquote className="border-l-2 border-accent pl-4 italic font-body text-sm text-foreground/70">
                "{study.quote}" — <span className="font-semibold not-italic">{study.client}</span>
              </blockquote>
            </div>
          </motion.div>
        ))}
      </div>
    </section>

    <section className="py-16 bg-dark-section">
      <div className="container mx-auto px-4 text-center space-y-6">
        <h2 className="font-heading text-3xl font-bold text-dark-section-foreground">Ready to Become the Next Success Story?</h2>
        <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
          <Link to="/strategy-call">
            <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-8 py-6">
              Book Your Strategy Call <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </div>
    </section>

    <LazySection minHeight="200px"><Footer /></LazySection>
  </div>
);

export default CaseStudies;
