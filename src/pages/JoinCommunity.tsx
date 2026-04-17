import { useState, useCallback } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight, CheckCircle, Users, BookOpen, Calendar, Award,
  Sparkles, Target, Shield, Heart, Zap, Crown, Quote, Star, ChevronLeft, ChevronRight,
} from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { staggerContainer, fadeUp, lineGrow } from "@/lib/motion";
import drLyman from "@/assets/dr-lyman-headshot.webp";

const benefits = [
  { icon: BookOpen, title: "Leadership Courses", desc: "Self-paced training on coaching, compliance, and faith-driven leadership" },
  { icon: Calendar, title: "Live Events", desc: "Monthly roundtables, workshops, and exclusive retreats" },
  { icon: Users, title: "Community Spaces", desc: "Connect with like-minded leaders in focused discussion groups" },
  { icon: Award, title: "Certificates", desc: "Earn completion certificates you can share and download" },
  { icon: Target, title: "Personalized Pathway", desc: "Content tailored to your goals — coaching, Sacred Greeks, or compliance" },
  { icon: Sparkles, title: "Free to Start", desc: "Full access to free-tier courses, events, and community — no card required" },
];

const stats = [
  { value: "500+", label: "Leaders Impacted" },
  { value: "3", label: "Focused Pathways" },
  { value: "15+", label: "Courses & Growing" },
  { value: "100%", label: "Free to Start" },
];

const pathways = [
  { icon: Target, name: "Focused Driven™ Coaching", desc: "Clarity for your calling", color: "text-accent" },
  { icon: Heart, name: "Sacred Greeks™", desc: "Faith meets fraternal identity", color: "text-secondary" },
  { icon: Shield, name: "FocusOS™ Compliance", desc: "Systems for your mission", color: "text-accent" },
];

const testimonials = [
  {
    name: "Marcus T.",
    role: "Executive Coach & Pastor",
    pathway: "Coaching",
    badge: "Clarity in 30 days",
    quote: "Before joining, I was juggling ministry and consulting with no clear direction. The Focused Driven pathway gave me a system to prioritize, and within a month I had my first paid coaching retainer.",
    stars: 5,
  },
  {
    name: "Keisha R.",
    role: "HR Director, Healthcare",
    pathway: "Compliance",
    badge: "Zero audit findings",
    quote: "The compliance training modules were exactly what my team needed. We went from scrambling before audits to passing with zero findings. The community support made all the difference.",
    stars: 5,
  },
  {
    name: "Darnell W.",
    role: "Fraternity Chapter Advisor",
    pathway: "Sacred Greeks",
    badge: "Chapter revitalized",
    quote: "Sacred Greeks helped me reconnect my fraternal identity with my faith. The podcast episodes and community discussions gave me language for things I'd been feeling for years.",
    stars: 5,
  },
  {
    name: "Angela M.",
    role: "Nonprofit Founder",
    pathway: "Coaching",
    badge: "2x revenue in 90 days",
    quote: "Coach Lyman's methods are practical, not theoretical. I doubled my nonprofit's fundraising within a quarter using the PROOF framework from the coaching pathway.",
    stars: 5,
  },
  {
    name: "James P.",
    role: "Corporate Trainer",
    pathway: "Compliance",
    badge: "Promoted to VP",
    quote: "The HR compliance courses gave me the edge I needed. My employer noticed the certifications and within 6 months I was promoted to VP of People Operations.",
    stars: 5,
  },
  {
    name: "Tamara L.",
    role: "Life Coach & Author",
    pathway: "Sacred Greeks",
    badge: "Published first book",
    quote: "The community here is unlike anything I've experienced. Real accountability, real vulnerability. I finished my first book with encouragement from leaders in this network.",
    stars: 5,
  },
];

const pathwayColors: Record<string, string> = {
  Coaching: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  "Sacred Greeks": "bg-rose-500/10 text-rose-400 border-rose-500/20",
  Compliance: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
};

