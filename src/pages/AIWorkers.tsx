import { useEffect, useMemo, useState } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import {
  Compass, ClipboardList, ShieldOff, Target, PenTool, Loader2,
  Sparkles, ArrowRight, Search, Brain, Bot, LayoutGrid, Feather,
  LineChart, BarChart3, Zap, Plug, Play, ChevronRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

const iconMap: Record<string, any> = {
  compass: Compass, "clipboard-list": ClipboardList, "shield-off": ShieldOff,
  target: Target, "pen-tool": PenTool, search: Search, brain: Brain, bot: Bot,
  "layout-grid": LayoutGrid, feather: Feather, "line-chart": LineChart, "bar-chart-3": BarChart3,
};

const META: Record<string, { model: string; accent: string; tagline: string; sample: string }> = {
  "clarity-pathfinder":   { model: "GPT-5",          accent: "#60a5fa", tagline: "Pick one priority. Ship it.",            sample: "What's the ONE move that unlocks Q3?" },
  "session-prep":         { model: "Gemini 3 Flash", accent: "#34d399", tagline: "Walk into every call focused.",          sample: "Brief me on the Acme intro call in 5 minutes." },
  "mask-breaker":         { model: "GPT-5",          accent: "#fbbf24", tagline: "Name the mask. Drop the cost.",          sample: "Where am I performing instead of leading?" },
  "discipline-builder":   { model: "Gemini 3 Flash", accent: "#a78bfa", tagline: "Engineer the habit. Lock the streak.",   sample: "Design a 21-day morning ritual I'll actually keep." },
  "content-studio":       { model: "Gemini 2.5 Pro", accent: "#f472b6", tagline: "Reels, emails, carousels in minutes.",   sample: "Spin this idea into a 7-post LinkedIn series." },
  "research-analyst":     { model: "Perplexity",     accent: "#22d3ee", tagline: "Live web research with real citations.", sample: "Latest 2026 stats on executive burnout." },
  "deep-thinker":         { model: "Claude",         accent: "#818cf8", tagline: "Reason through hard trade-offs.",        sample: "Should I hire a COO or systematize first?" },
  "agentic-tasker":       { model: "Manus",          accent: "#e879f9", tagline: "Hand off the work end-to-end.",          sample: "Build me a launch checklist + execute step 1." },
  "funnel-architect":     { model: "GPT-5",          accent: "#fb923c", tagline: "Blueprints, VSL, stack, follow-up.",     sample: "Design a $5K coaching funnel for founders." },
  "brand-voice-editor":   { model: "Claude",         accent: "#f87171", tagline: "Rewrite in your trademarked voice.",     sample: "Rewrite this email in my Lyman™ voice." },
  "seo-strategist":       { model: "Perplexity",     accent: "#5eead4", tagline: "Keywords, SERP gaps, content briefs.",   sample: "Find untapped keywords for 'leadership clarity'." },
  "data-insights":        { model: "Gemini 2.5 Pro", accent: "#facc15", tagline: "Plain-English findings from any data.",  sample: "What's the story in last quarter's CSV?" },
};

interface Worker { id: string; name: string; slug: string; description: string; icon: string; }

const AIWorkers = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("All");
  const [hovered, setHovered] = useState<string | null>(null);
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const isMobile = useIsMobile();

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("workers").select("*").eq("active", true);
      if (data) {
        const order = Object.keys(META);
        data.sort((a: any, b: any) => order.indexOf(a.slug) - order.indexOf(b.slug));
        setWorkers(data);
      }
      setLoading(false);
    })();
  }, []);

  // Rotate the spotlight worker every 4s
  useEffect(() => {
    if (workers.length === 0) return;
    const t = setInterval(() => setSpotlightIdx((i) => (i + 1) % workers.length), 4000);
    return () => clearInterval(t);
  }, [workers.length]);

  // Engine stats — hook must run before any early return
  const engineCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    workers.forEach((w) => {
      const m = META[w.slug]?.model || "Other";
      counts[m] = (counts[m] || 0) + 1;
    });
    return counts;
  }, [workers]);

  if (checking || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const engines = ["All", "GPT-5", "Claude", "Gemini 3 Flash", "Gemini 2.5 Pro", "Perplexity", "Manus"];
  const visible = filter === "All" ? workers : workers.filter((w) => META[w.slug]?.model === filter);
  const spotlight = workers[spotlightIdx];
  const spotlightMeta = spotlight ? META[spotlight.slug] : null;

  return (
    <div
      className="min-h-screen text-foreground"
      style={{
        fontFamily: "'Space Grotesk', 'DM Sans', system-ui, sans-serif",
        background:
          "radial-gradient(1200px 600px at 10% -10%, rgba(79,70,229,0.28), transparent 60%), radial-gradient(900px 500px at 100% 0%, rgba(168,85,247,0.18), transparent 55%), linear-gradient(180deg, #0a0a1a 0%, #0c0c22 100%)",
      }}
    >
      <Helmet>
        <title>Clarity Suite | CoachLyman</title>
        <meta name="description" content="AI-powered coaching workers built on best-fit engines — GPT-5, Claude, Perplexity, Gemini, and Manus." />
        <link rel="canonical" href="https://www.coachlyman.com/ai-workers" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap" />
      </Helmet>
      {isMobile && <Header />}

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-14">
        {/* === HERO === */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <Badge variant="outline" className="mb-4 border-indigo-400/40 text-indigo-200 bg-indigo-500/10">
            <Sparkles className="w-3 h-3 mr-1.5" /> Clarity Suite ™
          </Badge>
          <h1 className="text-4xl md:text-6xl font-bold mb-4 tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            <span className="bg-gradient-to-r from-white via-indigo-100 to-indigo-300 bg-clip-text text-transparent">
              Twelve specialists.
            </span>
            <br />
            <span className="bg-gradient-to-r from-indigo-300 via-fuchsia-300 to-amber-200 bg-clip-text text-transparent">
              One coaching team.
            </span>
          </h1>
          <p className="text-base md:text-lg max-w-2xl mx-auto text-indigo-100/70" style={{ fontFamily: "'DM Sans', sans-serif" }}>
            Every worker is routed to its best-fit engine. Pick one, answer a few prompts, ship the next step.
          </p>
        </motion.div>

        {/* === SPOTLIGHT (rotating featured worker) === */}
        {spotlight && spotlightMeta && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative mb-10 rounded-3xl overflow-hidden border border-white/10 backdrop-blur-sm"
            style={{
              background: `linear-gradient(135deg, ${spotlightMeta.accent}18 0%, transparent 60%), linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01))`,
              boxShadow: `0 30px 80px -40px ${spotlightMeta.accent}66`,
            }}
          >
            {/* animated blob */}
            <motion.div
              key={spotlight.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 0.45, scale: 1 }}
              transition={{ duration: 1.2 }}
              className="absolute -top-32 -right-20 w-[420px] h-[420px] rounded-full blur-3xl pointer-events-none"
              style={{ background: spotlightMeta.accent }}
            />
            <div className="relative grid md:grid-cols-[1.4fr_1fr] gap-6 p-6 md:p-10 items-center">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-indigo-200/70 font-mono">Now featuring</span>
                  <div className="flex gap-1">
                    {workers.slice(0, 6).map((_, i) => (
                      <div key={i} className={`h-1 w-4 rounded-full transition-all ${i === spotlightIdx % 6 ? "bg-white" : "bg-white/15"}`} />
                    ))}
                  </div>
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={spotlight.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.4 }}
                  >
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-3 tracking-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                      {spotlight.name}
                    </h2>
                    <p className="text-base md:text-lg text-indigo-100/80 mb-5 max-w-xl" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                      {spotlightMeta.tagline}
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        to={`/ai-workers/${spotlight.slug}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white transition-all hover:scale-[1.03]"
                        style={{ background: `linear-gradient(135deg, ${spotlightMeta.accent}, ${spotlightMeta.accent}aa)`, boxShadow: `0 10px 30px -10px ${spotlightMeta.accent}` }}
                      >
                        <Play className="w-3.5 h-3.5 fill-current" /> Run this worker
                      </Link>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono border border-white/10 bg-black/30 text-indigo-100/80">
                        <Plug className="w-3 h-3" style={{ color: spotlightMeta.accent }} /> {spotlightMeta.model}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
              {/* Sample prompt preview */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={spotlight.id + "-sample"}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.5 }}
                  className="hidden md:block rounded-2xl border border-white/10 bg-black/40 p-5 backdrop-blur-md"
                >
                  <div className="text-[10px] uppercase tracking-widest text-indigo-200/60 mb-2 font-mono">Try asking</div>
                  <div className="text-white/90 text-sm leading-relaxed font-mono">
                    <span className="text-indigo-300">›</span> {spotlightMeta.sample}
                  </div>
                  <div className="mt-4 flex items-center gap-1.5 text-[10px] text-indigo-200/50 font-mono">
                    <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: spotlightMeta.accent }} />
                    routed to {spotlightMeta.model}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {/* === ENGINE FILTER BAR === */}
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {engines.map((e) => {
            const count = e === "All" ? workers.length : engineCounts[e] || 0;
            const isActive = filter === e;
            return (
              <button
                key={e}
                onClick={() => setFilter(e)}
                className={`group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs md:text-sm border transition-all ${
                  isActive
                    ? "bg-indigo-500 text-white border-indigo-400 shadow-[0_0_24px_rgba(79,70,229,0.5)]"
                    : "bg-white/5 border-white/10 text-indigo-100/70 hover:bg-white/10 hover:border-white/20"
                }`}
                style={{ fontFamily: "'DM Sans', sans-serif" }}
              >
                {e}
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${isActive ? "bg-white/20" : "bg-white/5"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* === GRID === */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-[200px] rounded-2xl border border-white/10 bg-white/[0.02] animate-pulse" />
            ))}
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5"
          >
            <AnimatePresence mode="popLayout">
              {visible.map((worker, idx) => {
                const meta = META[worker.slug] ?? { model: "Gemini 3 Flash", accent: "#818cf8", tagline: worker.description, sample: "" };
                const Icon = iconMap[worker.icon] || Compass;
                const isHover = hovered === worker.id;
                return (
                  <motion.div
                    key={worker.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.35, delay: Math.min(idx * 0.03, 0.3) }}
                    onMouseEnter={() => setHovered(worker.id)}
                    onMouseLeave={() => setHovered(null)}
                  >
                    <Link
                      to={`/ai-workers/${worker.slug}`}
                      className="group relative block h-full rounded-2xl p-6 overflow-hidden border border-white/10 bg-white/[0.03] backdrop-blur-sm transition-all duration-300 hover:border-white/25 hover:-translate-y-1"
                      style={{
                        boxShadow: isHover
                          ? `0 0 0 1px ${meta.accent}55 inset, 0 24px 60px -30px ${meta.accent}99`
                          : `0 0 0 1px rgba(255,255,255,0.04) inset, 0 12px 40px -24px ${meta.accent}55`,
                      }}
                    >
                      {/* corner glow */}
                      <div
                        className="absolute -top-24 -right-24 w-56 h-56 rounded-full opacity-30 group-hover:opacity-70 transition-opacity duration-500 blur-3xl"
                        style={{ background: meta.accent }}
                      />
                      {/* dot grid */}
                      <div
                        className="absolute inset-0 opacity-[0.05] pointer-events-none"
                        style={{
                          backgroundImage: `radial-gradient(${meta.accent} 1px, transparent 1px)`,
                          backgroundSize: "18px 18px",
                        }}
                      />
                      {/* engine badge */}
                      <div className="relative flex items-start justify-between mb-6">
                        <motion.div
                          animate={isHover ? { rotate: [0, -6, 6, 0], scale: 1.05 } : { rotate: 0, scale: 1 }}
                          transition={{ duration: 0.5 }}
                          className="w-12 h-12 rounded-xl flex items-center justify-center border border-white/10"
                          style={{ background: `linear-gradient(135deg, ${meta.accent}3a, transparent)` }}
                        >
                          <Icon className="w-5 h-5" style={{ color: meta.accent }} />
                        </motion.div>
                        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-mono border border-white/10 bg-black/30 text-indigo-100/80">
                          <Plug className="w-3 h-3" style={{ color: meta.accent }} />
                          {meta.model}
                        </div>
                      </div>

                      <div className="relative">
                        <h3 className="text-lg md:text-xl font-semibold text-white mb-1.5" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                          {worker.name}
                        </h3>
                        <p className="text-sm text-indigo-100/65 mb-4 min-h-[2.5rem]" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                          {meta.tagline}
                        </p>

                        {/* expanding sample on hover */}
                        <AnimatePresence>
                          {isHover && meta.sample && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.25 }}
                              className="overflow-hidden mb-3"
                            >
                              <div className="rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-[11px] font-mono text-indigo-100/70 leading-relaxed">
                                <span style={{ color: meta.accent }}>›</span> {meta.sample}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div className="flex items-center justify-between">
                          <div className="inline-flex items-center text-xs font-semibold text-indigo-100/80 group-hover:text-white transition-colors">
                            <Zap className="w-3 h-3 mr-1.5" style={{ color: meta.accent }} />
                            Run worker
                            <ArrowRight className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-1" />
                          </div>
                          <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/60 transition-colors" />
                        </div>
                      </div>

                      {/* bottom accent line */}
                      <div
                        className="absolute bottom-0 left-0 right-0 h-[2px] origin-left transition-transform duration-500 group-hover:scale-x-100 scale-x-0"
                        style={{ background: `linear-gradient(90deg, transparent, ${meta.accent}, transparent)` }}
                      />
                    </Link>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {visible.length === 0 && (
              <div className="col-span-full text-center py-16 text-indigo-100/60">
                No workers matched <span className="text-white">{filter}</span> yet.
              </div>
            )}
          </motion.div>
        )}

        {/* === HOW IT WORKS === */}
        <section className="mt-16 md:mt-20">
          <div className="text-center mb-8">
            <h3 className="text-2xl md:text-3xl font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              How the suite works
            </h3>
            <p className="text-sm text-indigo-100/60 mt-2">Four steps from question to shipped action.</p>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4 relative">
            {[
              { n: "01", t: "Pick a worker", d: "Match the engine to the job.", c: "#60a5fa" },
              { n: "02", t: "Answer prompts", d: "Quick context, no fluff.",     c: "#a78bfa" },
              { n: "03", t: "Run it",         d: "Best-fit AI delivers.",        c: "#f472b6" },
              { n: "04", t: "Ship the step",  d: "Copy, save, act today.",       c: "#fbbf24" },
            ].map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="relative rounded-2xl border border-white/10 bg-white/[0.02] p-5 hover:bg-white/[0.04] transition-colors group"
              >
                <div className="flex items-baseline justify-between mb-2">
                  <div className="text-3xl font-bold" style={{ fontFamily: "'Space Grotesk', sans-serif", color: `${s.c}66` }}>
                    {s.n}
                  </div>
                  <div className="w-2 h-2 rounded-full opacity-50 group-hover:opacity-100 transition-opacity" style={{ background: s.c }} />
                </div>
                <div className="text-white font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  {s.t}
                </div>
                <div className="text-sm text-indigo-100/60 mt-1" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                  {s.d}
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AIWorkers;
