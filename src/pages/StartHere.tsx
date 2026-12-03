import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Target, Heart, Shield, HelpCircle, BookOpen, Calendar, UserCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";
import { useState, useRef } from "react";
import heroBackground from "@/assets/hero-background.jpg";
import ecosystemDiagram from "@/assets/ecosystem-diagram.png";

const identities = [
  { id: "coach", label: "An Emerging Coach", pathwayIndex: 0, icon: Target },
  { id: "agency", label: "An Agency Owner", pathwayIndex: 2, icon: Shield },
  { id: "church", label: "A Church Leader", pathwayIndex: 1, icon: Heart },
];

const pathways = [
  {
    icon: Target,
    title: "I need coaching & clarity",
    description: "1-on-1 life & business coaching for high-capacity leaders who feel stuck, unfocused, or overwhelmed.",
    link: "/focus-driven-coaching",
    cta: "Explore Coaching",
    cls: "border-primary/30 hover:border-primary",
    identityId: "coach",
  },
  {
    icon: Heart,
    title: "I need faith & identity alignment",
    description: "For Greek-letter organization members reconciling faith, identity, and purpose through the Sacred Greeks movement.",
    link: "/sacred-greeks",
    cta: "Explore Faith-based Leadership",
    cls: "border-secondary/30 hover:border-secondary",
    identityId: "church",
  },
  {
    icon: Shield,
    title: "I need compliance & systems",
    description: "For DODD agency owners, HR professionals, and organizational leaders who need audit-ready compliance systems.",
    link: "/focused-driven-compliance",
    cta: "Explore Compliance",
    cls: "border-accent/30 hover:border-accent",
    identityId: "agency",
  },
  {
    icon: HelpCircle,
    title: "I'm not sure yet",
    description: "Take our 2-minute pathway quiz to discover which of Dr. Lyman's programs is the best fit for you.",
    link: "/quizzes",
    cta: "Take the Quiz",
    cls: "border-foreground/10 hover:border-accent",
    identityId: null,
  },
];

const quickLinks = [
  { icon: BookOpen, label: "Browse Books", link: "/books" },
  { icon: Calendar, label: "Book a Call", link: "https://koalendar.com/e/meet-with-lyman-montgomery", external: true },
  { icon: Target, label: "See Results", link: "/results" },
];

