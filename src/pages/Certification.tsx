import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import { lazy } from "react";
import LazySection from "@/components/LazySection";
import { Button } from "@/components/ui/button";
import { ArrowRight, Award, BookOpen, Users, Zap, CheckCircle, Star, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";

const Footer = lazy(() => import("@/components/Footer"));

const modules = [
  { title: "Module 1: Foundations", description: "Master the I WILL™ framework, F.I.S.T. approach, and core coaching philosophy.", weeks: "Weeks 1-3" },
  { title: "Module 2: Assessment Mastery", description: "Learn to administer and interpret all proprietary assessments and scorecards.", weeks: "Weeks 4-6" },
  { title: "Module 3: Client Systems", description: "Build scalable coaching practices using FocusOS, compliance frameworks, and AI workers.", weeks: "Weeks 7-9" },
  { title: "Module 4: Advanced Facilitation", description: "Master group coaching, workshop delivery, and the P.R.O.O.F.™ framework.", weeks: "Weeks 10-12" },
  { title: "Module 5: Practicum", description: "Supervised coaching sessions with real clients, feedback, and certification assessment.", weeks: "Weeks 13-16" },
];

const benefits = [
  { icon: Award, text: "Certified I WILL™ Coach credential" },
  { icon: BookOpen, text: "License to use all proprietary frameworks" },
  { icon: Users, text: "Access to referral network & client pipeline" },
  { icon: Zap, text: "Full Clarity Suite AI worker access" },
  { icon: Star, text: "Listed on Coach Lyman certified directory" },
  { icon: CheckCircle, text: "Ongoing CE credits & advanced training" },
];

const Certification = () => (
  <div className="min-h-screen bg-background">
    <Helmet>
      <title>Become a Certified I WILL™ Coach | Coach Lyman</title>
      <meta name="description" content="Get certified in the I WILL™ framework. 16-week program with mentorship, practicum, and business-building tools." />
      <link rel="canonical" href="https://www.coachlyman.com/certification" />
    </Helmet>
    <Header />

    <section className="py-20 md:py-28 bg-dark-section relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.04]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[400px] bg-primary rounded-full blur-[120px]" />
      </div>
      <div className="container mx-auto px-4 relative z-10">
        <motion.div variants={staggerContainer(0.12)} initial="hidden" animate="visible" className="max-w-3xl mx-auto text-center space-y-6">
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5">
            <Award className="w-4 h-4 text-primary" />
            <span className="text-xs font-bold text-primary">Certification Program</span>
          </motion.div>
          <motion.h1 variants={fadeUp} className="font-heading text-3xl md:text-5xl font-bold text-dark-section-foreground leading-tight">
            Become a Certified<br /><span className="text-accent">I WILL™ Coach</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="font-body text-dark-section-foreground/70 text-lg max-w-xl mx-auto">
            A 16-week intensive program that equips you with Dr. Lyman's proprietary frameworks, tools, and methodologies to build a thriving coaching practice.
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/apply">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-8 py-6">
                Apply Now <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <a href="#curriculum">
              <Button size="lg" variant="outline" className="border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10 px-8 py-6">
                View Curriculum
              </Button>
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>

    {/* Benefits */}
    <section className="py-12 md:py-16 bg-muted/20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
          {benefits.map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-card border border-border/40">
              <Icon className="w-5 h-5 text-accent shrink-0" />
              <span className="font-body text-sm text-foreground">{text}</span>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Curriculum */}
    <section id="curriculum" className="py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto space-y-10">
          <div className="text-center space-y-4">
            <h2 className="font-heading text-3xl font-bold text-foreground">16-Week Curriculum</h2>
            <p className="font-body text-muted-foreground">Structured progression from foundations to independent practice.</p>
          </div>
          <div className="space-y-4">
            {modules.map((mod, i) => (
              <motion.div
                key={mod.title}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex gap-4 p-5 rounded-2xl bg-card border border-border/50"
              >
                <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
                  <span className="text-sm font-bold text-accent">{i + 1}</span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-heading text-base font-bold text-foreground">{mod.title}</h3>
                    <span className="text-[10px] font-bold text-muted-foreground bg-muted/50 px-2 py-0.5 rounded">{mod.weeks}</span>
                  </div>
                  <p className="font-body text-sm text-muted-foreground">{mod.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>

    {/* Investment */}
    <section className="py-16 bg-dark-section">
      <div className="container mx-auto px-4 text-center space-y-6">
        <h2 className="font-heading text-3xl font-bold text-dark-section-foreground">Investment: $4,997</h2>
        <p className="font-body text-dark-section-foreground/70 max-w-lg mx-auto">Payment plans available. Includes all materials, mentorship, practicum supervision, and lifetime framework license.</p>
        <Link to="/apply">
          <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-8 py-6">
            <Calendar className="mr-2 w-5 h-5" /> Apply for the Next Cohort
          </Button>
        </Link>
      </div>
    </section>

    <LazySection minHeight="200px"><Footer /></LazySection>
  </div>
);

export default Certification;
