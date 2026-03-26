import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import { lazy } from "react";
import LazySection from "@/components/LazySection";
import { Button } from "@/components/ui/button";
import { ArrowRight, Users, Clock, TrendingUp, Star, Award, Globe, BookOpen, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";

const Footer = lazy(() => import("@/components/Footer"));

const liveMetrics = [
  { icon: Users, value: "527", label: "Active Clients", change: "+12 this month" },
  { icon: Clock, value: "10,450+", label: "Coaching Hours Delivered", change: "+340 this quarter" },
  { icon: TrendingUp, value: "94%", label: "Goal Achievement Rate", change: "↑ 3% from last quarter" },
  { icon: Star, value: "4.9/5", label: "Average Client Rating", change: "From 200+ reviews" },
  { icon: Award, value: "98%", label: "Client Retention Rate", change: "12-month rolling" },
  { icon: Globe, value: "14", label: "States Served", change: "Nationwide coverage" },
  { icon: BookOpen, value: "6", label: "Published Books", change: "Amazon Best Sellers" },
  { icon: Zap, value: "28", label: "Active Programs", change: "Across 3 pillars" },
];

const milestones = [
  { year: "2026", event: "Launched Clarity Suite AI Workers", metric: "6 specialized AI coaches" },
  { year: "2025", event: "Released Sacred, Not Sinful book", metric: "Amazon Bestseller" },
  { year: "2024", event: "FocusOS Platform launch", metric: "500+ users in first year" },
  { year: "2023", event: "Focused Driven Compliance founded", metric: "100+ agencies served" },
  { year: "2020", event: "PhD research published", metric: "Employee Engagement & HRM" },
  { year: "2018", event: "Coach Lyman brand established", metric: "First 50 coaching clients" },
];

const SuccessDashboard = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Success Dashboard | Live Impact Metrics</title>
      <meta name="description" content="See real-time community metrics, client outcomes, and platform growth. Transparent impact tracking from Coach Lyman." />
      <link rel="canonical" href="https://www.coachlyman.com/success" />
    </Helmet>
    <Header />

    <section className="py-16 md:py-24 bg-dark-section">
      <div className="container mx-auto px-4">
        <motion.div variants={staggerContainer(0.1)} initial="hidden" animate="visible" className="max-w-3xl mx-auto text-center space-y-6">
          <motion.p variants={fadeUp} className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body">Live Metrics</motion.p>
          <motion.h1 variants={fadeUp} className="font-heading text-3xl md:text-5xl font-bold text-dark-section-foreground">
            Our Impact, Transparent
          </motion.h1>
          <motion.p variants={fadeUp} className="font-body text-dark-section-foreground/70 max-w-xl mx-auto">
            We believe in radical transparency. These are our real numbers — updated regularly.
          </motion.p>
        </motion.div>
      </div>
    </section>

    <section className="py-12 md:py-20">
      <div className="container mx-auto px-4">
        <motion.div variants={staggerContainer(0.06)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto">
          {liveMetrics.map(({ icon: Icon, value, label, change }) => (
            <motion.div key={label} variants={fadeUp} className="p-5 rounded-2xl bg-card border border-border/50 text-center space-y-2 hover:border-accent/30 transition-colors">
              <Icon className="w-6 h-6 text-accent mx-auto" />
              <p className="font-heading text-2xl md:text-3xl font-bold text-foreground">{value}</p>
              <p className="font-body text-xs font-semibold text-foreground">{label}</p>
              <p className="font-body text-[10px] text-accent">{change}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>

    {/* Timeline */}
    <section className="py-12 md:py-20 bg-muted/20">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto space-y-8">
          <h2 className="font-heading text-3xl font-bold text-foreground text-center">Journey & Milestones</h2>
          <div className="space-y-4">
            {milestones.map((m, i) => (
              <motion.div
                key={m.year + m.event}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="flex gap-4 p-4 rounded-xl bg-card border border-border/50"
              >
                <span className="font-heading text-lg font-bold text-accent w-16 shrink-0">{m.year}</span>
                <div>
                  <p className="font-heading text-sm font-bold text-foreground">{m.event}</p>
                  <p className="font-body text-xs text-muted-foreground">{m.metric}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>

    <section className="py-16 bg-dark-section">
      <div className="container mx-auto px-4 text-center space-y-6">
        <h2 className="font-heading text-3xl font-bold text-dark-section-foreground">Be Part of the Next Milestone</h2>
        <Link to="/quizzes">
          <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-8 py-6">
            Find Your Path <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </Link>
      </div>
    </section>

    <LazySection minHeight="200px"><Footer /></LazySection>
  </div>
);

export default SuccessDashboard;
