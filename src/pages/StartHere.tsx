import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Target, Heart, Shield, HelpCircle, BookOpen, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";
import heroBackground from "@/assets/hero-background.jpg";
import ecosystemDiagram from "@/assets/ecosystem-diagram.png";

const pathways = [
  {
    icon: Target,
    title: "I need coaching & clarity",
    description: "1-on-1 life & business coaching for high-capacity leaders who feel stuck, unfocused, or overwhelmed.",
    link: "/focus-driven-coaching",
    cta: "Explore Coaching",
    cls: "border-primary/30 hover:border-primary",
  },
  {
    icon: Heart,
    title: "I need faith & identity alignment",
    description: "For Greek-letter organization members reconciling faith, identity, and purpose through the Sacred Greeks movement.",
    link: "/sacred-greeks",
    cta: "Explore Sacred Greeks",
    cls: "border-secondary/30 hover:border-secondary",
  },
  {
    icon: Shield,
    title: "I need compliance & systems",
    description: "For DODD agency owners, HR professionals, and organizational leaders who need audit-ready compliance systems.",
    link: "/focused-driven-compliance",
    cta: "Explore Compliance",
    cls: "border-accent/30 hover:border-accent",
  },
  {
    icon: HelpCircle,
    title: "I'm not sure yet",
    description: "Take our 2-minute pathway quiz to discover which of Dr. Lyman's programs is the best fit for you.",
    link: "/quizzes",
    cta: "Take the Quiz",
    cls: "border-foreground/10 hover:border-accent",
  },
];

const quickLinks = [
  { icon: BookOpen, label: "Browse Books", link: "/books" },
  { icon: Calendar, label: "Book a Call", link: "https://calendly.com/coachlyman", external: true },
  { icon: Target, label: "See Results", link: "/results" },
];

const StartHere = () => (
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
            <p className="text-lg md:text-xl text-dark-section-foreground/70 leading-relaxed font-body">
              Dr. Lyman Montgomery has helped 500+ leaders gain clarity, build systems, and create lasting impact. Which describes you?
            </p>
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

      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 max-w-4xl">
          <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid md:grid-cols-2 gap-6">
            {pathways.map((p) => {
              const Icon = p.icon;
              return (
                <motion.div key={p.title} variants={fadeUp}>
                  <Link to={p.link}>
                    <Card className={`h-full ${p.cls} transition-all duration-300 hover:-translate-y-1 hover:shadow-lg group cursor-pointer`}>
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

export default StartHere;
