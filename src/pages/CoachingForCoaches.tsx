import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Target, CheckCircle, Calendar, ArrowRight, Users, BookOpen,
  Layers, Brain, TrendingUp, Sparkles, Download, Shield, Heart,
  Star, Zap, Award, MessageSquare
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, textReveal, lineGrow, buttonSpring, scaleIn } from "@/lib/motion";
import ScrollReveal from "@/components/ScrollReveal";
import AnimatedCounter from "@/components/AnimatedCounter";
import heroCoach from "@/assets/dr-lyman-coaching-hero.webp";
import drLymanHeadshot from "@/assets/dr-lyman-author.jpg";

const MotionButton = motion.create(Button);

const frameworks = [
  "GROW", "CLEAR", "OSKAR", "FUEL", "POSITIVE", "PRACTICE",
  "Solution-Focused", "Cognitive Behavioral", "Appreciative Inquiry",
  "Wheel of Life", "TGROW", "OSCAR", "ACHIEVE", "SMART+", "WOOP"
];

const painPoints = [
  { icon: Layers, problem: "Juggling 5+ apps to manage your practice", solution: "One platform for frameworks, sessions, clients, and analytics" },
  { icon: Brain, problem: "No mentor to guide your business growth", solution: "Direct mentorship from Dr. Lyman Montgomery" },
  { icon: BookOpen, problem: "Limited coaching methodologies in your toolkit", solution: "15 industry-standard frameworks integrated into every session" },
  { icon: TrendingUp, problem: "Inconsistent client pipeline and revenue", solution: "Business tools, analytics, and growth strategy guidance" },
  { icon: MessageSquare, problem: "Coaching alone without peer support", solution: "Community of like-minded coaches sharing wins and strategies" },
  { icon: Sparkles, problem: "No AI support to help with framework selection", solution: "Clarity Guide™ AI — your 24/7 coaching copilot" },
];

const socialProof = [
  { stat: "1,000+", label: "Coaches on Platform" },
  { stat: "15", label: "Coaching Frameworks" },
  { stat: "30+", label: "Years of Experience" },
  { stat: "24/7", label: "AI Coaching Guide" },
];

const investmentTiers = [
  {
    title: "Free Forever",
    subtitle: "Launch your practice",
    investment: "$0",
    features: ["Up to 5 clients", "GROW framework", "Daily check-ins", "Clarity Guide™ AI access", "Community access"],
    cta: "Start Free Today",
    href: "https://www.focuseddriven.com/account/signup",
    highlighted: false,
  },
  {
    title: "Professional",
    subtitle: "Scale your impact",
    investment: "$29–$79/mo",
    features: ["Unlimited clients", "All 15+ frameworks", "Video sessions & recording", "Business analytics", "White-label options"],
    cta: "Invest in Your Growth",
    href: "https://www.focuseddriven.com/account/signup",
    highlighted: true,
  },
  {
    title: "Master Coach Mentorship",
    subtitle: "1:1 with Dr. Montgomery",
    investment: "Apply",
    features: ["Weekly 1:1 mentorship sessions", "Business & positioning strategy", "Framework mastery coaching", "Thought leadership guidance", "Priority platform features"],
    cta: "Apply for Mentorship",
    href: "https://www.focuseddriven.com/packages",
    highlighted: false,
  },
];

