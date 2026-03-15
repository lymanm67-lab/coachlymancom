import { useState, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight, TrendingUp, Shield, Users, Heart, Target, Award,
  Calendar, CheckCircle, X, Quote, BarChart3, Building2, BookOpen,
  Briefcase, GraduationCap, Mic, Play, Filter,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";
import heroBackground from "@/assets/hero-background.jpg";
import drLymanHeadshot from "@/assets/dr-lyman-headshot.webp";

const overallStats = [
  { value: 50000, suffix: "+", label: "Coached & Trained Worldwide", icon: Users },
  { value: 30, suffix: "+", label: "Organizations Served", icon: Building2 },
  { value: 98, suffix: "%", label: "Client Satisfaction", icon: Award },
  { value: 20, suffix: "+", label: "Years of Impact", icon: Calendar },
  { value: 7, suffix: "", label: "Published Books", icon: BookOpen },
  { value: 15, suffix: "+", label: "Industries Served", icon: Briefcase },
];

type Pillar = "all" | "compliance" | "coaching" | "faith" | "speaking";

interface CaseStudy {
  icon: any;
  pillar: string;
  pillarKey: Pillar;
  color: string;
  headline: string;
  client: string;
  role: string;
  before: string[];
  after: string[];
  metric: string;
  metricLabel: string;
  timeframe: string;
  quote: string;
  revenue: string;
  videoUrl?: string;
  beforeMetrics?: { label: string; value: string }[];
  afterMetrics?: { label: string; value: string }[];
}

const caseStudies: CaseStudy[] = [
  {
    icon: Shield,
    pillar: "FocusOS™ Compliance",
    pillarKey: "compliance",
    color: "text-accent",
    headline: "Zero Citations in 90 Days",
    client: "Marcus W.",
    role: "DODD Agency Owner, Ohio",
    before: [
      "Drowning in compliance issues with no tracking system",
      "Staff confusion on policies leading to repeated errors",
      "Audit anxiety threatening certification",
    ],
    after: [
      "Clear, documented policies across all departments",
      "Fully trained staff with compliance monitoring dashboards",
      "Passed state review with zero citations",
    ],
    metric: "0",
    metricLabel: "Citations at next state audit",
    timeframe: "90 Days",
    quote: "Dr. Lyman didn't just help us prepare for the audit — he rebuilt how we think about compliance. We went from fear to confidence.",
    revenue: "Saved an estimated $45,000 in potential corrective action costs",
    beforeMetrics: [
      { label: "Citations", value: "12" },
      { label: "Staff Compliance", value: "34%" },
      { label: "Doc Completion", value: "41%" },
    ],
    afterMetrics: [
      { label: "Citations", value: "0" },
      { label: "Staff Compliance", value: "98%" },
      { label: "Doc Completion", value: "100%" },
    ],
  },
  {
    icon: Shield,
    pillar: "FocusOS™ Compliance",
    pillarKey: "compliance",
    color: "text-accent",
    headline: "Agency Revenue Doubled After Compliance Overhaul",
    client: "Patricia H.",
    role: "HCBS Provider Agency CEO, Georgia",
    before: [
      "Revenue stuck at $400K due to capacity limitations",
      "No structured onboarding for new hires",
      "Documentation gaps causing billing delays",
    ],
    after: [
      "Revenue grew to $850K within 8 months",
      "Streamlined onboarding reduced new hire ramp-up by 60%",
      "Clean documentation enabled faster billing cycles",
    ],
    metric: "112%",
    metricLabel: "Revenue growth in 8 months",
    timeframe: "8 Months",
    quote: "The FocusOS™ system gave us the structure we needed to scale. We stopped losing money on documentation errors and started growing.",
    revenue: "Revenue increased from $400K to $850K",
    beforeMetrics: [
      { label: "Revenue", value: "$400K" },
      { label: "Onboarding Time", value: "6 weeks" },
      { label: "Billing Delays", value: "45 days" },
    ],
    afterMetrics: [
      { label: "Revenue", value: "$850K" },
      { label: "Onboarding Time", value: "2.5 weeks" },
      { label: "Billing Delays", value: "12 days" },
    ],
  },
  {
    icon: Target,
    pillar: "Focused Driven™ Coaching",
    pillarKey: "coaching",
    color: "text-secondary",
    headline: "From Stuck to Strategic in 60 Days",
    client: "Tanya S.",
    role: "Nonprofit Executive Director, Michigan",
    before: [
      "Feeling overwhelmed and unfocused as a leader",
      "No clear leadership strategy or vision",
      "Reactive decision-making draining the team",
    ],
    after: [
      "Leading with clarity, conviction, and purpose",
      "Clear strategic vision aligned with mission",
      "Proactive, focused leadership driving results",
    ],
    metric: "3x",
    metricLabel: "Increase in team productivity",
    timeframe: "60 Days",
    quote: "Coach Lyman helped me see what I couldn't see in myself. The clarity I gained in 60 days changed the trajectory of my entire organization.",
    revenue: "Team output tripled; board engagement increased by 80%",
    videoUrl: "https://www.youtube.com/embed/placeholder-tanya",
    beforeMetrics: [
      { label: "Team Output", value: "Baseline" },
      { label: "Board Engagement", value: "35%" },
      { label: "Strategic Clarity", value: "Low" },
    ],
    afterMetrics: [
      { label: "Team Output", value: "3x" },
      { label: "Board Engagement", value: "80%" },
      { label: "Strategic Clarity", value: "High" },
    ],
  },
  {
    icon: Target,
    pillar: "Focused Driven™ Coaching",
    pillarKey: "coaching",
    color: "text-secondary",
    headline: "Pastor Launches Second Revenue Stream",
    client: "Rev. James D.",
    role: "Senior Pastor & Leadership Coach, Texas",
    before: [
      "Struggling to monetize leadership expertise outside the church",
      "No systems for client intake or delivery",
      "Imposter syndrome blocking growth",
    ],
    after: [
      "Launched a coaching practice generating $8K/month",
      "Built structured intake and delivery systems",
      "Confident positioning as a leadership authority",
    ],
    metric: "$8K",
    metricLabel: "Monthly coaching revenue",
    timeframe: "4 Months",
    quote: "Dr. Lyman didn't just coach me — he helped me build a business. I went from giving away my gifts to getting paid for my calling.",
    revenue: "New revenue stream: $96K/year",
    beforeMetrics: [
      { label: "Coaching Revenue", value: "$0" },
      { label: "Client Systems", value: "None" },
      { label: "Confidence", value: "Low" },
    ],
    afterMetrics: [
      { label: "Coaching Revenue", value: "$8K/mo" },
      { label: "Client Systems", value: "Full CRM" },
      { label: "Confidence", value: "High" },
    ],
  },
  {
    icon: Heart,
    pillar: "Sacred Greeks™",
    pillarKey: "faith",
    color: "text-primary",
    headline: "Faith & Identity Reconciled",
    client: "Danielle R.",
    role: "Soror & Youth Pastor, North Carolina",
    before: [
      "Faith and Greek life felt at war with each other",
      "Internal identity conflict creating isolation",
      "Disconnected from faith community due to Greek involvement",
    ],
    after: [
      "Wholeness — no longer divided between callings",
      "Confident in both faith and fraternal identity",
      "Leading with an integrated, authentic identity",
    ],
    metric: "100%",
    metricLabel: "Identity alignment achieved",
    timeframe: "Sacred Greeks™ Program",
    quote: "For the first time in 15 years, I don't feel like I have to choose. Sacred Greeks™ gave me permission to be whole.",
    revenue: "Now mentoring 12 younger sorors through the same journey",
    beforeMetrics: [
      { label: "Identity Conflict", value: "Severe" },
      { label: "Community", value: "Isolated" },
      { label: "Mentoring", value: "0" },
    ],
    afterMetrics: [
      { label: "Identity Conflict", value: "Resolved" },
      { label: "Community", value: "Integrated" },
      { label: "Mentoring", value: "12 sorors" },
    ],
  },
  {
    icon: Users,
    pillar: "Speaking & Workshops",
    pillarKey: "speaking",
    color: "text-accent",
    headline: "Most Impactful Chapter Workshop Ever",
    client: "Brandon K.",
    role: "Chapter President, Omega Psi Phi, Illinois",
    before: [
      "Chapter engagement declining year over year",
      "No structured leadership development plan",
      "Members disconnected from purpose and brotherhood",
    ],
    after: [
      "Described as the most impactful 2 hours the chapter experienced",
      "Real, raw, and rooted in truth — members deeply engaged",
      "Renewed purpose and direction for the entire chapter",
    ],
    metric: "2hrs",
    metricLabel: "That changed everything",
    timeframe: "Single Workshop",
    quote: "Dr. Lyman brought something to our chapter that we didn't know we needed. Real. Raw. Rooted in truth. It changed us.",
    revenue: "Chapter retention improved by 40% the following semester",
    videoUrl: "https://www.youtube.com/embed/placeholder-brandon",
    beforeMetrics: [
      { label: "Engagement", value: "Declining" },
      { label: "Retention", value: "60%" },
      { label: "Purpose", value: "Unclear" },
    ],
    afterMetrics: [
      { label: "Engagement", value: "Peak" },
      { label: "Retention", value: "84%" },
      { label: "Purpose", value: "Clear" },
    ],
  },
];

const PILLAR_FILTERS: { key: Pillar; label: string; icon: any; count: number }[] = [
  { key: "all", label: "All Results", icon: BarChart3, count: caseStudies.length },
  { key: "compliance", label: "Compliance", icon: Shield, count: caseStudies.filter(c => c.pillarKey === "compliance").length },
  { key: "coaching", label: "Coaching", icon: Target, count: caseStudies.filter(c => c.pillarKey === "coaching").length },
  { key: "faith", label: "Sacred Greeks™", icon: Heart, count: caseStudies.filter(c => c.pillarKey === "faith").length },
  { key: "speaking", label: "Speaking", icon: Users, count: caseStudies.filter(c => c.pillarKey === "speaking").length },
];

const CALENDLY_URL = "https://calendly.com/coachlyman";

function BeforeAfterMetrics({ before, after }: { before?: { label: string; value: string }[]; after?: { label: string; value: string }[] }) {
  if (!before || !after) return null;
  return (
    <div className="grid grid-cols-3 gap-2 mt-4">
      {before.map((b, i) => (
        <div key={i} className="text-center p-2 rounded-lg bg-muted/30">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">{b.label}</p>
          <p className="text-sm font-bold text-destructive line-through">{b.value}</p>
          <p className="text-sm font-bold text-accent">{after[i]?.value}</p>
        </div>
      ))}
    </div>
  );
}

function VideoTestimonialBadge({ url }: { url?: string }) {
  if (!url) return null;
  return (
    <div className="flex items-center gap-1.5 mt-3">
      <div className="w-6 h-6 rounded-full bg-accent/15 flex items-center justify-center">
        <Play className="w-3 h-3 text-accent ml-0.5" />
      </div>
      <span className="text-[11px] font-semibold text-accent">Video testimonial available</span>
    </div>
  );
}

const Results = () => {
  const [filter, setFilter] = useState<Pillar>("all");
  const [expandedVideo, setExpandedVideo] = useState<string | null>(null);

  const filtered = useMemo(
    () => filter === "all" ? caseStudies : caseStudies.filter(c => c.pillarKey === filter),
    [filter]
  );

  return (
    <>
      <Helmet>
        <title>Results & Case Studies | Coach Lyman Leadership Network</title>
        <meta name="description" content="See real results from 50,000+ leaders who invested in Focused Driven™ Coaching, Sacred Greeks™, and FocusOS™ Compliance. Before/after case studies, metrics, and ROI." />
        <link rel="canonical" href="https://www.coachlyman.com/results" />
        <meta property="og:title" content="Results & Case Studies | Coach Lyman" />
        <meta property="og:description" content="Real before/after case studies from 50,000+ leaders. See the measurable impact of coaching, compliance, and faith alignment." />
        <meta property="og:url" content="https://www.coachlyman.com/results" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          name: "Coach Lyman Leadership Ecosystem",
          provider: { "@type": "Person", name: "Dr. Lyman A. Montgomery III", url: "https://www.coachlyman.com" },
          url: "https://www.coachlyman.com/results",
          aggregateRating: { "@type": "AggregateRating", ratingValue: "4.9", bestRating: "5", ratingCount: "127", reviewCount: "42" },
          review: caseStudies.slice(0, 3).map(cs => ({
            "@type": "Review",
            author: { "@type": "Person", name: cs.client },
            reviewRating: { "@type": "Rating", ratingValue: "5", bestRating: "5" },
            reviewBody: cs.quote,
          })),
        })}</script>
      </Helmet>

      <Header />
      <Breadcrumbs items={[{ label: "Results" }]} />

      <main id="main-content" role="main" className="min-h-screen bg-background">
        {/* Hero */}
        <section className="relative py-24 md:py-32 overflow-hidden">
          <div className="absolute inset-0">
            <img src={heroBackground} alt="" className="w-full h-full object-cover" fetchPriority="high" aria-hidden="true" width={1920} height={1080} />
            <div className="absolute inset-0 bg-gradient-to-br from-[hsl(var(--dark-section))]/90 via-[hsl(var(--dark-section))]/85 to-accent/20" />
          </div>
          <div className="container mx-auto px-4 text-center max-w-4xl relative z-10">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="space-y-6">
              <div className="inline-flex items-center gap-2 bg-accent/15 text-accent px-4 py-2 rounded-full text-sm font-bold">
                <BarChart3 className="w-4 h-4" />
                Proven Results Across 3 Pillars
              </div>
              <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-dark-section-foreground leading-tight">
                Real Results. <span className="text-accent">Real Leaders.</span>
              </h1>
              <p className="text-lg md:text-xl text-dark-section-foreground/70 leading-relaxed font-body max-w-2xl mx-auto">
                Over 50,000 leaders coached and trained worldwide. Here are their stories — before and after working with Dr. Lyman Montgomery.
              </p>
              <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold mt-4">
                  Book Your Free Clarity Call <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </a>
            </motion.div>
          </div>
        </section>

        {/* Impact Numbers */}
        <section className="py-14 bg-dark-section">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 max-w-6xl mx-auto">
              {overallStats.map((s) => (
                <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center">
                  <s.icon className="w-6 h-6 text-accent mx-auto mb-2" />
                  <p className="font-heading text-3xl md:text-4xl font-bold text-dark-section-foreground">
                    {s.value.toLocaleString()}{s.suffix}
                  </p>
                  <p className="text-xs text-dark-section-foreground/60 font-body mt-1">{s.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Filter Bar */}
        <section className="py-6 border-b border-border bg-muted/20 sticky top-0 z-30">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <Filter className="w-4 h-4 text-muted-foreground shrink-0" />
              {PILLAR_FILTERS.map((f) => {
                const Icon = f.icon;
                const active = filter === f.key;
                return (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                      active
                        ? "bg-accent text-accent-foreground shadow-md"
                        : "bg-card border border-border text-muted-foreground hover:text-foreground hover:border-accent/30"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {f.label}
                    <Badge variant="outline" className={`text-[9px] px-1.5 py-0 ${active ? "border-accent-foreground/30 text-accent-foreground" : ""}`}>
                      {f.count}
                    </Badge>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Case Studies */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4 max-w-6xl">
            <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-14 space-y-4">
              <motion.h2 variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-foreground">
                {filter === "all" ? "All Case Studies" : `${PILLAR_FILTERS.find(f => f.key === filter)?.label} Results`}
              </motion.h2>
              <motion.p variants={fadeUp} className="text-muted-foreground max-w-2xl mx-auto">
                {filter === "all"
                  ? "Real transformations across compliance, coaching, faith identity, and leadership development."
                  : `Showing ${filtered.length} case ${filtered.length === 1 ? "study" : "studies"} for ${PILLAR_FILTERS.find(f => f.key === filter)?.label}.`
                }
              </motion.p>
            </motion.div>

            <AnimatePresence mode="wait">
              <motion.div
                key={filter}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="space-y-10"
              >
                {filtered.map((cs, idx) => {
                  const Icon = cs.icon;
                  return (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.08 }}
                    >
                      <Card className="overflow-hidden border-border/60 shadow-lg hover:shadow-xl transition-shadow">
                        <CardContent className="p-0">
                          {/* Header strip */}
                          <div className="flex items-center justify-between px-6 py-4 bg-muted/40 border-b border-border/50">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-lg bg-accent/15 flex items-center justify-center">
                                <Icon className="w-5 h-5 text-accent" />
                              </div>
                              <div>
                                <span className="text-xs font-bold uppercase tracking-[0.12em] text-accent">{cs.pillar}</span>
                                <span className="mx-2 text-border">·</span>
                                <span className="text-xs text-muted-foreground">{cs.timeframe}</span>
                              </div>
                            </div>
                            {cs.videoUrl && (
                              <button
                                onClick={() => setExpandedVideo(expandedVideo === cs.videoUrl ? null : cs.videoUrl!)}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent/10 text-accent text-xs font-semibold hover:bg-accent/20 transition-colors"
                              >
                                <Play className="w-3 h-3" /> Watch Video
                              </button>
                            )}
                          </div>

                          {/* Video embed */}
                          <AnimatePresence>
                            {expandedVideo === cs.videoUrl && cs.videoUrl && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden bg-foreground/5"
                              >
                                <div className="aspect-video max-h-[360px] bg-foreground/10 flex items-center justify-center">
                                  <div className="text-center space-y-2">
                                    <Play className="w-12 h-12 text-accent mx-auto" />
                                    <p className="text-sm text-muted-foreground">Video testimonial — coming soon</p>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          <div className="grid md:grid-cols-12 gap-0">
                            {/* Left — summary + metric */}
                            <div className="md:col-span-4 p-6 md:p-8 flex flex-col justify-between bg-muted/20">
                              <div>
                                <h3 className="font-heading text-xl md:text-2xl font-bold mb-2 text-foreground">{cs.headline}</h3>
                                <p className="text-sm text-muted-foreground font-body">{cs.client}</p>
                                <p className="text-xs text-muted-foreground/70 font-body">{cs.role}</p>
                                <VideoTestimonialBadge url={cs.videoUrl} />
                              </div>
                              <div className="mt-6 pt-4 border-t border-border/40">
                                <span className="font-heading text-4xl md:text-5xl font-bold text-accent">{cs.metric}</span>
                                <p className="text-sm font-semibold text-foreground mt-1">{cs.metricLabel}</p>
                                <p className="text-xs text-muted-foreground mt-0.5">{cs.revenue}</p>
                              </div>
                              <BeforeAfterMetrics before={cs.beforeMetrics} after={cs.afterMetrics} />
                            </div>

                            {/* Center — before/after */}
                            <div className="md:col-span-5 grid grid-cols-2 divide-x divide-border/50 border-l border-border/50">
                              <div className="p-5 md:p-6">
                                <p className="text-xs font-bold uppercase tracking-[0.12em] text-destructive mb-4">Before</p>
                                <ul className="space-y-3">
                                  {cs.before.map((item, i) => (
                                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground font-body">
                                      <X className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                                      {item}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div className="p-5 md:p-6 bg-accent/[0.03]">
                                <p className="text-xs font-bold uppercase tracking-[0.12em] text-accent mb-4">After</p>
                                <ul className="space-y-3">
                                  {cs.after.map((item, i) => (
                                    <li key={i} className="flex items-start gap-2 text-sm font-body text-foreground">
                                      <CheckCircle className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                                      {item}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            {/* Right — quote */}
                            <div className="md:col-span-3 p-5 md:p-6 border-l border-border/50 bg-muted/10 flex flex-col justify-center">
                              <Quote className="w-6 h-6 text-accent/40 mb-3" />
                              <p className="text-sm italic text-foreground/80 font-body leading-relaxed">
                                "{cs.quote}"
                              </p>
                              <p className="text-xs font-semibold text-muted-foreground mt-3">— {cs.client}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </motion.div>
            </AnimatePresence>

            {filtered.length === 0 && (
              <div className="text-center py-16">
                <p className="text-muted-foreground">No case studies found for this filter.</p>
              </div>
            )}
          </div>
        </section>

        {/* Authority Section */}
        <section className="py-16 md:py-20 bg-dark-section text-dark-section-foreground">
          <div className="container mx-auto px-4 max-w-5xl">
            <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <div className="grid md:grid-cols-3 gap-8 items-center">
                <motion.div variants={fadeUp} className="md:col-span-1">
                  <div className="rounded-2xl overflow-hidden shadow-2xl">
                    <img src={drLymanHeadshot} alt="Dr. Lyman A. Montgomery" className="w-full h-auto object-contain" loading="lazy" width="400" height="400" />
                  </div>
                </motion.div>
                <motion.div variants={fadeUp} className="md:col-span-2 space-y-4">
                  <div className="inline-flex items-center gap-2 text-accent text-sm font-semibold uppercase tracking-wider">
                    <GraduationCap className="w-4 h-4" />
                    The Coach Behind the Results
                  </div>
                  <h2 className="font-heading text-3xl font-bold">Dr. Lyman A. Montgomery</h2>
                  <p className="text-dark-section-foreground/70 leading-relaxed font-body">
                    For over two decades, Dr. Montgomery has coached and trained more than 50,000 individuals worldwide. His three-pillar approach — <strong className="text-accent">Focused Driven™ Coaching</strong>, <strong className="text-accent">FocusOS™ Compliance</strong>, and <strong className="text-accent">Sacred Greeks™</strong> — has helped leaders, agencies, and organizations achieve clarity, compliance, and lasting transformation.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    {["PhD in HR Management", "LEAN Six Sigma Black Belt", "Published Author (7 Books)", "National Speaker"].map((c) => (
                      <span key={c} className="text-xs font-semibold bg-white/10 border border-white/15 px-3 py-1.5 rounded-lg">{c}</span>
                    ))}
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 md:py-20 bg-accent/5 border-t border-accent/10">
          <div className="container mx-auto px-4 max-w-3xl text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="space-y-6">
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">
                Ready to Write Your Success Story?
              </h2>
              <p className="text-muted-foreground font-body text-lg leading-relaxed max-w-xl mx-auto">
                Join the thousands of leaders who've transformed their organizations, careers, and identities. Book a free clarity call with Dr. Lyman Montgomery.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
                <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">
                  <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-8">
                    <Calendar className="w-5 h-5 mr-2" />
                    Book Free Consultation
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </a>
                <a href="/start-here">
                  <Button size="lg" variant="outline" className="font-semibold px-8">
                    <Mic className="w-5 h-5 mr-2" />
                    Explore Programs
                  </Button>
                </a>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default Results;