const StartHere = () => {
  const [activeIdentity, setActiveIdentity] = useState<string | null>(null);
  const pathwaysRef = useRef<HTMLDivElement>(null);

  const handleIdentityClick = (id: string) => {
    setActiveIdentity(id);
    setTimeout(() => {
      pathwaysRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 150);
  };

  return (
    <>
      <Helmet>
        <title>Start Here | Coach Lyman Montgomery</title>
        <meta name="description" content="New to Coach Lyman? Start here to find the right pathway — coaching, faith & identity, or compliance — based on your needs." />
        <link rel="canonical" href="https://www.coachlyman.com/start-here" />
        <meta property="og:title" content="Start Here | Coach Lyman Montgomery" />
        <meta property="og:description" content="New to Coach Lyman? Discover which pathway is right for you — coaching, faith & identity, or compliance." />
        <meta property="og:url" content="https://www.coachlyman.com/start-here" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Start Here | Coach Lyman Montgomery" />
        <meta name="twitter:description" content="Find the right leadership pathway — coaching, faith & identity, or compliance." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
      </Helmet>

      <Header />
      <Breadcrumbs items={[{ label: "Start Here" }]} />

      <main id="main-content" role="main" className="min-h-screen bg-background">
        <section className="relative py-24 md:py-32 overflow-hidden">
          <div className="absolute inset-0">
            <img src={heroBackground} alt="" className="w-full h-full object-cover" aria-hidden="true" width={1920} height={1080} />
            <div className="absolute inset-0 bg-gradient-to-br from-[hsl(225,30%,10%)]/95 via-[hsl(225,25%,14%)]/92 to-[hsl(225,30%,10%)]/88" />
          </div>
          <div className="container mx-auto px-4 text-center max-w-3xl relative z-10">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-dark-section-foreground">
                Welcome. Let's Find Your Path.
              </h1>
              <p className="text-lg md:text-xl text-dark-section-foreground/70 leading-relaxed font-body mb-8">
                Dr. Lyman Montgomery has helped 500+ leaders gain clarity, build systems, and create lasting impact.
              </p>

              {/* Step 1: Quiz CTA */}
              <Link to="/quizzes">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="inline-flex items-center gap-3 px-6 py-3.5 rounded-xl bg-accent text-accent-foreground font-semibold font-body text-base hover:bg-accent/90 transition-colors shadow-lg shadow-accent/20 mb-10 group"
                >
                  <HelpCircle className="w-5 h-5" />
                  Not sure where to start? Take the 2-min Pathway Quiz
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </motion.div>
              </Link>

              {/* Divider */}
              <div className="flex items-center gap-4 mb-8">
                <div className="flex-1 h-px bg-dark-section-foreground/15" />
                <span className="text-xs uppercase tracking-[0.2em] text-dark-section-foreground/40 font-body">or choose your path</span>
                <div className="flex-1 h-px bg-dark-section-foreground/15" />
              </div>

              {/* "I am a..." Identity Quick-Start */}
              <div className="flex flex-col items-center gap-3">
                <span className="text-sm uppercase tracking-[0.15em] text-dark-section-foreground/50 font-body flex items-center gap-2">
                  <UserCheck className="w-4 h-4" />
                  I am…
                </span>
                <div className="flex flex-wrap justify-center gap-3">
                  {identities.map((identity) => {
                    const Icon = identity.icon;
                    const isActive = activeIdentity === identity.id;
                    return (
                      <button
                        key={identity.id}
                        onClick={() => handleIdentityClick(identity.id)}
                        className={`group flex items-center gap-2 px-5 py-2.5 rounded-full border text-sm font-semibold font-body transition-all duration-300 ${
                          isActive
                            ? "bg-accent text-accent-foreground border-accent shadow-lg shadow-accent/20 scale-105"
                            : "bg-dark-section-foreground/5 border-dark-section-foreground/20 text-dark-section-foreground/80 hover:bg-dark-section-foreground/10 hover:border-dark-section-foreground/40"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {identity.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Ecosystem Diagram */}
        <section className="py-12 md:py-16 bg-dark-section">
          <div className="container mx-auto px-4 max-w-4xl">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
              <img
                src={ecosystemDiagram}
                alt="The Coach Lyman Leadership Ecosystem diagram showing three pillars: Sacred Greeks, Focused Compliance, and Focused Coaching"
                className="w-full h-auto rounded-2xl"
                loading="lazy"
                width={1920}
                height={1080}
              />
            </motion.div>
          </div>
        </section>

        <section className="py-16 md:py-24" ref={pathwaysRef}>
          <div className="container mx-auto px-4 max-w-4xl">
            <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid md:grid-cols-2 gap-6">
              {pathways.map((p) => {
                const Icon = p.icon;
                const isHighlighted = activeIdentity && p.identityId === activeIdentity;
                const isDimmed = activeIdentity && p.identityId !== activeIdentity;
                return (
                  <motion.div key={p.title} variants={fadeUp}>
                    <Link to={p.link}>
                      <Card className={`h-full ${p.cls} transition-all duration-500 hover:-translate-y-1 hover:shadow-lg group cursor-pointer ${
                        isHighlighted ? "ring-2 ring-accent shadow-xl shadow-accent/10 scale-[1.02]" : ""
                      } ${isDimmed ? "opacity-40" : ""}`}>
                        <CardContent className="p-7 flex flex-col h-full">
                          <Icon className="w-10 h-10 text-accent mb-4" />
                          <h2 className="font-heading text-xl font-bold mb-3 group-hover:text-accent transition-colors">{p.title}</h2>
                          <p className="text-muted-foreground font-body text-sm flex-1 mb-6">{p.description}</p>
                          <span className="inline-flex items-center gap-2 text-sm font-semibold text-accent font-body">
                            {p.cta}
                            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                          </span>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                );
              })}
            </motion.div>

            {activeIdentity && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mt-6"
              >
                <button
                  onClick={() => setActiveIdentity(null)}
                  className="text-sm text-muted-foreground hover:text-foreground font-body underline underline-offset-4 transition-colors"
                >
                  Show all pathways
                </button>
              </motion.div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-4 mt-12">
              {quickLinks.map((ql) => {
                const Icon = ql.icon;
                return ql.external ? (
                  <a key={ql.label} href={ql.link} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="group">
                      <Icon className="w-4 h-4 mr-2" />
                      {ql.label}
                      <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </a>
                ) : (
                  <Link key={ql.label} to={ql.link}>
                    <Button variant="outline" className="group">
                      <Icon className="w-4 h-4 mr-2" />
                      {ql.label}
                      <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default StartHere;