const CoachingForCoaches = () => {
  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Coaching for Coaches | 15 Frameworks, One Platform | Dr. Lyman Montgomery</title>
        <meta name="description" content="Stop juggling apps. Grow your coaching practice with 15 proven frameworks, AI guidance, client management, and direct mentorship from Dr. Lyman Montgomery. Free to start." />
        <link rel="canonical" href="https://www.coachlyman.com/coaching-for-coaches" />
        <meta property="og:title" content="Coaching for Coaches | Grow Your Practice with 15 Frameworks" />
        <meta property="og:description" content="The complete coaching ecosystem: 15 frameworks, AI copilot, client management & master coach mentorship. Free to start." />
        <meta property="og:url" content="https://www.coachlyman.com/coaching-for-coaches" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Coaching for Coaches | Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="15 coaching frameworks. One platform. Master coach mentorship. Free to start." />
        <meta name="keywords" content="coaching platform for coaches, coaching frameworks, GROW model, coaching mentorship, coach training, coaching business tools, Dr. Lyman Montgomery, Focused Driven, coaching certification" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Coaching for Coaches",
          description: "The complete coaching ecosystem for professional coaches. 15 frameworks, AI guidance, and master coach mentorship.",
          url: "https://www.coachlyman.com/coaching-for-coaches",
          provider: {
            "@type": "Person",
            name: "Dr. Lyman A. Montgomery",
            url: "https://coachlyman.com",
            jobTitle: "Master Coach & Founder",
            sameAs: [
              "https://www.focuseddriven.com",
              "https://www.pipelineology.com/e4/",
              "https://www.trainhrlearning.com/control/speakerprofile?speaker_id=38850"
            ]
          },
          mainEntity: {
            "@type": "Service",
            name: "Focused Driven Coaching Platform",
            description: "A coaching ecosystem with 15+ frameworks, AI guidance, and mentorship for professional coaches.",
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
              description: "Free forever plan with up to 5 clients"
            }
          }
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            { "@type": "Question", name: "What coaching frameworks are included?", acceptedAnswer: { "@type": "Answer", text: "15 industry-standard frameworks: GROW, CLEAR, OSKAR, FUEL, POSITIVE, PRACTICE, Solution-Focused, Cognitive Behavioral, Appreciative Inquiry, Wheel of Life, TGROW, OSCAR, ACHIEVE, SMART+, and WOOP." } },
            { "@type": "Question", name: "Is the platform free?", acceptedAnswer: { "@type": "Answer", text: "Yes — the Free plan is free forever with up to 5 clients, the GROW framework, daily check-ins, and AI access. No credit card required." } },
            { "@type": "Question", name: "Who is Dr. Lyman Montgomery?", acceptedAnswer: { "@type": "Answer", text: "Dr. Montgomery is a master coach with 30+ years of experience, published author, and creator of the Focused Driven coaching ecosystem." } }
          ]
        })}</script>
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "Coaching", href: "/focus-driven-coaching" }, { label: "For Coaches" }]} />

      {/* HERO — bold, coach-specific */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[hsl(225,30%,8%)] via-[hsl(225,25%,12%)] to-[hsl(225,20%,16%)]">
        <div className="absolute top-10 right-[15%] w-[500px] h-[500px] bg-accent/[0.05] rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-[5%] w-80 h-80 bg-secondary/[0.04] rounded-full blur-3xl" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center min-h-[85vh] py-16 lg:py-12">
            <motion.div
              variants={staggerContainer(0.1)}
              initial="hidden"
              animate="visible"
              className="order-2 lg:order-1 text-center lg:text-left"
            >
              <motion.div variants={scaleIn} className="inline-flex items-center gap-2 rounded-full bg-accent/10 border border-accent/20 px-4 py-1.5 mb-6">
                <Users className="w-4 h-4 text-accent" />
                <span className="text-sm font-medium text-accent">Built by a Coach, for Coaches</span>
              </motion.div>

              <motion.h1 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold mb-5 text-dark-section-foreground leading-[1.1]">
                Stop Juggling Apps.{" "}
                <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">
                  Start Coaching.
                </span>
              </motion.h1>

              <motion.p variants={fadeUp} className="text-xl md:text-2xl text-accent font-medium mb-4 font-heading">
                15 Proven Frameworks. One Platform. Master Coach Mentorship.
              </motion.p>

              <motion.p variants={fadeUp} className="font-body text-lg text-dark-section-foreground/70 max-w-xl mx-auto lg:mx-0 mb-8">
                The Focused Driven ecosystem gives professional coaches everything they need to 
                coach with confidence, manage their business, and scale their impact — 
                with direct mentorship from Dr. Lyman Montgomery.
              </motion.p>

              <motion.div variants={staggerContainer(0.08)} className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <motion.div variants={fadeUp}>
                  <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer">
                    <MotionButton size="lg" {...buttonSpring} className="btn-premium w-full text-base px-8 py-6">
                      <Calendar className="w-5 h-5 mr-2" />
                      Book a Mentorship Call
                    </MotionButton>
                  </a>
                </motion.div>
                <motion.div variants={fadeUp}>
                  <a href="https://www.focuseddriven.com/account/signup" target="_blank" rel="noopener noreferrer">
                    <MotionButton size="lg" variant="outline" {...buttonSpring} className="w-full text-base px-8 py-6 border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10">
                      <Target className="w-5 h-5 mr-2" />
                      Start Your Practice Free
                    </MotionButton>
                  </a>
                </motion.div>
              </motion.div>

              <motion.p variants={fadeUp} className="text-sm text-dark-section-foreground/40 mt-4">
                Book a free discovery call · No commitment · Free platform plan available
              </motion.p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 50, scale: 0.93 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.9, ease: "easeOut", delay: 0.3 }}
              className="order-1 lg:order-2 flex justify-center"
            >
              <div className="relative">
                <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-accent/20 to-secondary/20 blur-2xl" />
                <img
                  src={heroCoach}
                  alt="Dr. Lyman A. Montgomery — Master Coach & Mentor for Professional Coaches"
                  className="relative rounded-2xl border-2 border-white/10 shadow-2xl w-full max-w-md lg:max-w-lg object-cover object-top aspect-[3/4]"
                  fetchPriority="high"
                  width={600}
                  height={800}
                />
                <div className="absolute -bottom-4 -left-4 rounded-xl bg-card/90 backdrop-blur-md border border-accent/20 p-4 shadow-lg hidden md:block">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-accent/15 flex items-center justify-center">
                      <Award className="w-5 h-5 text-accent" />
                    </div>
                    <div>
                      <p className="font-heading font-bold text-sm text-dark-section-foreground">30+ Years Experience</p>
                      <p className="text-xs text-dark-section-foreground/60">Published Author · Master Coach</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SOCIAL PROOF BAR */}
      <section className="py-10 border-y border-accent/30 bg-gradient-to-r from-accent/15 via-secondary/10 to-accent/15">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {socialProof.map((s) => (
              <div key={s.label} className="text-center">
                <p className="font-heading text-3xl md:text-4xl font-bold bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">{s.stat}</p>
                <p className="font-body text-sm text-muted-foreground mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROBLEM → SOLUTION GRID */}
      <section className="py-20 bg-gradient-to-b from-accent/[0.04] via-background to-background">
        <div className="container mx-auto px-4">
          <ScrollReveal>
            <div className="max-w-4xl mx-auto text-center mb-14">
              <div className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mb-6 rounded-full mx-auto" />
              <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">
                Sound Familiar?
              </h2>
              <p className="font-body text-muted-foreground max-w-xl mx-auto">
                Most coaches are great at coaching — but struggle with the business of coaching. We built the solution.
              </p>
            </div>
          </ScrollReveal>

          <div className="max-w-5xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {painPoints.map((item, i) => {
              const Icon = item.icon;
              return (
                <ScrollReveal key={i} delay={i * 0.06}>
                  <Card className="border-border/40 bg-card h-full card-elevated hover:border-accent/30 transition-all">
                    <CardContent className="p-6 space-y-3">
                      <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                        <Icon className="w-5 h-5 text-destructive" />
                      </div>
                      <p className="font-body text-sm text-destructive/80 line-through">{item.problem}</p>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                        <p className="font-body text-sm text-foreground font-medium">{item.solution}</p>
                      </div>
                    </CardContent>
                  </Card>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 15 FRAMEWORKS SHOWCASE — dark */}
      <section className="py-20 relative overflow-hidden bg-gradient-to-br from-[hsl(225,30%,10%)] via-[hsl(225,25%,14%)] to-[hsl(225,20%,12%)]">
        <div className="absolute top-10 left-[10%] w-72 h-72 bg-accent/[0.07] rounded-full blur-3xl" />
        <div className="container mx-auto px-4 relative z-10">
          <ScrollReveal>
            <div className="max-w-4xl mx-auto text-center mb-12">
              <div className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mb-6 rounded-full mx-auto" />
              <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-dark-section-foreground">
                15 Coaching Frameworks,{" "}
                <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">Ready to Use</span>
              </h2>
              <p className="font-body text-dark-section-foreground/60 max-w-2xl mx-auto">
                The same industry-standard models taught in ICF programs — all integrated into your session notes. 
                Select your favorite or learn a new one. Access them on the Clarity Coaching Platform or the Clarity App.
              </p>
            </div>
          </ScrollReveal>

          <div className="max-w-4xl mx-auto flex flex-wrap gap-3 justify-center mb-10">
            {frameworks.map((f, i) => (
              <motion.div
                key={f}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.03, duration: 0.3 }}
                className="rounded-xl border border-white/10 bg-white/[0.05] backdrop-blur-sm px-5 py-3 font-heading font-bold text-sm text-dark-section-foreground/80 hover:border-accent/40 hover:text-accent transition-all cursor-default"
              >
                {f}
              </motion.div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="https://www.focuseddriven.com/account/signup" target="_blank" rel="noopener noreferrer">
              <MotionButton size="lg" {...buttonSpring} className="btn-premium">
                <BookOpen className="w-5 h-5 mr-2" />
                Access All 15 Frameworks Free
                <ArrowRight className="w-4 h-4 ml-2" />
              </MotionButton>
            </a>
            <Link to="/focus-driven-coaching">
              <MotionButton size="lg" variant="outline" {...buttonSpring} className="border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10">
                Explore Each Framework in Detail
                <ArrowRight className="w-4 h-4 ml-2" />
              </MotionButton>
            </Link>
          </div>
        </div>
      </section>

      {/* MEET YOUR MENTOR — warm light */}
      <section className="py-20 bg-gradient-to-b from-accent/[0.04] via-background to-secondary/[0.04]">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <ScrollReveal>
              <div className="grid lg:grid-cols-5 gap-10 items-center">
                <div className="lg:col-span-2 hidden lg:block">
                  <div className="rounded-2xl overflow-hidden border-2 border-accent/20 shadow-lg">
                    <img
                      src={drLymanHeadshot}
                      alt="Dr. Lyman A. Montgomery — Master Coach"
                      className="w-full h-auto object-cover"
                      loading="lazy"
                      width={600}
                      height={600}
                    />
                  </div>
                </div>
                <div className="lg:col-span-3 space-y-6">
                  <div className="w-12 h-1 bg-gradient-to-r from-accent to-secondary rounded-full" />
                  <h2 className="font-heading text-3xl md:text-4xl font-bold">
                    A Master Coach Who{" "}
                    <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">
                      Built What You Need
                    </span>
                  </h2>
                  <p className="font-body text-muted-foreground text-lg leading-relaxed">
                    Dr. Lyman A. Montgomery didn't just create a coaching platform — he built the ecosystem 
                    he wished existed when he started. With 30+ years of leadership, multiple published books, 
                    and the proprietary I WILL™ Framework, he mentors coaches who are serious about building 
                    practices that transform lives.
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {[
                      "Published author & thought leader",
                      "Curated 15+ coaching frameworks into one platform",
                      "Trained hundreds of coaches",
                      "Built the Focused Driven™ platform",
                      "Creator of the I WILL™ Framework",
                      "Featured in national publications",
                    ].map((item) => (
                      <div key={item} className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-accent flex-shrink-0" />
                        <span className="font-body text-sm">{item}</span>
                      </div>
                    ))}
                  </div>
                  <a href="https://www.focuseddriven.com/packages" target="_blank" rel="noopener noreferrer">
                    <MotionButton size="lg" {...buttonSpring} className="btn-premium mt-2">
                      <Calendar className="w-5 h-5 mr-2" />
                      Apply for 1:1 Mentorship
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </MotionButton>
                  </a>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* INVESTMENT TIERS — dark */}
      <section className="py-20 relative overflow-hidden bg-gradient-to-br from-[hsl(225,30%,10%)] via-[hsl(225,25%,14%)] to-[hsl(225,20%,12%)]">
        <div className="absolute bottom-20 right-[10%] w-80 h-80 bg-secondary/[0.06] rounded-full blur-3xl" />
        <div className="container mx-auto px-4 relative z-10">
          <ScrollReveal>
            <div className="max-w-4xl mx-auto text-center mb-14">
              <div className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mb-6 rounded-full mx-auto" />
              <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4 text-dark-section-foreground">
                Invest in Your Transformation
              </h2>
              <p className="font-body text-dark-section-foreground/60 max-w-xl mx-auto">
                Choose the level of investment that matches where you are in your coaching journey.
              </p>
            </div>
          </ScrollReveal>

          <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6">
            {investmentTiers.map((tier, i) => (
              <ScrollReveal key={i} delay={i * 0.1}>
                <div className={`rounded-2xl border p-6 lg:p-8 h-full flex flex-col ${
                  tier.highlighted
                    ? "border-accent/40 bg-accent/[0.08] ring-2 ring-accent/20"
                    : "border-white/10 bg-white/[0.04]"
                }`}>
                  {tier.highlighted && (
                    <div className="flex items-center gap-1 text-accent text-xs font-bold mb-4">
                      <Star className="w-3 h-3" />
                      Most Popular
                    </div>
                  )}
                  <h3 className="font-heading text-xl font-bold text-dark-section-foreground">{tier.title}</h3>
                  <p className="text-sm text-dark-section-foreground/60 mb-4">{tier.subtitle}</p>
                  <p className="font-heading text-3xl font-bold text-accent mb-6">{tier.investment}</p>
                  <ul className="space-y-2 mb-8 flex-1">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-dark-section-foreground/70">
                        <CheckCircle className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <a href={tier.href} target="_blank" rel="noopener noreferrer">
                    <MotionButton
                      {...buttonSpring}
                      className={`w-full ${tier.highlighted ? "btn-premium" : ""}`}
                      variant={tier.highlighted ? "default" : "outline"}
                    >
                      {tier.cta}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </MotionButton>
                  </a>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* ECOSYSTEM CROSS-LINKS — warm light */}
      <section className="py-16 bg-gradient-to-b from-accent/[0.04] via-background to-accent/[0.06]">
        <div className="container mx-auto px-4">
          <ScrollReveal>
            <div className="max-w-4xl mx-auto text-center space-y-6">
              <h2 className="font-heading text-2xl md:text-3xl font-bold">
                Part of a Larger Ecosystem
              </h2>
              <p className="text-muted-foreground font-body text-lg max-w-2xl mx-auto">
                Coaching is one pillar of the Focused Driven™ ecosystem. Explore faith-centered identity 
                work through Sacred Greeks™ or organizational compliance through FocusOS™.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
                <Link to="/focus-driven-coaching">
                  <MotionButton variant="outline" size="lg" {...buttonSpring} className="w-full sm:w-auto">
                    <Layers className="w-5 h-5 mr-2" />
                    Explore All 15 Models
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </MotionButton>
                </Link>
                <Link to="/sacred-greeks">
                  <MotionButton variant="outline" size="lg" {...buttonSpring} className="w-full sm:w-auto">
                    <Heart className="w-5 h-5 mr-2" />
                    Sacred Greeks™
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </MotionButton>
                </Link>
                <Link to="/focused-driven-compliance">
                  <MotionButton variant="outline" size="lg" {...buttonSpring} className="w-full sm:w-auto">
                    <Shield className="w-5 h-5 mr-2" />
                    FocusOS™ & Compliance
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </MotionButton>
                </Link>
              </div>
              <div className="pt-4">
                <Link to="/blog">
                  <Button variant="ghost" size="lg" className="text-accent">
                    <BookOpen className="w-5 h-5 mr-2" />
                    Read Coaching Articles on Our Blog
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* FINAL CTA — dark warm */}
      <section className="relative py-20 overflow-hidden section-glow">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(225,30%,12%)] via-[hsl(225,25%,16%)] to-[hsl(26,65%,20%)]" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <ScrollReveal>
            <Zap className="w-10 h-10 text-accent mx-auto mb-4" />
            <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-dark-section-foreground">
              Your Coaching Practice Deserves Better Tools
            </h2>
            <p className="font-body text-xl text-dark-section-foreground/80 mb-8 max-w-2xl mx-auto">
              Join 1,000+ coaches who invested in their transformation and stopped juggling apps. 
              Start free today or book a mentorship call with Dr. Montgomery.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="https://www.focuseddriven.com/account/signup" target="_blank" rel="noopener noreferrer">
                <MotionButton size="lg" {...buttonSpring} className="btn-premium text-base px-8 py-6">
                  <Target className="w-5 h-5 mr-2" />
                  Start Your Practice Free
                </MotionButton>
              </a>
              <a href="https://www.focuseddriven.com/packages" target="_blank" rel="noopener noreferrer">
                <MotionButton size="lg" variant="outline" {...buttonSpring} className="text-base px-8 py-6 border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10">
                  <Calendar className="w-5 h-5 mr-2" />
                  Book a Mentorship Call
                </MotionButton>
              </a>
            </div>
          </ScrollReveal>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CoachingForCoaches;