const JoinCommunity = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const refCode = searchParams.get("ref");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, align: "start" });
  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const handleQuickSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !name) {
      toast.error("Please enter your name and email");
      return;
    }
    setLoading(true);
    try {
      // Save as lead first
      await supabase.from("email_subscribers").insert({
        email: email.trim(),
        name: name.trim(),
        source: refCode ? `referral_${refCode}` : "community_landing",
      });
      // Store signup details for after funnel
      sessionStorage.setItem("funnel_email", email.trim());
      sessionStorage.setItem("funnel_name", name.trim());
      if (refCode) sessionStorage.setItem("funnel_ref", refCode);
      // Redirect to funnel flow before account creation
      toast.success("Great! We have a special offer for you.");
      navigate("/funnel/join-funnel");
    } catch {
      navigate(`/login?signup=true&email=${encodeURIComponent(email.trim())}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Join the Leadership Network | Coach Lyman Montgomery</title>
        <meta name="description" content="Join Coach Lyman's Leadership Network — free courses, live events, community spaces, and personalized pathways for faith-driven leaders. Start free today." />
        <link rel="canonical" href="https://www.coachlyman.com/join" />
        <meta property="og:title" content="Join the Leadership Network | Coach Lyman" />
        <meta property="og:description" content="Free courses, live events, and a community of focused leaders. Join now." />
        <meta property="og:url" content="https://coachlyman.com/join" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <script type="application/ld+json">{`{
          "@context":"https://schema.org",
          "@type":"WebPage",
          "name":"Join the Leadership Network",
          "description":"Free membership community for faith-driven leaders — courses, events, coaching, and more.",
          "url":"https://coachlyman.com/join"
        }`}</script>
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "Join Community" }]} />

      <main>
        {/* ── HERO ── */}
        <section className="relative min-h-[85vh] flex items-center overflow-hidden bg-dark-section">
          {/* Background accents */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/[0.08] rounded-full blur-[120px]" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary/[0.06] rounded-full blur-[100px]" />

          <div className="container mx-auto px-4 relative z-10 py-28">
            <motion.div
              variants={staggerContainer(0.12)}
              initial="hidden"
              animate="visible"
              className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-16 items-center"
            >
              {/* Left — copy */}
              <div className="space-y-6">
                <motion.div variants={lineGrow} className="w-12 h-1 bg-gradient-to-r from-accent to-secondary rounded-full" />
                <motion.div variants={fadeUp}>
                  <Badge className="bg-accent/10 text-accent border-accent/20 font-body text-xs tracking-wide mb-4">
                    Free to Join • No Credit Card
                  </Badge>
                </motion.div>
                <motion.h1 variants={fadeUp} className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold leading-[1.1] text-dark-section-foreground">
                  Your Leadership{" "}
                  <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">
                    Starts Here
                  </span>
                </motion.h1>
                <motion.p variants={fadeUp} className="font-body text-lg text-dark-section-foreground/70 leading-relaxed max-w-lg">
                  Join a community of focused, faith-driven leaders getting clarity for their calling and systems for their mission — with free courses, live events, and personalized coaching pathways.
                </motion.p>

                {/* Quick signup form */}
                <motion.form variants={fadeUp} onSubmit={handleQuickSignup} className="flex flex-col sm:flex-row gap-3 pt-2 max-w-md">
                  <Input
                    type="text"
                    placeholder="Your first name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-dark-section-foreground/10 border-dark-section-foreground/20 text-dark-section-foreground placeholder:text-dark-section-foreground/40 h-12"
                    required
                  />
                  <Input
                    type="email"
                    placeholder="Your best email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-dark-section-foreground/10 border-dark-section-foreground/20 text-dark-section-foreground placeholder:text-dark-section-foreground/40 h-12"
                    required
                  />
                  <Button type="submit" disabled={loading} size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold h-12 px-6 whitespace-nowrap">
                    {loading ? "..." : "Join Free"}
                    <ArrowRight className="ml-1 w-4 h-4" />
                  </Button>
                </motion.form>
                <motion.p variants={fadeUp} className="text-xs text-dark-section-foreground/40 font-body">
                  Already a member?{" "}
                  <Link to="/login?redirect=/network" className="text-accent hover:underline">Sign in here</Link>
                </motion.p>
              </div>

              {/* Right — social proof card */}
              <motion.div variants={fadeUp} className="relative hidden lg:block">
                <div className="absolute -inset-4 bg-gradient-to-br from-accent/20 to-secondary/10 rounded-3xl blur-2xl" />
                <Card className="relative bg-dark-section-foreground/[0.05] border-dark-section-foreground/10 backdrop-blur-sm rounded-2xl overflow-hidden">
                  <CardContent className="p-8 space-y-6">
                    <div className="flex items-center gap-4">
                      <img src={drLyman} alt="Dr. Lyman Montgomery" className="w-16 h-16 rounded-full object-cover border-2 border-accent/30" />
                      <div>
                        <p className="font-heading text-lg font-bold text-dark-section-foreground">Dr. Lyman Montgomery</p>
                        <p className="text-sm text-dark-section-foreground/60 font-body">Founder & Coach</p>
                      </div>
                    </div>
                    <p className="text-dark-section-foreground/80 font-body italic leading-relaxed">
                      "I built this network for one reason — to give leaders like you the tools, community, and accountability to stop drifting and start leading with purpose."
                    </p>
                    <div className="grid grid-cols-2 gap-4 pt-2">
                      {stats.map((s) => (
                        <div key={s.label} className="text-center">
                          <p className="font-heading text-2xl font-bold text-accent">{s.value}</p>
                          <p className="text-xs text-dark-section-foreground/50 font-body">{s.label}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ── WHAT YOU GET ── */}
        <section className="py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div
              variants={staggerContainer(0.1)}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              className="max-w-6xl mx-auto"
            >
              <motion.div variants={fadeUp} className="text-center mb-16">
                <div className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mx-auto mb-6 rounded-full" />
                <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">
                  Everything You Need to{" "}
                  <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">Lead with Clarity</span>
                </h2>
                <p className="text-muted-foreground font-body text-lg max-w-2xl mx-auto">
                  All included in your free membership. Upgrade to Premium for full access to every course, event, and exclusive resource.
                </p>
              </motion.div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {benefits.map((b, i) => (
                  <motion.div key={b.title} variants={fadeUp}>
                    <Card className="h-full border-border/40 hover:border-accent/30 hover:shadow-lg transition-all duration-300 group">
                      <CardContent className="p-6 flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center shrink-0 group-hover:bg-accent/20 transition-colors">
                          <b.icon className="w-6 h-6 text-accent" />
                        </div>
                        <div>
                          <h3 className="font-heading text-lg font-bold mb-1">{b.title}</h3>
                          <p className="text-sm text-muted-foreground font-body leading-relaxed">{b.desc}</p>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── CHOOSE YOUR PATHWAY ── */}
        <section className="py-24 bg-background">
          <div className="container mx-auto px-4">
            <motion.div
              variants={staggerContainer(0.1)}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              className="max-w-4xl mx-auto text-center"
            >
              <motion.div variants={fadeUp} className="mb-12">
                <div className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mx-auto mb-6 rounded-full" />
                <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">
                  Choose Your <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">Pathway</span>
                </h2>
                <p className="text-muted-foreground font-body text-lg max-w-xl mx-auto">
                  When you join, we'll personalize your dashboard based on your focus area. Not sure where to start? Try the Courage Score.
                </p>
              </motion.div>

              <div className="grid md:grid-cols-3 gap-6 mb-8">
                {pathways.map((p) => (
                  <motion.div key={p.name} variants={fadeUp}>
                    <Card className="h-full border-border/40 hover:border-accent/30 hover:shadow-md transition-all duration-300 text-center">
                      <CardContent className="p-8">
                        <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-4">
                          <p.icon className={`w-7 h-7 ${p.color}`} />
                        </div>
                        <h3 className="font-heading text-lg font-bold mb-2">{p.name}</h3>
                        <p className="text-sm text-muted-foreground font-body">{p.desc}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>

              <motion.div variants={fadeUp}>
                <Link to="/quizzes">
                  <Button variant="outline" size="lg" className="border-accent/30 text-accent hover:bg-accent/10 font-semibold gap-2">
                    <Zap className="w-4 h-4" />
                    Not Sure? Get Your Courage Score
                  </Button>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ── MEMBER TESTIMONIALS ── */}
        <section className="py-24 bg-muted/20">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6 }}
              className="max-w-6xl mx-auto"
            >
              <div className="text-center mb-12">
                <div className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mx-auto mb-6 rounded-full" />
                <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">
                  Real Leaders.{" "}
                  <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">Real Results.</span>
                </h2>
                <p className="text-muted-foreground font-body text-lg max-w-2xl mx-auto">
                  Hear from members who transformed their leadership through the network.
                </p>
              </div>

              {/* Carousel */}
              <div className="relative">
                <div className="overflow-hidden" ref={emblaRef}>
                  <div className="flex gap-6">
                    {testimonials.map((t, i) => (
                      <div key={i} className="flex-[0_0_100%] min-w-0 sm:flex-[0_0_50%] lg:flex-[0_0_33.33%]">
                        <Card className="h-full border-border/40 hover:border-accent/20 transition-all duration-300">
                          <CardContent className="p-6 flex flex-col h-full">
                            {/* Stars */}
                            <div className="flex gap-0.5 mb-3">
                              {Array.from({ length: t.stars }).map((_, si) => (
                                <Star key={si} className="w-4 h-4 fill-amber-400 text-amber-400" />
                              ))}
                            </div>

                            {/* Quote */}
                            <div className="relative flex-1 mb-4">
                              <Quote className="absolute -top-1 -left-1 w-6 h-6 text-accent/15" />
                              <p className="text-sm text-foreground/80 font-body leading-relaxed pl-5 break-words">
                                {t.quote}
                              </p>
                            </div>

                            {/* Result badge */}
                            <Badge className={`w-fit mb-4 text-xs font-medium border ${pathwayColors[t.pathway] || "bg-accent/10 text-accent border-accent/20"}`}>
                              {t.badge}
                            </Badge>

                            {/* Author */}
                            <div className="border-t border-border/40 pt-3 mt-auto">
                              <p className="font-heading text-sm font-bold">{t.name}</p>
                              <p className="text-xs text-muted-foreground font-body">{t.role}</p>
                              <p className="text-[10px] uppercase tracking-wider text-accent/60 font-semibold mt-1">{t.pathway} Pathway</p>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Nav buttons */}
                <div className="flex justify-center gap-3 mt-8">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={scrollPrev}
                    className="rounded-full border-border/50 hover:bg-accent/10 hover:border-accent/30 transition-colors"
                    aria-label="Previous testimonial"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={scrollNext}
                    className="rounded-full border-border/50 hover:bg-accent/10 hover:border-accent/30 transition-colors"
                    aria-label="Next testimonial"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── FREE vs PREMIUM ── */}
        <section className="py-24 bg-dark-section">
          <div className="container mx-auto px-4">
            <motion.div
              variants={staggerContainer(0.1)}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              className="max-w-4xl mx-auto"
            >
              <motion.div variants={fadeUp} className="text-center mb-12">
                <h2 className="font-heading text-3xl md:text-4xl font-bold text-dark-section-foreground mb-4">
                  Start Free. <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">Upgrade When Ready.</span>
                </h2>
              </motion.div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Free */}
                <motion.div variants={fadeUp}>
                  <Card className="h-full bg-dark-section-foreground/[0.05] border-dark-section-foreground/10">
                    <CardContent className="p-8 space-y-4">
                      <Badge className="bg-dark-section-foreground/10 text-dark-section-foreground/70 border-0">Free Forever</Badge>
                      <p className="font-heading text-3xl font-bold text-dark-section-foreground">$0<span className="text-lg font-normal text-dark-section-foreground/50">/mo</span></p>
                      <ul className="space-y-3">
                        {["Free-tier courses", "Community access", "Monthly events", "Pathway quiz", "Leadership dashboard"].map((f) => (
                          <li key={f} className="flex items-center gap-2 text-sm text-dark-section-foreground/70 font-body">
                            <CheckCircle className="w-4 h-4 text-accent shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                      <Link to="/login?signup=true&redirect=/network" className="block pt-2">
                        <Button className="w-full bg-dark-section-foreground/10 hover:bg-dark-section-foreground/20 text-dark-section-foreground border border-dark-section-foreground/20" size="lg">
                          Get Started Free
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Premium */}
                <motion.div variants={fadeUp}>
                  <Card className="h-full bg-gradient-to-br from-accent/10 to-secondary/5 border-accent/30 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-2xl" />
                    <CardContent className="p-8 space-y-4 relative">
                      <Badge className="bg-accent/20 text-accent border-accent/30">
                        <Crown className="w-3 h-3 mr-1" />
                        Premium
                      </Badge>
                      <p className="font-heading text-3xl font-bold text-dark-section-foreground">$29<span className="text-lg font-normal text-dark-section-foreground/50">/mo</span></p>
                      <ul className="space-y-3">
                        {["All free features", "Every premium course", "Priority event access", "Downloadable certificates", "1-on-1 coaching discounts", "Exclusive retreats"].map((f) => (
                          <li key={f} className="flex items-center gap-2 text-sm text-dark-section-foreground/70 font-body">
                            <CheckCircle className="w-4 h-4 text-accent shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                      <Link to="/network/membership" className="block pt-2">
                        <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold" size="lg">
                          Upgrade to Premium
                          <ArrowRight className="ml-1 w-4 h-4" />
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── FINAL CTA ── */}
        <section className="py-24 bg-background">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl mx-auto text-center space-y-6"
            >
              <div className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mx-auto rounded-full" />
              <h2 className="font-heading text-3xl md:text-4xl font-bold">
                Ready to Lead with <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">Purpose?</span>
              </h2>
              <p className="text-muted-foreground font-body text-lg">
                Stop drifting. Join hundreds of leaders building clarity, community, and impact — for free.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                <Link to="/login?signup=true&redirect=/network">
                  <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2 px-8">
                    Join the Network Free
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/quizzes">
                  <Button size="lg" variant="outline" className="border-accent/30 text-accent hover:bg-accent/10 font-semibold gap-2 px-8">
                    Take the Quiz First
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default JoinCommunity;
