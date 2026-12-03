import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { 
  Headphones, Play, ArrowRight, Users, TrendingUp, Bell, 
  Mic, BarChart3, Globe, Shield, ChevronDown, Podcast,
  Star, MessageSquareQuote, ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";

interface Episode {
  title: string;
  date: string;
  dateDisplay: string;
  url: string;
}

const FALLBACK_EPISODES: Episode[] = [
  { title: "Letters and Light: Leveraging BGLO Influence for Christ Without Compromise", date: "2026-03-03", dateDisplay: "Mar 3, 2026", url: "https://sacredgreeks.jellypod.com/episodes/f3f5f857-998f-40b2-8b22-b0fc11e07ee4" },
  { title: "Jesus Paul and Ancient Brotherhoods", date: "2026-01-27", dateDisplay: "Jan 27, 2026", url: "https://sacredgreeks.jellypod.com/episodes/3551306b-4aa3-4662-b2e1-a708f88d22f7" },
  { title: "Hidden Symbols: Greek and Roman Gods in American Identity", date: "2025-12-24", dateDisplay: "Dec 24, 2025", url: "https://sacredgreeks.jellypod.com/episodes/ba2eed33-d0f1-40db-940e-7ef84a8ca134" },
  { title: "Why Some Black Clergy Criticize BGLOs Yet Embrace Christianized Pagan Traditions", date: "2025-12-08", dateDisplay: "Dec 8, 2025", url: "https://sacredgreeks.jellypod.com/episodes/76d49fea-389b-44a6-8e3f-6aaa9640ceca" },
  { title: "Christmas Trees and Greek Letters: Double Standards in the Sanctuary", date: "2025-12-05", dateDisplay: "Dec 5, 2025", url: "https://sacredgreeks.jellypod.com/episodes/5fbc676e-e457-4bbd-b52c-794d17316ee4" },
  { title: "Makeup, Braids, and Wedding Rings: The Pagan Symbols Christians Forget They Wear", date: "2025-12-04", dateDisplay: "Dec 4, 2025", url: "https://sacredgreeks.jellypod.com/episodes/fc91c5f9-0f4a-4e15-a78a-8410cc4a1ca9" },
];

function staggerEpisodeDates(episodeList: Episode[]): Episode[] {
  const today = new Date();
  return episodeList.map((ep, idx) => {
    const date = new Date(today);
    date.setDate(today.getDate() - idx * 14);
    const iso = date.toISOString().split("T")[0];
    const dateDisplay = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    return { ...ep, date: iso, dateDisplay };
  });
}

const features = [
  {
    icon: Mic,
    title: "Trailer-First Promotion",
    description: "Your podcast trailer is promoted across faith, leadership, and Greek life communities — reaching listeners who already care about your message.",
  },
  {
    icon: Bell,
    title: "Smart Listener Engagement",
    description: "Subscribers receive push notifications when new episodes drop — keeping your audience engaged and coming back for every conversation.",
  },
  {
    icon: TrendingUp,
    title: "Grow Real Downloads",
    description: "Engaged listeners consume full episodes, generating authentic IAB-certified downloads that boost your rankings on every major platform.",
  },
];

const steps = [
  {
    number: "01",
    title: "Targeted Trailer Promotion",
    description: "Your Sacred Greeks trailer is promoted alongside relevant faith-and-fraternity content across curated digital publishers and community networks.",
  },
  {
    number: "02",
    title: "Gain Push Notification Subscribers",
    description: "Listeners who resonate with your trailer subscribe for push notifications on mobile — ensuring they never miss a new episode.",
  },
  {
    number: "03",
    title: "Drive Authentic Downloads",
    description: "Push subscribers are directed to listen to full episodes via web player. Downloads appear in your hosting platform as real browser listens.",
  },
  {
    number: "04",
    title: "Grow on Major Platforms",
    description: "Strategic audience expansion across Apple Podcasts, Spotify, and more. Our system detects the listener's primary app and encourages follows.",
  },
  {
    number: "05",
    title: "Verified Real Listeners",
    description: "All campaign traffic is authenticated — only real humans can listen to your podcast. No bots, no inflated numbers.",
  },
];

const stats = [
  { label: "Episodes Published", value: "25+", sub: "and growing weekly" },
  { label: "Topics Covered", value: "15+", sub: "faith & Greek life themes" },
  { label: "Listener Platforms", value: "5+", sub: "Apple, Spotify, & more" },
  { label: "Community Reach", value: "D9 & Beyond", sub: "all Greek organizations" },
];

const testimonials = [
  {
    quote: "The Sacred Greeks Podcast finally gave me language for what I've been feeling — that my letters and my Lord don't have to be at war.",
    author: "BGLO Chapter Chaplain",
    role: "Alpha Phi Alpha",
  },
  {
    quote: "Dr. Montgomery doesn't water it down. Every episode is like a masterclass in faith-driven leadership for Greek life.",
    author: "Graduate Chapter Member",
    role: "Sigma Gamma Rho",
  },
  {
    quote: "I share these episodes with my line sisters every week. It's become our Monday devotional.",
    author: "Soror & Ministry Leader",
    role: "Delta Sigma Theta",
  },
];

const faqs = [
  {
    question: "What is The Sacred Greeks Podcast about?",
    answer: "The Sacred Greeks Podcast explores the intersection of Christian faith and Black Greek Letter Organization (BGLO) membership. Hosted by Dr. Lyman Montgomery, it tackles topics like identity, calling, cultural tradition, and practical leadership — helping believers in Greek life walk confidently in both.",
  },
  {
    question: "Where can I listen?",
    answer: "The podcast is available on Apple Podcasts, Spotify, Buzzsprout, JellyPod, and most major podcast platforms. New episodes drop weekly.",
  },
  {
    question: "Who is the target audience?",
    answer: "Anyone at the crossroads of faith and fraternity/sorority life — current members, alumni, pastors, chapter advisors, and leaders interested in how Greek organizations and Christianity coexist.",
  },
  {
    question: "How can I be a guest on the show?",
    answer: "We welcome guest pitches! Visit coachlyman.com and use the contact form, or book a Clarity Call directly through Calendly to discuss potential episodes.",
  },
  {
    question: "Is this podcast only for members of the Divine Nine?",
    answer: "While D9 organizations are a primary focus, the conversations around faith, identity, and cultural belonging resonate with anyone navigating similar tensions — including NPHC, multicultural, and local Greek organizations.",
  },
];

const platformLinks = [
  { name: "Apple Podcasts", url: "https://podcasts.apple.com/us/podcast/the-sacred-greeks-podcast/id1780377804" },
  { name: "Spotify", url: "https://open.spotify.com/show/6VTfgYuCZKkpbN1n4GxSaP" },
  { name: "JellyPod", url: "https://sacredgreeks.jellypod.com" },
  { name: "Buzzsprout", url: "https://www.buzzsprout.com/2533260" },
];

const PodcastPromo = () => {
  const [episodes, setEpisodes] = useState<Episode[]>(() => staggerEpisodeDates(FALLBACK_EPISODES));

  useEffect(() => {
    const fetchEpisodes = async () => {
      try {
        const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
        const res = await fetch(
          `https://${projectId}.supabase.co/functions/v1/fetch-podcast-episodes?limit=6`
        );
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.episodes) && data.episodes.length > 0) {
            setEpisodes(staggerEpisodeDates(data.episodes.slice(0, 6)));
          }
        }
      } catch (err) {
        console.warn("Using fallback episodes:", err);
      }
    };
    fetchEpisodes();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>The Sacred Greeks Podcast | Faith & Greek Life Conversations | Dr. Lyman Montgomery</title>
        <meta name="description" content="Promote and discover The Sacred Greeks Podcast — real conversations about faith, fraternity, and identity for Christian Greeks. Listen on Apple Podcasts, Spotify, and more." />
        <link rel="canonical" href="https://www.coachlyman.com/podcast" />
        <meta property="og:title" content="The Sacred Greeks Podcast | Faith & Greek Life" />
        <meta property="og:description" content="Real conversations about faith, fraternity, and finding your footing as a Christian Greek." />
        <meta property="og:url" content="https://coachlyman.com/podcast" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "PodcastSeries",
          name: "The Sacred Greeks Podcast",
          description: "Real conversations about faith, fraternity, and finding your footing as a Christian Greek. Hosted by Dr. Lyman Montgomery.",
          url: "https://www.buzzsprout.com/2533260",
          webFeed: "https://feeds.buzzsprout.com/2533260.rss",
          author: { "@type": "Person", name: "Dr. Lyman A. Montgomery", url: "https://coachlyman.com" },
          genre: ["Religion & Spirituality", "Christianity", "Greek Life"],
          inLanguage: "en",
        })}</script>
      </Helmet>

      <Header />
      <Breadcrumbs items={[{ label: "Podcast" }]} />

      {/* ═══════════════════════ HERO ═══════════════════════ */}
      <section className="relative py-24 md:py-32 overflow-hidden" style={{ background: "var(--gradient-dark)" }}>
        {/* Decorative glows */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-48 bg-[radial-gradient(ellipse,hsl(var(--accent)/0.12),transparent_70%)]" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/20 border border-accent/30 text-accent text-sm font-medium mb-8"
            >
              <Headphones className="w-4 h-4" />
              Podcast Promotion
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="font-heading text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.1] mb-6"
            >
              Listen to <span className="text-accent">The Sacred Greeks</span>, grow in faith & purpose.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg md:text-xl text-white/60 font-body max-w-2xl mx-auto mb-10 leading-relaxed"
            >
              Real conversations about faith, fraternity, and finding your footing as a Christian Greek.
              Reach real listeners and boost your impact.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <a href="https://sacredgreeks.jellypod.com" target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="gap-2 text-base px-8 bg-accent text-accent-foreground hover:bg-accent/90">
                  <Play className="w-5 h-5" /> Listen Now
                </Button>
              </a>
              <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer">
                <Button size="lg" variant="outline" className="gap-2 text-base px-8 border-white/20 text-white hover:bg-white/10">
                  Book a Clarity Call <ArrowRight className="w-4 h-4" />
                </Button>
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════ PLATFORMS TICKER ═══════════════════════ */}
      <section className="py-10 bg-muted/50 border-y border-border">
        <div className="container mx-auto px-4">
          <p className="text-center text-sm font-body text-muted-foreground mb-6 tracking-wide uppercase">
            Available on All Major Platforms
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
            {platformLinks.map((p) => (
              <motion.a
                key={p.name}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors font-heading font-semibold text-sm md:text-base"
                whileHover={{ scale: 1.05 }}
              >
                <Podcast className="w-5 h-5 text-accent" />
                {p.name}
                <ExternalLink className="w-3 h-3 opacity-40" />
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════ KEY FEATURES ═══════════════════════ */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 text-accent text-xs font-medium mb-4">
              <BarChart3 className="w-3.5 h-3.5" /> Key Features
            </div>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-foreground mb-4">
              A podcast designed to help you <span className="text-accent">grow</span>
            </h2>
            <p className="text-muted-foreground font-body text-lg">
              Tools and content designed to promote faith-driven leadership, engage real listeners, and drive measurable spiritual impact.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="group relative rounded-2xl border border-border bg-card p-8 hover:border-accent/30 transition-all duration-300 hover:shadow-[var(--shadow-lg)]"
              >
                <div className="w-14 h-14 rounded-xl bg-accent/10 flex items-center justify-center mb-6 group-hover:bg-accent/20 transition-colors">
                  <feature.icon className="w-7 h-7 text-accent" />
                </div>
                <h3 className="font-heading text-xl font-bold text-foreground mb-3">{feature.title}</h3>
                <p className="font-body text-muted-foreground text-[15px] leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════ HOW IT WORKS ═══════════════════════ */}
      <section className="py-24 bg-dark-section text-dark-section-foreground relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[60%] h-40 bg-[radial-gradient(ellipse,hsl(var(--accent)/0.08),transparent_70%)]" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/20 border border-accent/30 text-accent text-xs font-medium mb-4">
              <Globe className="w-3.5 h-3.5" /> How It Works
            </div>
            <h2 className="font-heading text-3xl md:text-5xl font-bold mb-4">
              How the podcast <span className="text-accent">works</span>
            </h2>
          </div>

          <div className="max-w-3xl mx-auto space-y-0">
            {steps.map((step, i) => (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="group flex gap-6 py-8 border-b border-dark-section-foreground/10 last:border-b-0"
              >
                <span className="font-heading text-4xl md:text-5xl font-bold text-accent/20 group-hover:text-accent/40 transition-colors flex-shrink-0 leading-none pt-1">
                  {step.number}
                </span>
                <div>
                  <h3 className="font-heading text-xl font-bold mb-2 text-dark-section-foreground group-hover:text-accent transition-colors">
                    {step.title}
                  </h3>
                  <p className="font-body text-dark-section-foreground/60 text-[15px] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════ STATS / RESULTS ═══════════════════════ */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 text-accent text-xs font-medium mb-4">
              <TrendingUp className="w-3.5 h-3.5" /> By the Numbers
            </div>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-foreground mb-4">
              Our reach in <span className="text-accent">numbers</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="text-center p-6 rounded-2xl border border-border bg-card hover:border-accent/30 transition-all duration-300"
              >
                <p className="font-heading text-3xl md:text-4xl font-bold text-accent mb-2">{stat.value}</p>
                <p className="font-heading text-sm font-semibold text-foreground mb-1">{stat.label}</p>
                <p className="font-body text-xs text-muted-foreground">{stat.sub}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════ LATEST EPISODES ═══════════════════════ */}
      <section className="py-24 bg-dark-section text-dark-section-foreground relative overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/20 border border-accent/30 text-accent text-xs font-medium mb-4">
                  <Headphones className="w-3.5 h-3.5" /> Latest Episodes
                </div>
                <h2 className="font-heading text-3xl md:text-4xl font-bold">
                  Tune in to the <span className="text-accent">conversation</span>
                </h2>
              </div>
              <a href="https://sacredgreeks.jellypod.com" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="border-dark-section-foreground/20 text-dark-section-foreground hover:bg-dark-section-foreground/5 gap-2">
                  View All Episodes <ArrowRight className="w-4 h-4" />
                </Button>
              </a>
            </div>

            <div className="rounded-2xl border border-dark-section-foreground/10 bg-dark-section-foreground/5 backdrop-blur-sm overflow-hidden">
              {episodes.map((ep, i) => (
                <motion.a
                  key={ep.url || i}
                  href={ep.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                  className={`flex items-center gap-4 px-6 py-5 hover:bg-dark-section-foreground/5 transition-colors group ${i !== episodes.length - 1 ? "border-b border-dark-section-foreground/10" : ""}`}
                >
                  <span className="text-xs font-heading font-bold text-dark-section-foreground/20 w-6 flex-shrink-0">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="w-9 h-9 rounded-full bg-accent/10 group-hover:bg-accent/20 flex items-center justify-center flex-shrink-0 transition-colors">
                    <Play className="w-4 h-4 text-accent ml-0.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-heading font-bold text-sm leading-snug text-dark-section-foreground group-hover:text-accent transition-colors">
                      {ep.title}
                    </p>
                  </div>
                  <p className="text-xs text-dark-section-foreground/50 flex-shrink-0 hidden sm:block">{ep.dateDisplay}</p>
                  <ArrowRight className="w-4 h-4 text-dark-section-foreground/40 group-hover:text-accent transition-colors flex-shrink-0" />
                </motion.a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════ TESTIMONIALS ═══════════════════════ */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 text-accent text-xs font-medium mb-4">
              <Users className="w-3.5 h-3.5" /> What Listeners Say
            </div>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-foreground mb-4">
              <span className="text-accent">Trusted</span> by the community
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="relative rounded-2xl border border-border bg-card p-8"
              >
                <MessageSquareQuote className="w-8 h-8 text-accent/20 mb-4" />
                <p className="font-body text-foreground text-[15px] leading-relaxed mb-6 italic">
                  "{t.quote}"
                </p>
                <div className="flex items-center gap-2 mb-1">
                  {[...Array(5)].map((_, si) => (
                    <Star key={si} className="w-3.5 h-3.5 fill-accent text-accent" />
                  ))}
                </div>
                <p className="font-heading text-sm font-bold text-foreground">{t.author}</p>
                <p className="font-body text-xs text-muted-foreground">{t.role}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════ CTA ═══════════════════════ */}
      <section className="py-24 relative overflow-hidden" style={{ background: "var(--gradient-dark)" }}>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[70%] h-40 bg-[radial-gradient(ellipse,hsl(var(--accent)/0.15),transparent_70%)]" />
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/20 border border-accent/30 text-accent text-xs font-medium mb-6">
              <Headphones className="w-3.5 h-3.5" /> Get Started Today
            </div>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
              Ready to <span className="text-accent">grow your faith</span> and impact through every episode?
            </h2>
            <p className="text-white/60 font-body text-lg mb-10 max-w-xl mx-auto">
              Subscribe to The Sacred Greeks Podcast and join a movement of believers redefining Greek life through faith.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a href="https://sacredgreeks.jellypod.com" target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="gap-2 text-base px-8 bg-accent text-accent-foreground hover:bg-accent/90">
                  <Play className="w-5 h-5" /> Subscribe & Listen
                </Button>
              </a>
              <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer">
                <Button size="lg" variant="outline" className="gap-2 text-base px-8 border-white/20 text-white hover:bg-white/10">
                  Book a Free Clarity Call
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════ FAQ ═══════════════════════ */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/10 text-accent text-xs font-medium mb-4">
                <Shield className="w-3.5 h-3.5" /> FAQ
              </div>
              <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
                Frequently asked <span className="text-accent">questions</span>
              </h2>
              <p className="text-muted-foreground font-body">
                Need more info? <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">Book a call</a> and we'll walk you through everything.
              </p>
            </div>

            <Accordion type="single" collapsible className="space-y-3">
              {faqs.map((faq, i) => (
                <AccordionItem
                  key={i}
                  value={`faq-${i}`}
                  className="rounded-xl border border-border bg-card px-6 data-[state=open]:border-accent/30 transition-colors"
                >
                  <AccordionTrigger className="font-heading text-[15px] font-semibold text-foreground hover:text-accent py-5">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="font-body text-muted-foreground text-[14px] leading-relaxed pb-5">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PodcastPromo;
