import { useEffect, useState } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import {
  Compass, ClipboardList, ShieldOff, Target, PenTool, Loader2,
  Sparkles, ArrowRight, Search, Brain, Bot, LayoutGrid, Feather,
  LineChart, BarChart3, Zap, Plug,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

// === Worker meta ===
const iconMap: Record<string, any> = {
  compass: Compass,
  "clipboard-list": ClipboardList,
  "shield-off": ShieldOff,
  target: Target,
  "pen-tool": PenTool,
  search: Search,
  brain: Brain,
  bot: Bot,
  "layout-grid": LayoutGrid,
  feather: Feather,
  "line-chart": LineChart,
  "bar-chart-3": BarChart3,
};

const META: Record<string, { model: string; accent: string; tagline: string; size: string }> = {
  "clarity-pathfinder":   { model: "GPT-5",          accent: "#60a5fa", tagline: "Pick one priority. Ship it.",              size: "col-span-2 row-span-2" },
  "session-prep":         { model: "Gemini 3 Flash", accent: "#34d399", tagline: "Walk into every call focused.",            size: "col-span-1 row-span-1" },
  "mask-breaker":         { model: "GPT-5",          accent: "#fbbf24", tagline: "Name the mask. Drop the cost.",            size: "col-span-1 row-span-1" },
  "discipline-builder":   { model: "Gemini 3 Flash", accent: "#a78bfa", tagline: "Engineer the habit. Lock the streak.",     size: "col-span-1 row-span-2" },
  "content-studio":       { model: "Gemini 2.5 Pro", accent: "#f472b6", tagline: "Reels, emails, carousels in minutes.",     size: "col-span-2 row-span-1" },
  "research-analyst":     { model: "Perplexity",     accent: "#22d3ee", tagline: "Live web research with real citations.",   size: "col-span-1 row-span-1" },
  "deep-thinker":         { model: "Claude",         accent: "#818cf8", tagline: "Reason through hard trade-offs.",          size: "col-span-1 row-span-1" },
  "agentic-tasker":       { model: "Manus",          accent: "#e879f9", tagline: "Hand off the work end-to-end.",            size: "col-span-1 row-span-1" },
  "funnel-architect":     { model: "GPT-5",          accent: "#fb923c", tagline: "Blueprints, VSL, stack, follow-up.",       size: "col-span-2 row-span-1" },
  "brand-voice-editor":   { model: "Claude",         accent: "#f87171", tagline: "Rewrite in your trademarked voice.",       size: "col-span-1 row-span-1" },
  "seo-strategist":       { model: "Perplexity",     accent: "#5eead4", tagline: "Keywords, SERP gaps, content briefs.",     size: "col-span-1 row-span-1" },
  "data-insights":        { model: "Gemini 2.5 Pro", accent: "#facc15", tagline: "Plain-English findings from any data.",    size: "col-span-2 row-span-1" },
};

interface Worker { id: string; name: string; slug: string; description: string; icon: string; }

const AIWorkers = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("All");
  const isMobile = useIsMobile();

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("workers").select("*").eq("active", true);
      if (data) {
        // sort to put bigger tiles in stable order
        const order = Object.keys(META);
        data.sort((a: any, b: any) => order.indexOf(a.slug) - order.indexOf(b.slug));
        setWorkers(data);
      }
      setLoading(false);
    })();
  }, []);

  if (checking || !isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const engines = ["All", "GPT-5", "Claude", "Gemini 3 Flash", "Gemini 2.5 Pro", "Perplexity", "Manus"];
  const visible = filter === "All" ? workers : workers.filter((w) => META[w.slug]?.model === filter);

  return (
    <div
      className="min-h-screen text-foreground"
      style={{
        fontFamily: "'Space Grotesk', 'DM Sans', system-ui, sans-serif",
        background:
          "radial-gradient(1200px 600px at 10% -10%, rgba(79,70,229,0.25), transparent 60%), radial-gradient(900px 500px at 100% 0%, rgba(30,30,90,0.45), transparent 55%), linear-gradient(180deg, #0a0a1a 0%, #0c0c22 100%)",
      }}
    >
      <Helmet>
        <title>Clarity Suite | CoachLyman</title>
        <meta
          name="description"
          content="AI-powered coaching workers built on best-fit engines — GPT-5, Claude, Perplexity, Gemini, and Manus."
        />
        <link rel="canonical" href="https://www.coachlyman.com/ai-workers" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=DM+Sans:wght@400;500;600&display=swap"
        />
      </Helmet>
      {isMobile && <Header />}

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10 md:mb-14"
        >
          <Badge
            variant="outline"
            className="mb-4 border-indigo-400/40 text-indigo-200 bg-indigo-500/10"
          >
            <Sparkles className="w-3 h-3 mr-1.5" /> Clarity Suite ™
          </Badge>
          <h1
            className="text-4xl md:text-6xl font-bold mb-4 tracking-tight"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            <span className="bg-gradient-to-r from-white via-indigo-100 to-indigo-300 bg-clip-text text-transparent">
              Twelve specialists.
            </span>
            <br />
            <span className="bg-gradient-to-r from-indigo-300 via-fuchsia-300 to-amber-200 bg-clip-text text-transparent">
              One coaching team.
            </span>
          </h1>
          <p
            className="text-base md:text-lg max-w-2xl mx-auto text-indigo-100/70"
            style={{ fontFamily: "'DM Sans', sans-serif" }}
          >
            Every worker is routed to its best-fit engine, so you get the right answer the first time. Pick one, answer a few prompts, ship the next step.
          </p>
        </motion.div>

        {/* Filter chips */}
        <div className="flex flex-wrap gap-2 justify-center mb-10">
          {engines.map((e) => (
            <button
              key={e}
              onClick={() => setFilter(e)}
              className={`px-3 py-1.5 rounded-full text-xs md:text-sm border transition-all ${
                filter === e
                  ? "bg-indigo-500 text-white border-indigo-400 shadow-[0_0_20px_rgba(79,70,229,0.45)]"
                  : "bg-white/5 border-white/10 text-indigo-100/70 hover:bg-white/10"
              }`}
              style={{ fontFamily: "'DM Sans', sans-serif" }}
            >
              {e === "All" ? <>All <span className="opacity-50">({workers.length})</span></> : e}
            </button>
          ))}
        </div>

        {/* Bento grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5 mb-10">
            {/* Intro card stays visible while workers load so the grid never looks empty */}
            <div className="md:col-span-2 rounded-2xl border border-indigo-400/20 bg-gradient-to-br from-indigo-500/10 via-fuchsia-500/5 to-transparent p-6 md:p-8">
              <Badge variant="outline" className="mb-3 border-indigo-400/40 text-indigo-200 bg-indigo-500/10">
                <Sparkles className="w-3 h-3 mr-1.5" /> What this suite does
              </Badge>
              <h2 className="text-xl md:text-2xl font-semibold text-white mb-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                Twelve AI specialists, one team.
              </h2>
              <p className="text-sm md:text-base text-indigo-100/75 leading-relaxed" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                Each worker is routed to its best-fit engine — GPT-5 for blueprints, Claude for deep reasoning, Perplexity for live research, Gemini for data, Manus for end-to-end tasks. Pick one, answer a few prompts, ship the next step.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-indigo-200/70">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Loading workers…
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 md:p-8 flex flex-col justify-center">
              <div className="text-3xl font-bold text-indigo-300/40 mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>01</div>
              <div className="text-white font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>Pick a worker</div>
              <div className="text-sm text-indigo-100/60 mt-1" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                Match the engine to the job.
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 auto-rows-[180px] gap-4 md:gap-5">
            {visible.map((worker, idx) => {
              const meta = META[worker.slug] ?? { model: "Gemini 3 Flash", accent: "#818cf8", tagline: worker.description, size: "col-span-1 row-span-1" };
              const Icon = iconMap[worker.icon] || Compass;
              return (
                <motion.div
                  key={worker.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: idx * 0.04 }}
                  className={`relative ${isMobile ? "col-span-1 row-span-1" : meta.size}`}
                >
                  <Link
                    to={`/ai-workers/${worker.slug}`}
                    className="group relative h-full w-full rounded-2xl p-5 md:p-6 overflow-hidden border border-white/10 bg-white/[0.03] backdrop-blur-sm flex flex-col justify-between transition-all duration-300 hover:border-white/20 hover:-translate-y-1"
                    style={{
                      boxShadow: `0 0 0 1px rgba(255,255,255,0.04) inset, 0 12px 40px -20px ${meta.accent}55`,
                    }}
                  >
                    {/* glow */}
                    <div
                      className="absolute -top-20 -right-20 w-48 h-48 rounded-full opacity-30 group-hover:opacity-60 transition-opacity duration-500 blur-3xl"
                      style={{ background: meta.accent }}
                    />
                    {/* grid texture */}
                    <div
                      className="absolute inset-0 opacity-[0.04] pointer-events-none"
                      style={{
                        backgroundImage:
                          "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
                        backgroundSize: "32px 32px",
                      }}
                    />

                    {/* top */}
                    <div className="relative flex items-start justify-between">
                      <div
                        className="w-11 h-11 rounded-xl flex items-center justify-center border border-white/10"
                        style={{ background: `linear-gradient(135deg, ${meta.accent}33, transparent)` }}
                      >
                        <Icon className="w-5 h-5" style={{ color: meta.accent }} />
                      </div>
                      <div
                        className="flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] font-mono border border-white/10 bg-black/30 text-indigo-100/80"
                      >
                        <Plug className="w-3 h-3" style={{ color: meta.accent }} />
                        {meta.model}
                      </div>
                    </div>

                    {/* bottom */}
                    <div className="relative">
                      <h3
                        className="text-lg md:text-xl font-semibold text-white mb-1.5"
                        style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                      >
                        {worker.name}
                      </h3>
                      <p
                        className="text-sm text-indigo-100/65 mb-3 line-clamp-2"
                        style={{ fontFamily: "'DM Sans', sans-serif" }}
                      >
                        {meta.tagline}
                      </p>
                      <div className="flex items-center text-xs text-indigo-200/80 group-hover:text-white transition-colors">
                        <Zap className="w-3 h-3 mr-1.5" style={{ color: meta.accent }} />
                        <span>Run worker</span>
                        <ArrowRight className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}

            {visible.length === 0 && (
              <div className="col-span-full text-center py-16 text-indigo-100/60">
                No workers matched <span className="text-white">{filter}</span> yet.
              </div>
            )}
          </div>
        )}

        {/* How it works strip */}
        <section className="mt-20">
          <div className="grid md:grid-cols-4 gap-4">
            {[
              { n: "01", t: "Pick a worker", d: "Match the engine to the job." },
              { n: "02", t: "Answer prompts", d: "Quick context, no fluff." },
              { n: "03", t: "Run it", d: "Best-fit AI delivers the answer." },
              { n: "04", t: "Ship the step", d: "Copy, save, act today." },
            ].map((s) => (
              <div
                key={s.n}
                className="rounded-xl border border-white/10 bg-white/[0.02] p-5"
              >
                <div className="text-3xl font-bold text-indigo-300/40" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  {s.n}
                </div>
                <div className="text-white font-semibold mt-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                  {s.t}
                </div>
                <div className="text-sm text-indigo-100/60 mt-1" style={{ fontFamily: "'DM Sans', sans-serif" }}>
                  {s.d}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AIWorkers;
