import { useState, useEffect, useCallback, useRef } from "react";
import confetti from "canvas-confetti";
import { Helmet } from "react-helmet-async";
import { motion, useInView } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ShieldCheck,
  AlertTriangle,
  BookOpen,
  BarChart3,
  Users,
  Clock,
  CheckCircle,
  ArrowRight,
  FileWarning,
  TrendingUp,
  Target,
  Award,
  Monitor,
  Flame,
  Lock,
  XCircle,
  Gift,
  Zap,
  AlertCircle,
  DollarSign,
  Share2,
  Star,
  Sparkles,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { fadeUp, staggerContainer } from "@/lib/motion";
import drLymanHeadshot from "@/assets/dr-lyman-headshot.webp";

const REVENUE_RANGES = [
  "Under $250,000",
  "$250,000 – $500,000",
  "$500,000 – $1,000,000",
  "$1,000,000 – $3,000,000",
  "$3,000,000+",
];

const problems = [
  { icon: FileWarning, text: "Citizenship citations that threaten your certification" },
  { icon: Flame, text: "Leadership burnout from constant crisis management" },
  { icon: AlertTriangle, text: "Documentation chaos across your entire operation" },
  { icon: TrendingUp, text: "Revenue loss from failed reviews and corrective actions" },
  { icon: Lock, text: "Ongoing risk to your agency certification" },
];

const learningOutcomes = [
  "The exact compliance framework elite agencies use to pass reviews with zero citations",
  "How to build a 'review-ready' operation that runs on autopilot — not adrenaline",
  "The documentation system that eliminates 90% of citation risk before surveyors walk in",
  "How to secure funding and leverage business credit to expand your services and grow your agency",
  "A live FocusOS walkthrough: the daily compliance dashboard top agencies rely on",
  "The 3-step scaling model that grows revenue without adding compliance headaches",
];

const walkAways = [
  { icon: ShieldCheck, title: "Your Compliance Audit Checklist", desc: "A plug-and-play checklist to identify and fix gaps before your next review" },
  { icon: Target, title: "The $1M Agency Roadmap", desc: "A clear growth path from reactive survival to proactive, scalable operations" },
  { icon: BarChart3, title: "FocusOS Framework Overview", desc: "See exactly how the system works and how to apply it to your agency immediately" },
  { icon: BookOpen, title: "Citation Prevention Playbook", desc: "The top 10 citation triggers and how to neutralize each one — before surveyors arrive" },
];

const disqualifiers = [
  "Agencies just getting started with no revenue or clients yet",
  "Owners looking for a free quick-fix or 'magic pill' solution",
  "Anyone not willing to invest in systems, training, or professional development",
  "Providers who aren't ready to commit $3,000–$5,000/month for real transformation",
  "People looking for theory — this is for action-takers only",
];

const qualifiers = [
  "Agency owners generating at least several hundred thousand in revenue",
  "Providers who want to build a serious, scalable operation",
  "Leaders who want systems instead of constant crisis management",
  "Owners preparing to scale their agency to the next level",
];


const WEBINAR_DATE = new Date("2026-03-31T11:00:00-04:00"); // March 31, 2026 at 11:00 AM ET
const TOTAL_SEATS = 50;
const SEATS_TAKEN_BASE = 37; // base number of seats taken

function useSeatsRemaining() {
  const [seatsTaken, setSeatsTaken] = useState(SEATS_TAKEN_BASE);
  useEffect(() => {
    // Simulate slow organic fill — adds 1 seat every ~45 min based on page load time
    const hourOfDay = new Date().getHours();
    const dayBoost = hourOfDay >= 9 && hourOfDay <= 17 ? 2 : 0;
    setSeatsTaken(Math.min(TOTAL_SEATS - 3, SEATS_TAKEN_BASE + dayBoost));
  }, []);
  return TOTAL_SEATS - seatsTaken;
}


function useCountdown(target: Date) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = Math.max(0, target.getTime() - now);
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
    isExpired: diff <= 0,
  };
}
/* Animated counter for the cost-of-inaction section */
function CostCounter({ prefix, target, suffix, accent }: { prefix: string; target: number; suffix: string; accent?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    if (target === 0) { setCount(0); return; }
    let start = 0;
    const step = target / (1.8 * 60);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [isInView, target]);

  return (
    <div ref={ref} className={`font-heading text-4xl md:text-5xl font-black tabular-nums ${accent ? 'text-emerald-400' : 'text-white'}`}>
      {prefix}{count.toLocaleString()}{suffix}
    </div>
  );
}

