import { useState, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { lazy, Suspense } from "react";
const TrustpilotWidget = lazy(() => import("@/components/TrustpilotWidget"));
import Breadcrumbs from "@/components/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import VideoCard from "@/components/testimonials/VideoCard";
import type { VideoTestimonial } from "@/components/testimonials/VideoCard";
import {
  ArrowRight, Shield, Users, Heart, Target, Award,
  Calendar, Quote, BarChart3, Building2, BookOpen,
  Briefcase, GraduationCap, Mic, Filter,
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

interface TaggedVideo extends VideoTestimonial { pillar: Pillar; }

const videoTestimonials: TaggedVideo[] = [
  { id: "AcAdNtcWZ3M", name: "Rev. Angela Harris", title: "Pastor & Community Leader", transcript: "Dr. Lyman gave me a framework that changed the way I lead my congregation. I went from overwhelmed to operating with clarity.", pillar: "coaching" },
  { id: "lDBaJCenvnU", name: "Darius Coleman", title: "DODD Agency Founder", transcript: "Within 90 days we had policies in place, staff trained, and passed our compliance review with zero citations.", pillar: "compliance" },
  { id: "Ske3dBM4qc4", name: "Dr. Patricia Owens", title: "University Administrator", transcript: "The coaching was transformative. I learned to balance academic leadership with personal purpose in a way I hadn't before.", pillar: "coaching" },
  { id: "6jPG8bFetCE", name: "Jeff T.", title: "Senior Operations Manager", transcript: "The coaching experience completely transformed how I approach my career and leadership. I now operate with conviction.", pillar: "coaching" },
  { id: "yZwVIMR7AI8", name: "Shawn Mitchell", title: "Executive Coach", transcript: "Dr. Lyman helped me refine my own coaching methodology. His systems thinking approach is second to none.", pillar: "coaching" },
  { id: "38pukest3b8", name: "Kendra Lawson", title: "HR Director, Healthcare", transcript: "Our team went from reactive to proactive on compliance. The training was practical, actionable, and immediately useful.", pillar: "compliance" },
  { id: "v8c290Q3YzM", name: "Terrence Grant", title: "Alpha Phi Alpha Member & Author", transcript: "Sacred Not Sinful helped me reconcile my faith with my letters. It was the resource I didn't know I needed.", pillar: "faith" },
  { id: "miB-WXNxeks", name: "Lisa Chambers", title: "Nonprofit Executive Director", transcript: "I've worked with coaches before, but Dr. Lyman doesn't just motivate — he equips. My organization is measurably stronger.", pillar: "coaching" },
  { id: "iXYk6snA1tE", name: "Michael Banks", title: "Ministry Leader & Entrepreneur", transcript: "He gave me the tools to lead with both faith and strategy. I went from surviving to scaling.", pillar: "speaking" },
];

const PILLAR_FILTERS: { key: Pillar; label: string; icon: any }[] = [
  { key: "all", label: "All Testimonials", icon: BarChart3 },
  { key: "coaching", label: "Coaching", icon: Target },
  { key: "compliance", label: "Compliance", icon: Shield },
  { key: "faith", label: "Sacred Greeks™", icon: Heart },
  { key: "speaking", label: "Speaking", icon: Users },
];

const CALENDLY_URL = "https://koalendar.com/e/meet-with-lyman-montgomery";

const pullQuotes = [
  { quote: "I went from overwhelmed to operating with clarity.", name: "Rev. Angela Harris", title: "Pastor & Community Leader" },
  { quote: "Within 90 days we passed our compliance review with zero citations.", name: "Darius Coleman", title: "DODD Agency Founder" },
  { quote: "Dr. Lyman doesn't just motivate — he equips.", name: "Lisa Chambers", title: "Nonprofit Executive Director" },
];

const Results = () => {
  const [filter, setFilter] = useState<Pillar>("all");

  const filtered = useMemo(
    () => filter === "all" ? videoTestimonials : videoTestimonials.filter(v => v.pillar === filter),
    [filter]
  );

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: videoTestimonials.length };
    videoTestimonials.forEach(v => { map[v.pillar] = (map[v.pillar] || 0) + 1; });
    return map;
  }, []);

  return (
    <>
      <Helmet>
        <title>Results & Testimonials | Coach Lyman Leadership Network</title>
        <meta name="description" content="Hear real stories from leaders, agency owners, and coaches who transformed through Dr. Lyman Montgomery's coaching, compliance training, and speaking." />
        <link rel="canonical" href="https://www.coachlyman.com/results" />
        <meta property="og:title" content="Results & Testimonials | Coach Lyman" />
        <meta property="og:description" content="Video testimonials from 50,000+ leaders. Real stories of transformation." />
        <meta property="og:url" content="https://www.coachlyman.com/results" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          "name": "Results & Testimonials",
          "description": "Video testimonials from leaders transformed by Dr. Lyman Montgomery.",
          "url": "https://www.coachlyman.com/results",
          "mainEntity": {
            "@type": "Organization",
            "name": "Focused Driven Leadership Ecosystem",
            "aggregateRating": {
              "@type": "AggregateRating",
              "ratingValue": "4.9",
              "bestRating": "5",
              "ratingCount": "127",
              "reviewCount": "98"
            }
          },
          "review": videoTestimonials.slice(0, 5).map(t => ({
            "@type": "Review",
            "author": { "@type": "Person", "name": t.name },
            "reviewBody": t.transcript,
            "reviewRating": { "@type": "Rating", "ratingValue": "5", "bestRating": "5" }
          }))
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
                Real Voices. Real Transformation.
              </div>
              <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-dark-section-foreground leading-tight">
                Hear It From <span className="text-accent">The Leaders</span>
              </h1>
              <p className="text-lg md:text-xl text-dark-section-foreground/70 leading-relaxed font-body max-w-2xl mx-auto">
                Over 50,000 leaders coached and trained worldwide. Watch their stories — in their own words.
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
                const count = counts[f.key] || 0;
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
                      {count}
                    </Badge>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Video Testimonials Grid */}
        <section className="py-16 md:py-24 bg-dark-section">
          <div className="container mx-auto px-4 max-w-6xl">
            <motion.div variants={staggerContainer(0.1)} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-14 space-y-4">
              <motion.h2 variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-dark-section-foreground">
                {filter === "all" ? "All Video Testimonials" : `${PILLAR_FILTERS.find(f => f.key === filter)?.label} Testimonials`}
              </motion.h2>
              <motion.p variants={fadeUp} className="text-dark-section-foreground/60 max-w-2xl mx-auto font-body">
                {filter === "all"
                  ? "Real stories from leaders across coaching, compliance, faith alignment, and speaking."
                  : `Showing ${filtered.length} testimonial${filtered.length === 1 ? "" : "s"} for ${PILLAR_FILTERS.find(f => f.key === filter)?.label}.`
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
                className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                {filtered.map((v, i) => (
                  <motion.div
                    key={v.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06 }}
                  >
                    <VideoCard video={v} />
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>

            {filtered.length === 0 && (
              <div className="text-center py-16">
                <p className="text-dark-section-foreground/50">No testimonials found for this filter.</p>
              </div>
            )}
          </div>
        </section>

        {/* Pull Quotes */}
        <section className="py-16 md:py-20 bg-muted/20">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="grid md:grid-cols-3 gap-6">
              {pullQuotes.map((q, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="rounded-xl border border-border bg-card p-6 shadow-sm"
                >
                  <Quote className="w-8 h-8 text-accent/30 mb-4" />
                  <p className="italic text-foreground/80 font-body leading-relaxed mb-4">"{q.quote}"</p>
                  <div>
                    <p className="font-bold text-sm text-foreground">{q.name}</p>
                    <p className="text-xs text-muted-foreground">{q.title}</p>
                  </div>
                </motion.div>
              ))}
            </div>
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
                Join the thousands of leaders who've transformed their organizations, careers, and identities.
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

      <Suspense fallback={null}>
        <TrustpilotWidget />
      </Suspense>

      <Footer />
    </>
  );
};

export default Results;
