import { Helmet } from "react-helmet-async";
import {
  ExternalLink, Sparkles, Users, BarChart3, Video, Brain, Layout,
  ArrowRight, Heart, Target, Zap, BookOpen, Mic, Shield, CheckCircle2,
  Calendar, MessageSquare, Star, TrendingUp, Award, Compass
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";
import Header from "@/components/Header";

const MotionButton = motion.create(Button);

const platformFeatures = [
  { icon: Users, title: "Client Management", desc: "Manage unlimited clients with detailed profiles, progress tracking, and session history." },
  { icon: Layout, title: "15+ Coaching Frameworks", desc: "GROW, TGROW, OSCAR, Wheel of Life, and 12+ more proven methodologies built in." },
  { icon: Sparkles, title: "Clarity Guide AI", desc: "Meet Clair — your 24/7 AI companion to navigate frameworks, prep sessions, and get unstuck." },
  { icon: BarChart3, title: "Business Analytics", desc: "Track revenue, retention, client outcomes, and engagement metrics in real time." },
  { icon: Video, title: "Video Sessions", desc: "Built-in video rooms with session recording for seamless remote coaching." },
  { icon: Calendar, title: "Booking & Scheduling", desc: "Integrated appointment scheduling with automated reminders and follow-ups." },
  { icon: Target, title: "Goal Tracking", desc: "Help clients set, track, and achieve goals across all life areas with visual progress." },
  { icon: Heart, title: "Daily Check-ins", desc: "Habit tracking, gratitude journaling, vision boarding, and weekly review tools." },
  { icon: BookOpen, title: "Coaching Packages", desc: "Build tiered coaching packages, manage payments, and onboard clients seamlessly." },
];

const pillars = [
  {
    icon: Compass,
    title: "Clarity",
    accent: "text-accent",
    bg: "bg-accent/10",
    desc: "Know exactly where you're going, why it matters, and what success looks like. Clarity cuts through confusion and creates focus.",
  },
  {
    icon: Zap,
    title: "Agency",
    accent: "text-secondary",
    bg: "bg-secondary/10",
    desc: "Take ownership of your choices and actions. Agency empowers you to move from \"I CAN'T\" to \"I WILL\" with confidence.",
  },
  {
    icon: TrendingUp,
    title: "Influence",
    accent: "text-primary",
    bg: "bg-primary/10",
    desc: "Lead with impact. Influence is the natural result of clarity and agency, creating lasting change in yourself and others.",
  },
];

const services = [
  {
    icon: Heart,
    title: "Lifestyle Coaching",
    subtitle: "Transform I CAN'T into I WILL",
    items: ["Weekly 1:1 coaching sessions", "GROW Model framework guidance", "Daily check-ins & habit tracking", "Access to Focused Driven® methodology"],
    price: "Starting at $500/mo",
    ideal: "Leaders, professionals, and anyone ready to transform limiting beliefs",
  },
  {
    icon: BookOpen,
    title: "Book Writing Coaching",
    subtitle: "From Concept to Published Author",
    items: ["Clarify your book's core message", "Chapter-by-chapter outlines", "Consistent writing routines", "Navigate publishing options"],
    price: "Custom packages",
    ideal: "Experts, thought leaders, and storytellers ready to publish",
  },
  {
    icon: Mic,
    title: "Speaking & Training",
    subtitle: "Inspire Action Through Powerful Messages",
    items: ["Customized keynote development", "Interactive workshop design", "Stage presence coaching", "Post-event follow-up resources"],
    price: "Contact for fees",
    ideal: "Conferences, organizations, and Greek Life events",
  },
];

const testimonials = [
  {
    quote: "Dr. Montgomery's coaching helped me go from 'I can't lead my team' to 'I will build a culture of excellence.' The transformation has been incredible.",
    name: "Michael R.",
    role: "Executive Director",
  },
  {
    quote: "The book coaching process was exactly what I needed. I went from scattered ideas to a published book in 12 months. Highly recommend!",
    name: "Sarah K.",
    role: "Author & Consultant",
  },
  {
    quote: "His keynote at our conference was powerful. Our members are still talking about it months later. The PROOF Framework resonated deeply.",
    name: "James L.",
    role: "Fraternity Chapter President",
  },
];

const specialtyPrograms = [
  { icon: Shield, title: "Sacred Greeks Movement", tag: "Faith & Culture", desc: "Rediscover how faith and fraternity can coexist with purpose and power." },
  { icon: Award, title: "The PROOF Framework", tag: "Faith & Culture", desc: "Defend your faith while engaging cultural traditions through Process, Rituals, Oaths, Obscurity, and Founding." },
  { icon: MessageSquare, title: "Sacred Greeks Skool", tag: "Community", desc: "Online learning community for believers in Greek Life to grow in faith and fraternity." },
  { icon: TrendingUp, title: "Business Clarity Intensive™", tag: "Compliance & HR", desc: "Build trust, structure, and engagement within your organization through proven systems." },
];

const ClarityAppEmbed = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Focused Driven Clarity App | Dr. Lyman Montgomery</title>
        <meta name="description" content="The complete coaching platform by Dr. Lyman Montgomery — 15+ frameworks, AI guidance, client management, analytics, and daily tools to transform leaders from I CAN'T to I WILL." />
        <link rel="canonical" href="https://www.coachlyman.com/clarity-app" />
        <meta property="og:title" content="Focused Driven Clarity App | Dr. Lyman Montgomery" />
        <meta property="og:description" content="Transform leaders from I CAN'T to I WILL — the complete coaching ecosystem with 15+ frameworks, AI guidance, and business tools." />
        <meta property="og:url" content="https://www.coachlyman.com/clarity-app" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Focused Driven Clarity App" />
        <meta name="twitter:description" content="The complete coaching platform for clarity, growth, and transformation." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
      </Helmet>

      <Header />

      {/* ── Hero ── */}
      <section className="relative py-28 md:py-40 overflow-hidden bg-dark-section">
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(225,30%,8%)] via-[hsl(225,30%,14%)] to-[hsl(250,30%,12%)]" />
        <div className="absolute top-20 right-10 w-[500px] h-[500px] bg-accent/8 rounded-full blur-[120px]" />
        <div className="absolute -bottom-20 -left-20 w-[400px] h-[400px] bg-secondary/8 rounded-full blur-[100px]" />

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            variants={staggerContainer(0.12)}
            initial="hidden"
            animate="visible"
            className="max-w-4xl mx-auto text-center space-y-8"
          >
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 text-accent font-semibold px-5 py-2.5 rounded-full text-sm backdrop-blur-sm">
              <Sparkles className="w-4 h-4" />
              Your Daily Coaching Hub by Focused Driven Lifestyle Coaching, LLC
            </motion.div>

            <motion.h1 variants={fadeUp} className="font-heading text-4xl md:text-6xl lg:text-7xl font-bold text-dark-section-foreground leading-[1.05]">
              Focused Driven{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent via-accent to-secondary">
                Clarity
              </span>
            </motion.h1>

            <motion.p variants={fadeUp} className="text-lg md:text-xl text-dark-section-foreground/70 font-body max-w-2xl mx-auto leading-relaxed" style={{ textWrap: "pretty" as any }}>
              The complete platform for coaches and leaders to transform from{" "}
              <span className="text-dark-section-foreground font-semibold">"I CAN'T"</span> to{" "}
              <span className="text-accent font-bold">"I WILL™"</span> — through clarity, agency, and influence.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-wrap gap-4 justify-center text-sm text-dark-section-foreground/50 font-body">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-accent" /> 15+ Frameworks</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-accent" /> AI Clarity Guide</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-accent" /> Faith-Centered</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-accent" /> Free Plan Available</span>
            </motion.div>

            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <a href="https://www.focuseddriven.com" target="_blank" rel="noopener noreferrer">
                <MotionButton
                  size="lg"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-base px-8 py-6 shadow-xl shadow-accent/20 group"
                >
                  Launch Clarity App
                  <ExternalLink className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-0.5" />
                </MotionButton>
              </a>
              <a href="https://www.focuseddriven.com/account/signup" target="_blank" rel="noopener noreferrer">
                <MotionButton
                  size="lg"
                  variant="outline"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="border-dark-section-foreground/25 text-dark-section-foreground hover:bg-dark-section-foreground/10 font-semibold text-base px-8 py-6"
                >
                  Start Free — No Credit Card
                  <ArrowRight className="ml-2 w-5 h-5" />
                </MotionButton>
              </a>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Framework Pillars ── */}
      <section className="py-20 md:py-28 bg-background">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <p className="text-accent font-bold uppercase tracking-[0.2em] text-xs mb-3">The Focused Driven Framework</p>
            <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
              Three Pillars of Transformation
            </h2>
            <p className="text-muted-foreground font-body max-w-2xl mx-auto text-lg">
              Built on the methodology from the <em>Focused Driven Lifestyle</em> book by Dr. Lyman Montgomery.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {pillars.map((p, i) => {
              const Icon = p.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.12 }}
                >
                  <Card className="h-full border-2 hover:border-accent/30 transition-all duration-300 text-center p-8 group">
                    <div className={`w-16 h-16 rounded-2xl ${p.bg} flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform`}>
                      <Icon className={`w-8 h-8 ${p.accent}`} />
                    </div>
                    <h3 className="font-heading text-2xl font-bold mb-3">{p.title}</h3>
                    <p className="text-muted-foreground font-body leading-relaxed">{p.desc}</p>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mt-12 text-center">
            <Card className="inline-block border-accent/20 bg-accent/5 px-8 py-5">
              <p className="text-foreground font-body text-base md:text-lg max-w-2xl">
                <strong>This isn't just positive thinking</strong> — it's a structured approach to identifying barriers, building agency, and creating sustainable momentum in your leadership journey.
              </p>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* ── Platform Features ── */}
      <section className="py-20 md:py-28 bg-dark-section">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <p className="text-accent font-bold uppercase tracking-[0.2em] text-xs mb-3">Platform Capabilities</p>
            <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-dark-section-foreground mb-4">
              Everything You Need in One Place
            </h2>
            <p className="text-dark-section-foreground/60 font-body max-w-2xl mx-auto text-lg">
              Stop juggling multiple apps. Manage your entire coaching practice from a single, powerful platform.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {platformFeatures.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                >
                  <div className="h-full rounded-xl border border-dark-section-foreground/10 bg-dark-section-foreground/5 p-6 hover:border-accent/30 hover:bg-dark-section-foreground/8 transition-all duration-300 group">
                    <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Icon className="w-6 h-6 text-accent" />
                    </div>
                    <h3 className="font-heading text-lg font-bold text-dark-section-foreground mb-2">{f.title}</h3>
                    <p className="text-sm text-dark-section-foreground/60 font-body leading-relaxed">{f.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── For Coaches / For Leaders ── */}
      <section className="py-20 md:py-28 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto">
            {[
              {
                title: "For Coaches",
                icon: Users,
                items: [
                  "Manage clients and track their progress",
                  "Record sessions using proven frameworks (GROW, TGROW, OSCAR)",
                  "Build coaching packages and manage payments",
                  "Access analytics and insights on client engagement",
                ],
              },
              {
                title: "For Leaders",
                icon: Target,
                items: [
                  "Daily check-ins to build clarity and focus",
                  "Goal tracking across all life areas",
                  "Habit tracking, gratitude journaling, and vision boarding",
                  "Weekly reviews to reflect and plan with intention",
                ],
              },
            ].map((group, gi) => {
              const GIcon = group.icon;
              return (
                <motion.div
                  key={gi}
                  initial={{ opacity: 0, x: gi === 0 ? -30 : 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                >
                  <Card className="h-full border-2 p-8">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                        <GIcon className="w-6 h-6 text-accent" />
                      </div>
                      <h3 className="font-heading text-2xl font-bold">{group.title}</h3>
                    </div>
                    <ul className="space-y-4">
                      {group.items.map((item, ii) => (
                        <li key={ii} className="flex items-start gap-3 font-body text-muted-foreground">
                          <CheckCircle2 className="w-5 h-5 text-accent shrink-0 mt-0.5" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Featured Pro Tool: AI Persona Builder ── */}
      <section className="py-20 md:py-24 bg-background">
        <div className="container mx-auto px-4 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-3xl bg-gradient-to-br from-[hsl(225,30%,12%)] via-[hsl(250,30%,14%)] to-[hsl(225,30%,10%)] border border-accent/20 p-8 md:p-12 shadow-2xl"
          >
            <div className="grid lg:grid-cols-[1.1fr_1fr] gap-10 items-center">
              <div>
                <span className="inline-flex items-center gap-2 bg-accent/15 border border-accent/30 text-accent font-semibold px-4 py-1.5 rounded-full text-xs mb-5">
                  <Sparkles className="w-3.5 h-3.5" /> New • Clarity Pro Exclusive
                </span>
                <h2 className="font-heading text-3xl md:text-4xl font-bold text-dark-section-foreground mb-4 leading-tight">
                  AI Persona Builder — Your Always-On Market Researcher
                </h2>
                <p className="text-dark-section-foreground/70 font-body text-lg mb-6">
                  Generate research-grade audience dossiers in 90 seconds. Demographics, psychographics, fears, aspirations, buying triggers — synthesized by AI and grounded with live web data.
                </p>
                <ul className="space-y-2 mb-8">
                  {[
                    "Replaces $500 to $2,000 market research engagements",
                    "Geographic targeting: National, International, States, Cities",
                    "Save unlimited personas, refresh anytime",
                  ].map((f) => (
                    <li key={f} className="flex items-start gap-2 text-dark-section-foreground/80 font-body">
                      <CheckCircle2 className="w-4 h-4 text-accent mt-1 shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
                <a href="/clarity-app/persona-builder">
                  <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold">
                    Try the Persona Builder <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </a>
              </div>
              <div className="hidden lg:block">
                <div className="rounded-2xl bg-dark-section-foreground/5 border border-dark-section-foreground/10 p-6 backdrop-blur-sm">
                  <div className="flex items-center gap-2 mb-4 text-accent text-xs font-semibold uppercase tracking-wider">
                    <Brain className="w-4 h-4" /> Sample Persona
                  </div>
                  <div className="text-dark-section-foreground font-heading text-xl font-bold mb-2">
                    Sarah, the Scaling Coach
                  </div>
                  <div className="text-dark-section-foreground/60 text-sm mb-4 font-body">
                    Female, 34 to 48 • $95K to $180K revenue • US and UK metros
                  </div>
                  <div className="space-y-2 text-sm font-body">
                    <div className="text-dark-section-foreground/80"><span className="text-accent font-semibold">Pain:</span> Trading time for money, plateauing solo</div>
                    <div className="text-dark-section-foreground/80"><span className="text-accent font-semibold">Aspiration:</span> Build a leveraged group program</div>
                    <div className="text-dark-section-foreground/80"><span className="text-accent font-semibold">Trigger:</span> Burnout after a fully booked quarter</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Services ── */}
      <section className="py-20 md:py-28 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <p className="text-accent font-bold uppercase tracking-[0.2em] text-xs mb-3">Coaching Services</p>
            <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
              Work Directly with Dr. Montgomery
            </h2>
            <p className="text-muted-foreground font-body max-w-2xl mx-auto text-lg">
              15+ years of experience. Faith-centered approach. Proven results.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {services.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="h-full border-2 hover:border-accent/30 transition-all duration-300 flex flex-col">
                    <CardContent className="pt-8 pb-6 flex-1 flex flex-col">
                      <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mb-5">
                        <Icon className="w-7 h-7 text-accent" />
                      </div>
                      <h3 className="font-heading text-xl font-bold mb-1">{s.title}</h3>
                      <p className="text-accent font-body text-sm font-medium italic mb-4">{s.subtitle}</p>
                      <ul className="space-y-2 mb-6 flex-1">
                        {s.items.map((item, ii) => (
                          <li key={ii} className="flex items-start gap-2 text-sm text-muted-foreground font-body">
                            <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                            {item}
                          </li>
                        ))}
                      </ul>
                      <div className="border-t pt-4 mt-auto">
                        <p className="text-xs text-muted-foreground font-body mb-1">Investment</p>
                        <p className="font-heading font-bold text-lg">{s.price}</p>
                        <p className="text-xs text-muted-foreground font-body mt-2">Ideal for: {s.ideal}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Specialty Programs ── */}
      <section className="py-20 md:py-28 bg-dark-section">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <p className="text-accent font-bold uppercase tracking-[0.2em] text-xs mb-3">Specialty Programs</p>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-dark-section-foreground mb-4">
              Training & Development
            </h2>
            <p className="text-dark-section-foreground/60 font-body max-w-xl mx-auto">
              Additional offerings for organizations, Greek Life, and faith-based communities.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {specialtyPrograms.map((p, i) => {
              const Icon = p.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                >
                  <div className="h-full rounded-xl border border-dark-section-foreground/10 bg-dark-section-foreground/5 p-6 hover:border-accent/30 transition-all duration-300 group">
                    <div className="flex items-center gap-2 mb-4">
                      <Icon className="w-5 h-5 text-accent" />
                      <span className="text-xs font-bold uppercase tracking-wider text-accent/70">{p.tag}</span>
                    </div>
                    <h3 className="font-heading text-base font-bold text-dark-section-foreground mb-2">{p.title}</h3>
                    <p className="text-sm text-dark-section-foreground/60 font-body leading-relaxed">{p.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section className="py-20 md:py-28 bg-background">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <p className="text-accent font-bold uppercase tracking-[0.2em] text-xs mb-3">Success Stories</p>
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">
              What Clients Say
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="h-full border-2 p-8">
                  <div className="flex gap-1 mb-4">
                    {[...Array(5)].map((_, si) => (
                      <Star key={si} className="w-4 h-4 fill-accent text-accent" />
                    ))}
                  </div>
                  <blockquote className="text-muted-foreground font-body leading-relaxed italic mb-6">
                    "{t.quote}"
                  </blockquote>
                  <div>
                    <p className="font-heading font-bold text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Buy the Book ── */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-3xl mx-auto text-center space-y-6">
            <BookOpen className="w-12 h-12 text-accent mx-auto" />
            <h2 className="font-heading text-2xl md:text-3xl font-bold">
              Get the Book That Started It All
            </h2>
            <p className="text-muted-foreground font-body max-w-xl mx-auto">
              <em>Focused Driven Lifestyle</em> — the companion book to this platform. Start your transformation from "I CAN'T" to "I WILL" today.
            </p>
            <a href="https://a.co/d/6xXlSpV" target="_blank" rel="noopener noreferrer">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold px-8">
                Buy on Amazon
                <ExternalLink className="ml-2 w-4 h-4" />
              </Button>
            </a>
          </motion.div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section className="relative py-24 md:py-32 bg-dark-section overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-[hsl(225,30%,8%)] via-[hsl(225,30%,14%)] to-[hsl(225,30%,10%)]" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-accent/10 rounded-full blur-[120px]" />

        <div className="container mx-auto px-4 relative z-10 text-center space-y-8">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-dark-section-foreground mb-4">
              Ready to Transform Your Leadership?
            </h2>
            <p className="text-dark-section-foreground/60 font-body text-lg max-w-2xl mx-auto mb-8">
              Join thousands of leaders and coaches who are moving from "I CAN'T" to "I WILL" with the Focused Driven platform.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a href="https://www.focuseddriven.com/onboarding" target="_blank" rel="noopener noreferrer">
                <MotionButton
                  size="lg"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-base px-10 py-6 shadow-xl shadow-accent/20 group"
                >
                  Get Started Free
                  <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
                </MotionButton>
              </a>
              <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer">
                <MotionButton
                  size="lg"
                  variant="outline"
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="border-dark-section-foreground/25 text-dark-section-foreground hover:bg-dark-section-foreground/10 font-semibold text-base px-10 py-6"
                >
                  Schedule a Consultation
                </MotionButton>
              </a>
            </div>

            <p className="text-sm text-dark-section-foreground/40 font-body pt-4">
              Focused Driven® and Focused Driven Lifestyle® are registered trademarks of Focused Driven Lifestyle Coaching, LLC.
            </p>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default ClarityAppEmbed;
