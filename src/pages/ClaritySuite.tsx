import { Helmet } from "react-helmet-async";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { ArrowRight, Compass, ClipboardList, Eye, Hammer, Video, Sparkles, Crown, Bot, Shield, Zap, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";

import aiClarity from "@/assets/ai-clarity.png";
import aiMaven from "@/assets/ai-maven.png";
import aiMirror from "@/assets/ai-mirror.png";
import aiForge from "@/assets/ai-forge.png";
import aiStory from "@/assets/ai-story.png";

const SITE_URL = "https://coachlyman.com";

interface AIWorker {
  name: string;
  title: string;
  icon: typeof Compass;
  avatar: string;
  description: string;
  capabilities: string[];
  color: string;
  gradient: string;
  borderColor: string;
}

const AI_WORKERS: AIWorker[] = [
  {
    name: "Clarity",
    title: "Chief Pathfinder",
    icon: Compass,
    avatar: aiClarity,
    description: "Maps your next move using the I WILL Framework™. Whether you're stuck at a crossroads or scaling to the next level, Clarity charts the path forward with precision.",
    capabilities: [
      "I WILL Framework™ guided planning",
      "Decision-making frameworks",
      "Goal alignment & prioritization",
      "Custom growth roadmaps",
    ],
    color: "text-amber-500",
    gradient: "from-amber-500/20 to-amber-500/5",
    borderColor: "border-amber-500/30",
  },
  {
    name: "Maven",
    title: "Session Prep Strategist",
    icon: ClipboardList,
    avatar: aiMaven,
    description: "Prepares your coaching sessions before you show up. Maven analyzes your progress, identifies key discussion points, and builds pre-session briefs so every minute counts.",
    capabilities: [
      "Pre-session briefing documents",
      "Progress tracking & analysis",
      "Key discussion point identification",
      "Follow-up action item generation",
    ],
    color: "text-blue-500",
    gradient: "from-blue-500/20 to-blue-500/5",
    borderColor: "border-blue-500/30",
  },
  {
    name: "Mirror",
    title: "Identity Coach",
    icon: Eye,
    avatar: aiMirror,
    description: "Exposes blind spots you didn't know you had. Mirror uses the Mask Breaker methodology to help you peel back layers of self-deception and step into authentic leadership.",
    capabilities: [
      "Blind spot identification",
      "Mask Breaker™ methodology",
      "Identity alignment exercises",
      "Authentic leadership development",
    ],
    color: "text-purple-500",
    gradient: "from-purple-500/20 to-purple-500/5",
    borderColor: "border-purple-500/30",
  },
  {
    name: "Forge",
    title: "Discipline Architect",
    icon: Hammer,
    avatar: aiForge,
    description: "Turns goals into non-negotiable daily systems. Forge builds the habits, routines, and accountability structures that transform intention into execution.",
    capabilities: [
      "Daily system design",
      "Habit stacking frameworks",
      "Accountability structures",
      "Streak tracking & discipline scores",
    ],
    color: "text-orange-500",
    gradient: "from-orange-500/20 to-orange-500/5",
    borderColor: "border-orange-500/30",
  },
  {
    name: "Story",
    title: "Content Producer",
    icon: Video,
    avatar: aiStory,
    description: "Transforms your insights into narrated video assets. Story takes your coaching breakthroughs and turns them into shareable content — complete with voiceover and visuals.",
    capabilities: [
      "AI-narrated video creation",
      "Coaching insight extraction",
      "Social media content generation",
      "Brand-consistent asset production",
    ],
    color: "text-teal-500",
    gradient: "from-teal-500/20 to-teal-500/5",
    borderColor: "border-teal-500/30",
  },
];

const ClaritySuite = () => {
  const navigate = useNavigate();
  const canonicalUrl = `${SITE_URL}/clarity-suite`;

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Clarity Suite™ — Your AI Coaching Team | Coach Lyman</title>
        <meta name="description" content="Meet your 24/7 AI coaching team: Clarity, Maven, Mirror, Forge, and Story. Five specialized AI workers built into the Focused Driven Community to accelerate your leadership growth." />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content="Clarity Suite™ — Your AI Coaching Team" />
        <meta property="og:description" content="Five AI coaching workers working for you 24/7 inside the Focused Driven Community." />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:type" content="product" />
        <meta property="og:image" content={`${SITE_URL}/og-image.jpg`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Clarity Suite™ — Your AI Coaching Team" />
        <meta name="twitter:description" content="Five AI coaching workers working for you 24/7 inside the Focused Driven Community." />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Product",
          "name": "Clarity Suite™",
          "description": "Five specialized AI coaching workers built into the Focused Driven Community membership.",
          "brand": { "@type": "Brand", "name": "Coach Lyman" },
          "url": canonicalUrl,
          "offers": {
            "@type": "Offer",
            "description": "Included with Focused Driven Community membership",
            "url": `${SITE_URL}/membership`,
          },
        })}</script>
      </Helmet>

      <Header />
      <Breadcrumbs items={[{ label: "Products", href: "/products" }, { label: "Clarity Suite™" }]} />

      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: "var(--gradient-dark)" }}>
        <div className="absolute inset-0 bg-[var(--gradient-radial-glow)] opacity-40" />
        <div className="container mx-auto px-4 pt-6 pb-20 md:pb-28 relative z-10">
          <Button
            onClick={() => navigate("/products")}
            variant="ghost"
            className="text-white/70 hover:text-white hover:bg-white/10 mb-8"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Products
          </Button>
          <motion.div
            variants={staggerContainer(0.12)}
            initial="hidden"
            animate="visible"
            className="max-w-3xl mx-auto text-center"
          >
            <motion.div variants={fadeUp}>
              <Badge variant="outline" className="border-accent/40 text-accent mb-6">
                <Bot className="w-3 h-3 mr-1" /> Included with Premium Membership
              </Badge>
            </motion.div>
            <motion.h1
              variants={fadeUp}
              className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6"
            >
              Meet Your{" "}
              <span className="bg-gradient-to-r from-accent to-amber-400 bg-clip-text text-transparent">
                AI Coaching Team
              </span>
            </motion.h1>
            <motion.p variants={fadeUp} className="text-white/70 text-lg md:text-xl font-body max-w-2xl mx-auto mb-8">
              Five specialized AI workers — working for you 24/7 inside the Focused Driven Community.
              No generic chatbots. These are purpose-built coaching assistants grounded in
              Dr. Lyman Montgomery's proprietary frameworks.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-wrap gap-4 justify-center">
              <Link to="/membership">
                <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                  <Crown className="w-4 h-4 mr-2" />
                  Get Access with Premium
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Worker Profiles */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4">
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="max-w-5xl mx-auto"
          >
            <motion.div variants={fadeUp} className="text-center mb-16">
              <div className="w-12 h-1 bg-accent mb-6 rounded-full mx-auto" />
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
                The Team
              </h2>
              <p className="text-muted-foreground text-lg max-w-xl mx-auto">
                Each AI worker specializes in a different dimension of your leadership journey.
              </p>
            </motion.div>

            <div className="space-y-8">
              {AI_WORKERS.map((worker, i) => {
                const Icon = worker.icon;
                const isEven = i % 2 === 0;

                return (
                  <motion.div key={worker.name} variants={fadeUp}>
                    <Card className={`overflow-hidden border ${worker.borderColor} bg-gradient-to-br ${worker.gradient}`}>
                      <CardContent className="p-0">
                        <div className={`flex flex-col ${isEven ? "md:flex-row" : "md:flex-row-reverse"} items-center gap-6 md:gap-10 p-6 md:p-8`}>
                          {/* Avatar */}
                          <div className="shrink-0">
                            <div className="w-28 h-28 md:w-36 md:h-36 rounded-2xl bg-background/50 backdrop-blur-sm border border-border/50 flex items-center justify-center overflow-hidden">
                              <img
                                src={worker.avatar}
                                alt={`${worker.name} — ${worker.title}`}
                                className="w-24 h-24 md:w-32 md:h-32 object-contain"
                                loading="lazy"
                              />
                            </div>
                          </div>

                          {/* Info */}
                          <div className="flex-1 text-center md:text-left">
                            <div className="flex items-center gap-2 justify-center md:justify-start mb-2">
                              <Icon className={`w-5 h-5 ${worker.color}`} />
                              <span className={`text-xs font-bold uppercase tracking-wider ${worker.color}`}>
                                {worker.title}
                              </span>
                            </div>
                            <h3 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-3">
                              {worker.name}
                            </h3>
                            <p className="text-muted-foreground font-body mb-4 max-w-xl">
                              {worker.description}
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {worker.capabilities.map((cap) => (
                                <div key={cap} className="flex items-center gap-2 text-sm">
                                  <Zap className={`w-3.5 h-3.5 shrink-0 ${worker.color}`} />
                                  <span className="text-foreground/80">{cap}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-muted/30 border-y border-border/30">
        <div className="container mx-auto px-4">
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <motion.div variants={fadeUp} className="text-center mb-12">
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
                How It Works
              </h2>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  step: "01",
                  title: "Join Premium",
                  desc: "Subscribe to the Focused Driven Community — all 5 AI workers activate immediately.",
                  icon: Crown,
                },
                {
                  step: "02",
                  title: "Choose Your Worker",
                  desc: "Open the Clarity Suite™ from your sidebar. Pick the AI worker that matches your current need.",
                  icon: Bot,
                },
                {
                  step: "03",
                  title: "Get to Work",
                  desc: "Every interaction is grounded in Dr. Lyman's frameworks — not generic AI responses.",
                  icon: Sparkles,
                },
              ].map((s) => {
                const SIcon = s.icon;
                return (
                  <motion.div key={s.step} variants={fadeUp}>
                    <Card className="h-full border-border/50 text-center">
                      <CardContent className="p-6">
                        <div className="text-4xl font-heading font-bold text-accent/20 mb-3">{s.step}</div>
                        <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mx-auto mb-4">
                          <SIcon className="w-6 h-6 text-accent" />
                        </div>
                        <h3 className="font-heading text-lg font-bold text-foreground mb-2">{s.title}</h3>
                        <p className="text-sm text-muted-foreground font-body">{s.desc}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust & Safety */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div
            variants={staggerContainer(0.08)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center"
          >
            <motion.div variants={fadeUp} className="mb-8">
              <Shield className="w-10 h-10 text-accent mx-auto mb-4" />
              <h2 className="font-heading text-2xl font-bold text-foreground mb-3">Built with Guardrails</h2>
              <p className="text-muted-foreground font-body">
                Every AI worker follows strict non-negotiable rules — grounded in the Golden Library for scripture and history,
                blocks medical/mental health advice, and automatically escalates crisis inputs for coach review.
                Your data is private: PII is redacted in audit logs and journals are never used for model training.
              </p>
            </motion.div>

            <motion.div variants={fadeUp} className="flex flex-wrap gap-3 justify-center">
              {["Source-Grounded Responses", "Crisis Auto-Escalation", "PII Redaction", "No Model Training on Journals", "Golden Library Verified"].map((badge) => (
                <Badge key={badge} variant="outline" className="text-xs border-accent/30 text-accent">
                  {badge}
                </Badge>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20" style={{ background: "var(--gradient-dark)" }}>
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-white mb-4">
              Your AI Coaching Team Is Waiting
            </h2>
            <p className="text-white/60 font-body text-lg mb-8 max-w-xl mx-auto">
              Join the Focused Driven Community and put 5 AI workers to work on your leadership growth — 24/7.
            </p>
            <Link to="/membership">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                <Crown className="w-4 h-4 mr-2" />
                Get Premium Access
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ClaritySuite;