const WebinarRegistration = () => {
  const countdown = useCountdown(WEBINAR_DATE);
  const seatsRemaining = useSeatsRemaining();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    agency_name: "",
    email: "",
    phone: "",
    clients_served: "",
    revenue_range: "",
    biggest_challenge: "",
  });

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const scrollToForm = () => {
    document.getElementById("registration-form")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.first_name || !form.last_name || !form.agency_name || !form.email || !form.phone || !form.clients_served || !form.revenue_range || !form.biggest_challenge) {
      toast.error("Please complete all fields.");
      return;
    }
    setIsSubmitting(true);
    const { error } = await supabase.from("webinar_registrations" as any).insert([form] as any);
    if (error) {
      setIsSubmitting(false);
      toast.error("Registration failed. Please try again.");
      return;
    }
    // Send confirmation + admin notification + auto-enroll in drip sequence (fire-and-forget)
    supabase.functions.invoke("send-webinar-confirmation", {
      body: { first_name: form.first_name, last_name: form.last_name, email: form.email, agency_name: form.agency_name, phone: form.phone },
    }).catch((err) => console.error("Email send error:", err));

    setIsSubmitting(false);
    setSubmitted(true);
    toast.success("You're registered! Check your email for details.");
    // Fire confetti celebration
    const duration = 2500;
    const end = Date.now() + duration;
    const frame = () => {
      confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0 }, colors: ["#d4891a", "#1e2a3a", "#ffffff"] });
      confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1 }, colors: ["#d4891a", "#1e2a3a", "#ffffff"] });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  };

  const RegistrationForm = ({ id }: { id?: string }) => (
    <div id={id} className="space-y-4">
      {/* Early-Bird Bonus Banner */}
      {!submitted && !countdown.isExpired && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-accent/20 border border-accent/40 rounded-xl p-4 space-y-2 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-accent shrink-0" />
            <span className="text-sm font-bold text-white">Early-Bird Bonus — Register Today</span>
          </div>
          <p className="text-xs text-white/80 leading-relaxed">
            The first 50 registrants receive a <strong className="text-white">free 15-minute 1-on-1 Compliance Audit Call</strong> with Dr. Montgomery's team (valued at $500). <span className="text-accent font-semibold">{seatsRemaining} bonus spots left.</span>
          </p>
        </motion.div>
      )}
      <div className="bg-card border border-border rounded-2xl p-6 md:p-8 shadow-xl">
      {submitted ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-12 space-y-4">
          <div className="w-16 h-16 bg-accent/15 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8 text-accent" />
          </div>
          <h3 className="font-heading text-2xl font-bold text-foreground">You're Registered</h3>
          <p className="text-muted-foreground max-w-md mx-auto">We'll send the training details to your email. We look forward to helping your agency operate with confidence.</p>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="first_name" className="text-foreground font-semibold text-sm">First Name *</Label>
              <Input id="first_name" value={form.first_name} onChange={(e) => handleChange("first_name", e.target.value)} maxLength={100} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="last_name" className="text-foreground font-semibold text-sm">Last Name *</Label>
              <Input id="last_name" value={form.last_name} onChange={(e) => handleChange("last_name", e.target.value)} maxLength={100} required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="agency_name" className="text-foreground font-semibold text-sm">Agency Name *</Label>
            <Input id="agency_name" value={form.agency_name} onChange={(e) => handleChange("agency_name", e.target.value)} maxLength={200} required />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground font-semibold text-sm">Email Address *</Label>
              <Input id="email" type="email" value={form.email} onChange={(e) => handleChange("email", e.target.value)} maxLength={255} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-foreground font-semibold text-sm">Phone Number *</Label>
              <Input id="phone" type="tel" value={form.phone} onChange={(e) => handleChange("phone", e.target.value)} maxLength={20} required />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="clients_served" className="text-foreground font-semibold text-sm">Number of Clients Served *</Label>
              <Input id="clients_served" value={form.clients_served} onChange={(e) => handleChange("clients_served", e.target.value)} placeholder="e.g. 25" maxLength={50} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="revenue_range" className="text-foreground font-semibold text-sm">Annual Agency Revenue *</Label>
              <Select value={form.revenue_range} onValueChange={(v) => handleChange("revenue_range", v)}>
                <SelectTrigger><SelectValue placeholder="Select range" /></SelectTrigger>
                <SelectContent>
                  {REVENUE_RANGES.map((r) => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="biggest_challenge" className="text-foreground font-semibold text-sm">Biggest Compliance Challenge *</Label>
            <Textarea id="biggest_challenge" value={form.biggest_challenge} onChange={(e) => handleChange("biggest_challenge", e.target.value)} maxLength={1000} rows={3} placeholder="Describe your biggest compliance or operational challenge..." required />
          </div>
          <Button type="submit" size="lg" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-base py-6" disabled={isSubmitting}>
            {isSubmitting ? "Registering..." : "Reserve My Seat"}
          </Button>
          <p className="text-xs text-muted-foreground text-center">Limited to serious agency owners only. Your information is kept confidential.</p>
        </form>
      )}
      </div>
    </div>
  );

  return (
    <>
      <Helmet>
        <title>By Invitation Only: $1M Agency Blueprint | Coach Lyman</title>
        <meta name="description" content="By invitation only — the $1M Agency Blueprint that turns state reviews into a competitive advantage. Exclusive DODD compliance training by Dr. Lyman Montgomery." />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://www.coachlyman.com/webinar" />
        <meta property="og:title" content="$1M Agency Blueprint | Coach Lyman" />
        <meta property="og:description" content="Turn state reviews into a competitive advantage. Exclusive DODD compliance training by Dr. Lyman Montgomery." />
        <meta property="og:url" content="https://www.coachlyman.com/webinar" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="$1M Agency Blueprint | Coach Lyman" />
        <meta name="twitter:description" content="The compliance training that turns state reviews into your agency's competitive advantage." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* HERO */}
        <section className="relative bg-dark-section text-dark-section-foreground overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-accent/10" />
          <div className="container mx-auto px-4 py-16 md:py-24 relative z-10">
            <div className="max-w-5xl mx-auto">
              <div className="grid lg:grid-cols-5 gap-10 items-start">
                <motion.div variants={staggerContainer(0.1)} initial="hidden" animate="visible" className="lg:col-span-3 space-y-6">
                  <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-accent/15 text-accent px-4 py-2 rounded-full text-sm font-semibold">
                    <Monitor className="w-4 h-4" />
                    Live Online Training · 90 Minutes
                  </motion.div>
                  {/* Seats Remaining Urgency Badge */}
                  {!countdown.isExpired && seatsRemaining <= 15 && (
                    <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-destructive/15 text-destructive px-4 py-2 rounded-full text-sm font-bold animate-pulse">
                      <AlertCircle className="w-4 h-4" />
                      Only {seatsRemaining} seats remaining
                    </motion.div>
                  )}
                  {/* Countdown Timer */}
                  {!countdown.isExpired && (
                    <motion.div variants={fadeUp} className="flex items-center gap-3 flex-wrap">
                      <Clock className="w-4 h-4 text-accent" />
                      <span className="text-sm font-semibold text-dark-section-foreground/70">Training starts in:</span>
                      <div className="flex gap-2">
                        {[
                          { value: countdown.days, label: "Days" },
                          { value: countdown.hours, label: "Hrs" },
                          { value: countdown.minutes, label: "Min" },
                          { value: countdown.seconds, label: "Sec" },
                        ].map((unit) => (
                          <div key={unit.label} className="flex flex-col items-center bg-white/10 border border-white/15 rounded-lg px-3 py-2 min-w-[52px]">
                            <span className="font-heading text-xl font-bold text-accent tabular-nums">{String(unit.value).padStart(2, "0")}</span>
                            <span className="text-[10px] uppercase tracking-wider text-dark-section-foreground/50 font-body">{unit.label}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                  {countdown.isExpired && (
                    <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-destructive/15 text-destructive px-4 py-2 rounded-full text-sm font-semibold">
                      Registration has closed
                    </motion.div>
                  )}
                  <motion.h1 variants={fadeUp} className="font-heading text-3xl md:text-4xl lg:text-[2.6rem] font-bold leading-tight">
                    By Invitation Only: The <span className="text-accent">$1M Agency Blueprint</span> That Turns State Reviews Into a Competitive Advantage
                  </motion.h1>
                  <motion.p variants={fadeUp} className="text-lg text-dark-section-foreground/70 font-body leading-relaxed max-w-2xl">
                    An exclusive 90-minute training revealing the exact compliance system elite DODD agencies use to dominate reviews, eliminate citations, and scale with confidence — while others scramble to survive.
                  </motion.p>
                  <motion.div variants={fadeUp} className="w-full max-w-2xl aspect-video rounded-xl overflow-hidden border border-white/10 shadow-lg">
                    <iframe
                      src="https://www.youtube.com/embed/6kGaL31M4sA"
                      title="DODD Agency Compliance Training"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full"
                      loading="lazy"
                    />
                  </motion.div>
                  <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3 pt-2">
                    <Button onClick={scrollToForm} size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-base px-8 py-6">
                      Reserve My Seat <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                    <p className="text-sm text-dark-section-foreground/50 self-center italic">Limited to serious agency owners only</p>
                  </motion.div>
                </motion.div>
                <motion.div variants={fadeUp} initial="hidden" animate="visible" className="lg:col-span-2 hidden lg:block">
                  <RegistrationForm />
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 1: THE PROBLEM */}
        <section className="py-16 md:py-20 bg-background">
          <div className="container mx-auto px-4">
            <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-4xl mx-auto text-center space-y-6">
              <motion.div variants={fadeUp} className="inline-flex items-center gap-2 text-destructive font-semibold text-sm uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" />
                The Problem
              </motion.div>
              <motion.h2 variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-foreground">
                Most DODD Agencies Are Preparing for Reviews the Wrong Way
              </motion.h2>
              <motion.p variants={fadeUp} className="text-lg text-muted-foreground max-w-3xl mx-auto">
                Many agencies operate in constant reaction mode. Reviews create stress because documentation, training, and compliance monitoring are not structured. Without a proactive system, agencies stay vulnerable to citations, corrective action plans, and potential loss of certification.
              </motion.p>
            </motion.div>
            <motion.div variants={staggerContainer(0.08)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-4xl mx-auto mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {problems.map((p, i) => {
                const Icon = p.icon;
                return (
                  <motion.div key={i} variants={fadeUp} className="flex items-start gap-3 p-5 rounded-xl border border-destructive/20 bg-destructive/5">
                    <div className="w-10 h-10 rounded-lg bg-destructive/15 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-destructive" />
                    </div>
                    <span className="text-sm font-semibold text-foreground leading-snug pt-2">{p.text}</span>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </section>

        {/* SECTION 2: WHAT YOU WILL LEARN */}
        <section className="py-16 md:py-20 bg-muted/50">
          <div className="container mx-auto px-4">
            <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-4xl mx-auto">
              <motion.div variants={fadeUp} className="text-center space-y-4 mb-12">
                <div className="inline-flex items-center gap-2 text-accent font-semibold text-sm uppercase tracking-wider">
                  <BookOpen className="w-4 h-4" />
                  What You'll Learn
                </div>
                <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">
                  Inside This 90-Minute Blueprint Session
                </h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  This isn't a generic overview. You'll get the exact systems, frameworks, and strategies that separate $1M agencies from those barely surviving.
                </p>
              </motion.div>
              <motion.div variants={staggerContainer(0.08)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="space-y-4">
                {learningOutcomes.map((outcome, i) => (
                  <motion.div key={i} variants={fadeUp} className="flex items-start gap-4 p-5 bg-card rounded-xl border border-border shadow-sm">
                    <div className="w-8 h-8 rounded-full bg-accent/15 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-accent font-heading font-bold text-sm">{i + 1}</span>
                    </div>
                    <span className="text-base font-medium text-foreground">{outcome}</span>
                  </motion.div>
                ))}
              </motion.div>
              <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mt-10">
                <Button onClick={scrollToForm} size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-8 py-6">
                  Reserve My Seat <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* SECTION 2B: WHAT YOU WALK AWAY WITH */}
        <section className="py-16 md:py-20 bg-background">
          <div className="container mx-auto px-4">
            <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-4xl mx-auto">
              <motion.div variants={fadeUp} className="text-center space-y-4 mb-12">
                <div className="inline-flex items-center gap-2 text-accent font-semibold text-sm uppercase tracking-wider">
                  <Gift className="w-4 h-4" />
                  What You Walk Away With
                </div>
                <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">
                  You Won't Leave Empty-Handed
                </h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  Every attendee receives actionable tools and resources you can implement the same week.
                </p>
              </motion.div>
              <motion.div variants={staggerContainer(0.08)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid sm:grid-cols-2 gap-5">
                {walkAways.map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <motion.div key={i} variants={fadeUp} className="p-6 rounded-xl bg-card border border-border shadow-sm space-y-3">
                      <div className="w-10 h-10 rounded-lg bg-accent/15 flex items-center justify-center">
                        <Icon className="w-5 h-5 text-accent" />
                      </div>
                      <h4 className="font-heading font-bold text-foreground">{item.title}</h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                    </motion.div>
                  );
                })}
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* SECTION 2B1: VALUE STACK — MYRON GOLDEN STYLE */}
        <section className="py-16 md:py-20 bg-muted/50 border-y border-border">
          <div className="container mx-auto px-4">
            <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-3xl mx-auto">
              <motion.div variants={fadeUp} className="text-center space-y-4 mb-12">
                <div className="inline-flex items-center gap-2 text-accent font-semibold text-sm uppercase tracking-wider">
                  <TrendingUp className="w-4 h-4" />
                  Total Value Breakdown
                </div>
                <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">
                  Here's What You're Really Getting
                </h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  If you hired a compliance consultant to deliver each of these individually, here's what it would cost:
                </p>
              </motion.div>

              <motion.div variants={staggerContainer(0.06)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="space-y-3">
                {[
                  { item: "90-Minute Live Compliance Blueprint Training", value: "$2,500", desc: "Private consulting rate for a strategy session of this depth" },
                  { item: "DODD Review-Ready Compliance Checklist", value: "$497", desc: "Custom audit tool used by top-performing agencies" },
                  { item: "The 5-Point Compliance Framework", value: "$997", desc: "Proprietary system that eliminates citations before they happen" },
                  { item: "Live Q&A with Dr. Montgomery", value: "$500", desc: "Direct access normally reserved for private coaching clients" },
                  { item: "BONUS: 15-Min 1-on-1 Compliance Audit Call", value: "$500", desc: "Personalized gap analysis for early-bird registrants" },
                ].map((row, i) => (
                  <motion.div key={i} variants={fadeUp} className="flex items-center justify-between gap-4 p-4 md:p-5 rounded-xl bg-card border border-border">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground text-sm md:text-base">{row.item}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{row.desc}</p>
                    </div>
                    <span className="text-accent font-heading font-bold text-lg md:text-xl whitespace-nowrap">{row.value}</span>
                  </motion.div>
                ))}
              </motion.div>

              {/* Total + Anchor */}
              <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="mt-8 text-center space-y-6">
                <div className="bg-card border-2 border-accent/30 rounded-2xl p-6 md:p-8 space-y-4">
                  <div className="flex items-center justify-center gap-3">
                    <span className="text-muted-foreground font-medium">Total Real-World Value:</span>
                    <span className="font-heading text-2xl md:text-3xl font-bold text-foreground line-through decoration-destructive decoration-2">$4,994</span>
                  </div>
                  <div className="w-16 h-px bg-border mx-auto" />
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">Your investment today:</p>
                    <div className="flex items-baseline justify-center gap-2">
                      <span className="font-heading text-5xl md:text-6xl font-bold text-accent">FREE</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground max-w-md mx-auto">
                    We're offering this at no cost because we know once you see the framework, you'll want to go deeper. No obligation. No bait-and-switch.
                  </p>
                </div>
                <Button onClick={scrollToForm} size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-8 py-6 text-base">
                  Claim My Free Seat — $4,994 Value <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* SECTION: SOCIAL PROOF — HORMOZI-STYLE TRANSFORMATIONS */}
        <section className="py-16 md:py-20 bg-dark-section text-dark-section-foreground">
          <div className="container mx-auto px-4">
            <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-4xl mx-auto">
              <motion.div variants={fadeUp} className="text-center space-y-4 mb-12">
                <div className="inline-flex items-center gap-2 text-accent font-semibold text-sm uppercase tracking-wider">
                  <Award className="w-4 h-4" />
                  Client Transformations
                </div>
                <h2 className="font-heading text-3xl md:text-4xl font-bold">
                  "People Don't Buy Products. They Buy Transformations."
                </h2>
                <p className="text-dark-section-foreground/60 text-sm">— Myron Golden</p>
              </motion.div>

              <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="space-y-6">
                {/* Testimonial 1 */}
                <motion.div variants={fadeUp} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 md:p-8">
                  <div className="flex items-center gap-1 text-accent mb-4">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                  </div>
                  <div className="grid md:grid-cols-[1fr_auto] gap-6">
                    <div className="space-y-4">
                      <blockquote className="text-dark-section-foreground/90 leading-relaxed text-base md:text-lg">
                        "We were getting <strong className="text-destructive not-italic">3-4 citations every single review</strong> and living in fear of losing our certification. Within 6 months of implementing Dr. Montgomery's framework, we passed our state review with <strong className="text-accent not-italic">zero citations</strong> — for the first time in 11 years. Our revenue went from $380K to <strong className="text-accent not-italic">$1.2M in 18 months</strong> because we could finally focus on growth instead of damage control."
                      </blockquote>
                      <div className="pt-3 border-t border-white/10">
                        <p className="font-heading font-bold text-dark-section-foreground">M. & T. W.</p>
                        <p className="text-sm text-dark-section-foreground/50">Columbus, OH · 52 clients served</p>
                      </div>
                    </div>
                    <div className="flex md:flex-col gap-3 md:gap-2 md:min-w-[140px]">
                      <div className="bg-destructive/20 border border-destructive/30 rounded-lg px-3 py-2 text-center">
                        <p className="text-[10px] uppercase tracking-wider text-destructive/80">Before</p>
                        <p className="font-heading font-bold text-destructive text-lg">$380K</p>
                        <p className="text-[10px] text-dark-section-foreground/40">4 citations/yr</p>
                      </div>
                      <div className="flex items-center justify-center"><ArrowRight className="w-4 h-4 text-accent md:rotate-90" /></div>
                      <div className="bg-accent/20 border border-accent/30 rounded-lg px-3 py-2 text-center">
                        <p className="text-[10px] uppercase tracking-wider text-accent/80">After</p>
                        <p className="font-heading font-bold text-accent text-lg">$1.2M</p>
                        <p className="text-[10px] text-dark-section-foreground/40">0 citations</p>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Testimonial 2 */}
                <motion.div variants={fadeUp} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 md:p-8">
                  <div className="flex items-center gap-1 text-accent mb-4">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                  </div>
                  <div className="grid md:grid-cols-[1fr_auto] gap-6">
                    <div className="space-y-4">
                      <blockquote className="text-dark-section-foreground/90 leading-relaxed text-base md:text-lg">
                        "I was a one-location owner drowning in paperwork, working 70-hour weeks, and terrified of every survey. Dr. Montgomery didn't just fix my compliance — he gave me a <strong className="text-accent not-italic">system that runs on autopilot</strong>. I scaled from 1 to <strong className="text-accent not-italic">3 locations in 14 months</strong> and my team handles reviews without me in the room. That's freedom."
                      </blockquote>
                      <div className="pt-3 border-t border-white/10">
                        <p className="font-heading font-bold text-dark-section-foreground">A. J.</p>
                        <p className="text-sm text-dark-section-foreground/50">Dayton, OH · 1→3 locations</p>
                      </div>
                    </div>
                    <div className="flex md:flex-col gap-3 md:gap-2 md:min-w-[140px]">
                      <div className="bg-destructive/20 border border-destructive/30 rounded-lg px-3 py-2 text-center">
                        <p className="text-[10px] uppercase tracking-wider text-destructive/80">Before</p>
                        <p className="font-heading font-bold text-destructive text-lg">1 loc</p>
                        <p className="text-[10px] text-dark-section-foreground/40">70hr weeks</p>
                      </div>
                      <div className="flex items-center justify-center"><ArrowRight className="w-4 h-4 text-accent md:rotate-90" /></div>
                      <div className="bg-accent/20 border border-accent/30 rounded-lg px-3 py-2 text-center">
                        <p className="text-[10px] uppercase tracking-wider text-accent/80">After</p>
                        <p className="font-heading font-bold text-accent text-lg">3 locs</p>
                        <p className="text-[10px] text-dark-section-foreground/40">40hr weeks</p>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Testimonial 3 */}
                <motion.div variants={fadeUp} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 md:p-8">
                  <div className="flex items-center gap-1 text-accent mb-4">
                    {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                  </div>
                  <div className="grid md:grid-cols-[1fr_auto] gap-6">
                    <div className="space-y-4">
                      <blockquote className="text-dark-section-foreground/90 leading-relaxed text-base md:text-lg">
                        "We almost <strong className="text-destructive not-italic">lost our certification</strong> after a devastating review. A colleague recommended Dr. Montgomery and within 90 days we had a complete compliance overhaul. Our next review? <strong className="text-accent not-italic">Perfect score</strong>. We went from netting $190K to <strong className="text-accent not-italic">$1.9M in 8 months</strong> because referral partners started sending us clients — they trusted our compliance record."
                      </blockquote>
                      <div className="pt-3 border-t border-white/10">
                        <p className="font-heading font-bold text-dark-section-foreground">N. & D. P.</p>
                        <p className="text-sm text-dark-section-foreground/50">Cleveland, OH · 78 clients served</p>
                      </div>
                    </div>
                    <div className="flex md:flex-col gap-3 md:gap-2 md:min-w-[140px]">
                      <div className="bg-destructive/20 border border-destructive/30 rounded-lg px-3 py-2 text-center">
                        <p className="text-[10px] uppercase tracking-wider text-destructive/80">Before</p>
                        <p className="font-heading font-bold text-destructive text-lg">$190K</p>
                        <p className="text-[10px] text-dark-section-foreground/40">Near shutdown</p>
                      </div>
                      <div className="flex items-center justify-center"><ArrowRight className="w-4 h-4 text-accent md:rotate-90" /></div>
                      <div className="bg-accent/20 border border-accent/30 rounded-lg px-3 py-2 text-center">
                        <p className="text-[10px] uppercase tracking-wider text-accent/80">After</p>
                        <p className="font-heading font-bold text-accent text-lg">$1.9M</p>
                        <p className="text-[10px] text-dark-section-foreground/40">Perfect score</p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>

              <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mt-10">
                <Button onClick={scrollToForm} size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-8 py-6">
                  I Want Results Like These <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* SECTION: COST OF INACTION — LOSS AVERSION */}
        <section className="relative py-20 md:py-28 overflow-hidden">
          {/* Dramatic red/dark gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-red-950 via-red-900/95 to-black" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(239,68,68,0.15)_0%,_transparent_60%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(185,28,28,0.2)_0%,_transparent_50%)]" />
          {/* Subtle noise texture */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E\")" }} />

          <div className="container mx-auto px-4 relative z-10">
            <motion.div variants={staggerContainer(0.12)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-5xl mx-auto">
              {/* Section header */}
              <motion.div variants={fadeUp} className="text-center space-y-5 mb-16">
                <motion.div
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.2 }}
                  className="inline-flex items-center gap-2 bg-red-500/20 border border-red-500/30 text-red-300 font-bold text-xs uppercase tracking-[0.2em] px-5 py-2 rounded-full backdrop-blur-sm"
                >
                  <AlertTriangle className="w-4 h-4 animate-pulse" />
                  The Cost of Doing Nothing
                </motion.div>
                <h2 className="font-heading text-4xl md:text-5xl lg:text-6xl font-black text-white leading-tight">
                  What a Failed Review<br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-red-600">Actually Costs You</span>
                </h2>
                <p className="text-red-200/70 max-w-2xl mx-auto text-lg">
                  Most agency owners don't calculate the true cost until it's too late. Here's what's at stake:
                </p>
              </motion.div>

              {/* Animated stat cards */}
              <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { prefix: "$", target: 200, suffix: "K", label: "Lost in contracts & corrective action costs per failed review", icon: FileWarning, color: "from-red-500/20 to-red-700/10 border-red-500/25" },
                  { prefix: "", target: 12, suffix: " mo", label: "Recovery time to rebuild trust with DODD after citations", icon: Clock, color: "from-red-500/15 to-red-800/10 border-red-500/20" },
                  { prefix: "", target: 100, suffix: "%", label: "Of your revenue at risk if certification is revoked", icon: AlertTriangle, color: "from-red-600/20 to-red-900/10 border-red-600/25" },
                  { prefix: "$", target: 0, suffix: "", label: "Cost to attend this training and prevent it all", icon: ShieldCheck, color: "from-emerald-500/20 to-emerald-700/10 border-emerald-500/30", accent: true },
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={i}
                      variants={fadeUp}
                      whileHover={{ scale: 1.05, y: -4 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                      className={`relative p-6 rounded-2xl border bg-gradient-to-b ${item.color} backdrop-blur-sm text-center space-y-3 group`}
                    >
                      {/* Glow effect on hover */}
                      <div className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${item.accent ? 'shadow-[0_0_40px_rgba(16,185,129,0.2)]' : 'shadow-[0_0_40px_rgba(239,68,68,0.15)]'}`} />
                      <Icon className={`w-8 h-8 mx-auto ${item.accent ? 'text-emerald-400' : 'text-red-400'}`} />
                      <CostCounter prefix={item.prefix} target={item.target} suffix={item.suffix} accent={item.accent} />
                      <p className="text-xs text-red-200/60 leading-relaxed">{item.label}</p>
                    </motion.div>
                  );
                })}
              </motion.div>

              {/* Dr. Montgomery quote — more dramatic */}
              <motion.div
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="mt-12 p-8 rounded-2xl bg-gradient-to-r from-red-950/50 to-red-900/30 border border-red-500/20 text-center backdrop-blur-sm relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-red-500 to-red-700" />
                <p className="text-white/90 text-lg md:text-xl font-medium leading-relaxed max-w-3xl mx-auto">
                  "The system cost me <strong className="text-red-400 font-bold">$150,000 in payroll</strong> and <strong className="text-red-400 font-bold">2 years of trial and error</strong> to build. I want to save you the pain, the time, and the six figures it cost me to figure this out."
                </p>
                <p className="text-red-300/60 mt-4 font-medium">— Dr. Lyman A. Montgomery</p>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* SECTION: LIVE-ONLY BONUS — MYSTERY HOOK */}
        <section className="py-16 md:py-20 bg-muted/50 border-y border-border">
          <div className="container mx-auto px-4">
            <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-3xl mx-auto text-center">
              <motion.div variants={fadeUp} className="space-y-4 mb-8">
                <div className="inline-flex items-center gap-2 text-accent font-semibold text-sm uppercase tracking-wider">
                  <Sparkles className="w-4 h-4" />
                  Live Attendance Bonus
                </div>
                <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">
                  Show Up Live and Receive Something That Could Change Your Agency Forever
                </h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  We can't reveal exactly what it is yet — but we can tell you it's worth more than an entire month of consulting.
                </p>
              </motion.div>
              <motion.div variants={fadeUp} className="bg-card border-2 border-accent/30 rounded-2xl p-6 md:p-8 space-y-6">
                <div className="grid sm:grid-cols-3 gap-4">
                  {[
                    { icon: Gift, title: "Mystery Gift", desc: "A resource Dr. Montgomery has never given away publicly — exclusively for live attendees" },
                    { icon: Users, title: "Priority Q&A", desc: "Live attendees get first access to ask Dr. Montgomery anything during the session" },
                    { icon: Award, title: "VIP Replay Access", desc: "Only live attendees receive the full recording + bonus annotations" },
                  ].map((b, i) => {
                    const Icon = b.icon;
                    return (
                      <div key={i} className="p-4 rounded-xl bg-accent/5 border border-accent/15 space-y-2">
                        <Icon className="w-6 h-6 text-accent mx-auto" />
                        <h4 className="font-heading font-bold text-foreground text-sm">{b.title}</h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">{b.desc}</p>
                      </div>
                    );
                  })}
                </div>
                <p className="text-sm text-muted-foreground italic">
                  "These bonuses are <strong className="text-foreground not-italic">not available</strong> if you watch the replay. You must attend live."
                </p>
                <Button onClick={scrollToForm} size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-8 py-6">
                  I'll Be There Live <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* SECTION 2C: DISQUALIFIER — WHO THIS IS NOT FOR */}
        <section className="py-16 md:py-20 bg-muted/50 border-y border-border">
          <div className="container mx-auto px-4">
            <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-4xl mx-auto">
              <motion.div variants={fadeUp} className="text-center space-y-4 mb-12">
                <div className="inline-flex items-center gap-2 text-destructive font-semibold text-sm uppercase tracking-wider">
                  <XCircle className="w-4 h-4" />
                  Fair Warning
                </div>
                <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">
                  This Training Is NOT For Everyone
                </h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  We're selective about who attends because the strategies shared are high-level and require commitment. Please do not register if any of the following apply:
                </p>
              </motion.div>
              <motion.div variants={staggerContainer(0.08)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-3xl mx-auto space-y-3">
                {disqualifiers.map((dq, i) => (
                  <motion.div key={i} variants={fadeUp} className="flex items-start gap-3 p-4 rounded-xl bg-destructive/5 border border-destructive/15">
                    <XCircle className="w-5 h-5 text-destructive mt-0.5 shrink-0" />
                    <span className="text-sm font-medium text-foreground">{dq}</span>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </section>
        <section className="py-16 md:py-20 bg-dark-section text-dark-section-foreground">
          <div className="container mx-auto px-4">
            <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-4xl mx-auto">
              <div className="grid md:grid-cols-3 gap-8 items-center">
                <motion.div variants={fadeUp} className="md:col-span-1">
                  <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                    <img src={drLymanHeadshot} alt="Dr. Lyman A. Montgomery" className="w-full h-auto object-contain" loading="lazy" width="400" height="400" />
                  </div>
                </motion.div>
                <motion.div variants={fadeUp} className="md:col-span-2 space-y-4">
                  <div className="inline-flex items-center gap-2 text-accent text-sm font-semibold uppercase tracking-wider">
                    <Award className="w-4 h-4" />
                    Your Trainer
                  </div>
                  <h2 className="font-heading text-3xl font-bold">Dr. Lyman A. Montgomery</h2>
                  <p className="text-dark-section-foreground/70 leading-relaxed">
                    Dr. Lyman Montgomery has spent over two decades working in the developmental disabilities field. He has trained thousands of professionals and helped agencies navigate the complex regulatory environment of the Department of Developmental Disabilities.
                  </p>
                  <p className="text-dark-section-foreground/70 leading-relaxed">
                    He is the creator of the <strong className="text-accent">FocusOS system</strong>, designed to help agencies stay compliant, organized, and operationally strong.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    {["PhD in HR Management", "50,000+ Trained", "LEAN Six Sigma Black Belt"].map((c) => (
                      <span key={c} className="text-xs font-semibold bg-white/10 border border-white/15 px-3 py-1.5 rounded-lg">{c}</span>
                    ))}
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* SECTION 4: WHO THIS IS FOR */}
        <section className="py-16 md:py-20 bg-background">
          <div className="container mx-auto px-4">
            <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-4xl mx-auto text-center space-y-4 mb-10">
              <motion.div variants={fadeUp} className="inline-flex items-center gap-2 text-accent font-semibold text-sm uppercase tracking-wider">
                <Target className="w-4 h-4" />
                Who This Is For
              </motion.div>
              <motion.h2 variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-foreground">
                This Training Is Designed For
              </motion.h2>
            </motion.div>
            <motion.div variants={staggerContainer(0.08)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-3xl mx-auto grid sm:grid-cols-2 gap-4">
              {qualifiers.map((q, i) => (
                <motion.div key={i} variants={fadeUp} className="flex items-start gap-3 p-5 rounded-xl bg-accent/5 border border-accent/15">
                  <CheckCircle className="w-5 h-5 text-accent mt-0.5 shrink-0" />
                  <span className="text-sm font-medium text-foreground">{q}</span>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* SECTION 6: WEBINAR DETAILS */}
        <section className="py-12 md:py-16 bg-background">
          <div className="container mx-auto px-4">
            <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-3xl mx-auto">
              <motion.div variants={fadeUp} className="grid sm:grid-cols-3 gap-6 text-center">
                <div className="p-6 rounded-xl bg-card border border-border shadow-sm space-y-3">
                  <Monitor className="w-8 h-8 text-accent mx-auto" />
                  <h4 className="font-heading font-bold text-foreground">Live Online</h4>
                  <p className="text-sm text-muted-foreground">Private virtual training session</p>
                </div>
                <div className="p-6 rounded-xl bg-card border border-border shadow-sm space-y-3">
                  <Clock className="w-8 h-8 text-accent mx-auto" />
                  <h4 className="font-heading font-bold text-foreground">90 Minutes</h4>
                  <p className="text-sm text-muted-foreground">Focused and actionable content</p>
                </div>
                <div className="p-6 rounded-xl bg-card border border-border shadow-sm space-y-3">
                  <BarChart3 className="w-8 h-8 text-accent mx-auto" />
                  <h4 className="font-heading font-bold text-foreground">FocusOS Walkthrough</h4>
                  <p className="text-sm text-muted-foreground">Live compliance framework demo</p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* SECTION 7: FINAL CTA + FORM */}
        <section className="py-16 md:py-20 bg-dark-section text-dark-section-foreground">
          <div className="container mx-auto px-4">
            <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-2xl mx-auto space-y-6 text-center mb-10">
              <motion.h2 variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold">
                Don't Miss This
              </motion.h2>
              <motion.p variants={fadeUp} className="text-dark-section-foreground/70 leading-relaxed">
                Seats are limited to ensure a focused, high-value experience. If you're ready to stop surviving reviews and start dominating them, reserve your seat now.
              </motion.p>
            </motion.div>
            <div className="max-w-2xl mx-auto">
              <RegistrationForm id="registration-form" />
            </div>
          </div>
        </section>

        {/* SECTION: REFERRAL INCENTIVE */}
        <section className="py-12 md:py-16 bg-muted/50 border-t border-border">
          <div className="container mx-auto px-4">
            <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="max-w-2xl mx-auto text-center space-y-4">
              <motion.div variants={fadeUp} className="inline-flex items-center gap-2 text-accent font-semibold text-sm uppercase tracking-wider">
                <Share2 className="w-4 h-4" />
                Bring a Guest
              </motion.div>
              <motion.h3 variants={fadeUp} className="font-heading text-2xl font-bold text-foreground">
                Know Another Agency Owner Who Needs This?
              </motion.h3>
              <motion.p variants={fadeUp} className="text-muted-foreground text-sm leading-relaxed">
                Forward this page to a fellow DODD provider. <strong className="text-foreground">Attendees who bring a guest get priority Q&A access</strong> — your questions answered first during the live session.
              </motion.p>
              <motion.div variants={fadeUp}>
                <Button
                  variant="outline"
                  size="lg"
                  className="border-accent/30 text-accent hover:bg-accent/10 font-semibold"
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    toast.success("Link copied! Share it with a fellow agency owner.");
                  }}
                >
                  <Share2 className="w-4 h-4 mr-2" /> Copy & Share This Page
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="py-8 bg-muted/50 border-t border-border">
          <div className="container mx-auto px-4 text-center">
            <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} Dr. Lyman A. Montgomery · Coach Lyman Leadership Network</p>
          </div>
        </footer>
      </div>
    </>
  );
};

export default WebinarRegistration;
