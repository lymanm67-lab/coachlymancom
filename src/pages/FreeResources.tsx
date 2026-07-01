import "@fontsource/space-grotesk/500.css";
import "@fontsource/space-grotesk/700.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";

import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Zap, Users, ShieldCheck, GraduationCap, Mic, Wallet, BookOpen,
  ArrowUpRight, Sparkles, Search, LayoutGrid, ChevronRight, Info, X,
} from "lucide-react";

type Resource = {
  title: string;
  description: string;
  href: string;
  trial: string;
  category: string;
  external?: boolean;
  details: string;
  bestFor: string;
};

const CATEGORIES = [
  { id: "all", label: "All", icon: LayoutGrid },
  { id: "productivity", label: "Productivity", icon: Zap },
  { id: "hr", label: "HR & People", icon: Users },
  { id: "compliance", label: "Compliance", icon: ShieldCheck },
  { id: "coaching", label: "Coaching", icon: GraduationCap },
  { id: "speaking-writing", label: "Speaking & Writing", icon: Mic },
  { id: "faith-culture", label: "Faith & Culture", icon: BookOpen },
  { id: "credit-finance", label: "Credit & Finance", icon: Wallet },
] as const;

const RESOURCES: Resource[] = [
  {
    category: "productivity",
    title: "Clarity App",
    description: "Free persona builder and clarity score for founders.",
    href: "/clarity-app",
    trial: "Free",
    details: "Clarity App helps you build a clear personal or business persona. Answer a short diagnostic, get a scored clarity report, and see exactly where your vision, messaging, and execution align or drift.",
    bestFor: "Use this when you feel scattered, when your team is not on the same page, or before any big pivot or rebrand.",
  },
  {
    category: "hr",
    title: "FocusOS HR",
    description: "Coaching and HR delivery platform for teams.",
    href: "/focusos-hr",
    trial: "30-day trial",
    details: "A coaching and HR delivery platform designed to bring structure to people operations. It combines diagnostic tools, progress tracking, and team dashboards so you lead with data, not drama.",
    bestFor: "Use this when onboarding is inconsistent, turnover is high, or you need one place to track coaching outcomes across your team.",
  },
  {
    category: "compliance",
    title: "Compliance Scorecard",
    description: "See exactly where your DODD agency stands in 12 minutes.",
    href: "/compliance-scorecard",
    trial: "Free",
    details: "A fast diagnostic that benchmarks your DODD agency against Ohio regulations. In about 12 minutes you get a color-coded scorecard with priority fixes.",
    bestFor: "Use this before an audit, after a citation, or quarterly as a preventive health check for your compliance program.",
  },
  {
    category: "coaching",
    title: "I WILL Framework",
    description: "Intention, Worth, Integrity, Learning, Leverage.",
    href: "/i-will-framework",
    trial: "Free",
    details: "The five-pillar coaching framework: Intention, Worth, Integrity, Learning, Leverage. It is both a mindset model and a practical operating system for personal and professional growth.",
    bestFor: "Use this when you are stuck in self-doubt, building a new habit, or designing a coaching curriculum for others.",
  },
  {
    category: "speaking-writing",
    title: "I CAN'T to I WILL Podcast",
    description: "Real stories of the mindset shift, every week.",
    href: "/podcast/i-cant-to-i-will",
    trial: "Free",
    details: "Weekly conversations with founders, leaders, and everyday people who broke through the 'I can't' barrier. Each episode unpacks the moment of decision and the system that followed.",
    bestFor: "Use this for motivation during a slump, team listening sessions, or as a companion while you commute or work out.",
  },
  {
    category: "speaking-writing",
    title: "StoryCast Academy",
    description: "Turn your story into a speaking asset that opens doors and closes rooms.",
    href: "https://story-casting-academy.lovable.app",
    trial: "Free",
    external: true,
    details: "A training platform that teaches you how to turn personal experience into a speaking asset. From story architecture to stage delivery.",
    bestFor: "Use this when you have a message but no stage, before a keynote, or when you want to convert testimony into revenue.",
  },
  {
    category: "faith-culture",
    title: "Sacred Greeks",
    description: "The truth about Greek life, faith, and culture in fraternity and sorority life.",
    href: "/sacred-greeks",
    trial: "Free",
    details: "A cultural and faith-based exploration of Greek life. Content that helps you navigate fraternity and sorority membership with spiritual clarity and historical honesty.",
    bestFor: "Use this if you are considering Greek life, mentoring young people through recruitment, or leading a campus ministry.",
  },
  {
    category: "credit-finance",
    title: "Prism Budget",
    description: "Envelope budgeting and cashflow clarity.",
    href: "/prism-budget",
    trial: "Free trial",
    details: "An envelope-style budgeting tool that brings cashflow clarity. Track spending against real categories, set guardrails, and see where money actually goes.",
    bestFor: "Use this when paychecks disappear too fast, when you are saving for a goal, or when you need to show a lender you can manage cash.",
  },
  {
    category: "credit-finance",
    title: "FocusOS Capital",
    description: "Credit report parsing, business credit roadmap, and funding intelligence.",
    href: "/financial-command-center",
    trial: "Free",
    details: "Credit report parsing, business credit roadmap building, and funding intelligence. It translates raw credit data into a step-by-step capital access plan.",
    bestFor: "Use this before applying for a loan, after a credit denial, or when you want to build business credit separate from personal credit.",
  },
];

const CAT_LABEL: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c.label])
);

type SurveyOption = {
  label: string;
  category: string;
};

const SURVEY_OPTIONS: SurveyOption[] = [
  { label: "I am drowning in tasks and need focus", category: "productivity" },
  { label: "My team is disjointed and I need structure", category: "hr" },
  { label: "I am worried about compliance fines or audits", category: "compliance" },
  { label: "I feel like I am my own biggest obstacle", category: "coaching" },
  { label: "I have a message but do not know how to share it", category: "speaking-writing" },
  { label: "I am wrestling with faith and cultural pressure", category: "faith-culture" },
  { label: "I need capital or a clearer financial path", category: "credit-finance" },
];

export default function FreeResources() {
  const [active, setActive] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [surveyChoice, setSurveyChoice] = useState<string | null>(null);
  const [selected, setSelected] = useState<Resource | null>(null);

  const filtered = useMemo(() => {
    return RESOURCES.filter((r) => {
      const catOk = active === "all" || r.category === active;
      const q = query.trim().toLowerCase();
      const qOk = !q || r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [active, query]);

  const recommended = useMemo(() => {
    if (!surveyChoice) return null;
    return RESOURCES.find((r) => r.category === surveyChoice) ?? null;
  }, [surveyChoice]);

  return (
    <div
      className="min-h-screen bg-[#0B0B0F] text-[#FDE68A]/90"
      style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
    >
      <Helmet>
        <title>Free Resources & App Trials | Coach Lyman</title>
        <meta name="description" content="Try Coach Lyman's flagship apps free. Productivity, HR, compliance, coaching, speaking, and finance." />
        <link rel="canonical" href="https://www.coachlyman.com/free-resources" />
        <meta property="og:title" content="Free Resources & App Trials | Coach Lyman" />
        <meta property="og:description" content="One handpicked free tool per area. Pick where you need help most and start free." />
        <meta property="og:url" content="https://www.coachlyman.com/free-resources" />
        <meta property="og:type" content="website" />
      </Helmet>

      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-20 h-[500px] w-[500px] rounded-full bg-[#F59E0B]/20 blur-[140px]" />
        <div className="absolute top-1/3 -right-32 h-[420px] w-[420px] rounded-full bg-[#FDE68A]/10 blur-[160px]" />
      </div>

      <section className="relative border-b border-[#FDE68A]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <Badge className="mb-5 gap-1.5 bg-[#F59E0B]/15 text-[#FDE68A] border-[#F59E0B]/30 hover:bg-[#F59E0B]/20">
              <Sparkles className="w-3.5 h-3.5" /> Free to Try
            </Badge>
            <h1
              className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight text-[#FDE68A] leading-[1.02]"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Pick the one <span className="text-[#F59E0B]">that fits.</span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-[#FDE68A]/70 max-w-xl">
              One handpicked tool per area of your business. Filter, search, and start free with no overwhelm.
            </p>
          </motion.div>

          {/* Controls */}
          <div className="mt-10 flex flex-col gap-4">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#FDE68A]/50" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tools..."
                className="pl-10 bg-[#141821] border-[#FDE68A]/15 text-[#FDE68A] placeholder:text-[#FDE68A]/40 focus-visible:ring-[#F59E0B]/40"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => {
                const Icon = c.icon;
                const isActive = active === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => setActive(c.id)}
                    className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium border transition-all ${
                      isActive
                        ? "border-[#F59E0B] text-[#0B0B0F] bg-[#F59E0B]"
                        : "border-[#FDE68A]/15 text-[#FDE68A]/70 hover:border-[#F59E0B]/50 hover:text-[#FDE68A]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="relative border-b border-[#FDE68A]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="max-w-3xl"
          >
            <h2
              className="text-3xl sm:text-4xl font-bold text-[#FDE68A] leading-tight"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Real tools. Real problems. No catch.
            </h2>
            <p className="mt-5 text-lg text-[#FDE68A]/70 leading-relaxed">
              Every tool on this page was built because I kept seeing the same gap: talented people stuck behind broken systems, unclear mindsets, or compliance headaches that drain the joy out of the work. I give them away because I believe you should experience the value before you ever invest. Pick the one that matches where you are right now. Use it. If it moves the needle, we will talk about what is next.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Deck */}
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-14">
        {surveyChoice && recommended && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10 rounded-2xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-6 sm:p-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs uppercase tracking-[0.15em] text-[#F59E0B] font-semibold">
                  Recommended for you
                </span>
                <h3
                  className="text-xl sm:text-2xl font-bold text-[#FDE68A] mt-1"
                  style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  {recommended.title}
                </h3>
                <p className="text-[#FDE68A]/70 mt-1 max-w-lg">{recommended.description}</p>
              </div>
              <Button
                onClick={() => {
                  setActive(recommended.category);
                  setSurveyChoice(null);
                }}
                className="gap-2 bg-[#F59E0B] text-[#0B0B0F] hover:bg-[#FDE68A] font-semibold"
              >
                See it in the deck <ArrowUpRight className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}

        <AnimatePresence mode="popLayout">
          {filtered.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-24 text-[#FDE68A]/60"
            >
              No tools match that search. Try a different keyword.
            </motion.div>
          ) : (
            <motion.div
              layout
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filtered.map((r, i) => (
                <motion.div
                  key={r.href}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, delay: i * 0.04 }}
                >
                  <ResourceCard resource={r} onOpenDetails={() => setSelected(r)} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Survey / CTA panel */}
        <div className="mt-20 relative overflow-hidden rounded-3xl border border-[#F59E0B]/30 bg-gradient-to-br from-[#141821] to-[#0B0B0F] p-8 sm:p-10">
          <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#F59E0B]/20 blur-3xl" />
          <div className="relative">
            <h3
              className="text-2xl sm:text-3xl font-bold text-[#FDE68A]"
              style={{ fontFamily: "'Space Grotesk', sans-serif" }}
            >
              Not sure which one?
            </h3>
            <p className="text-[#FDE68A]/70 mt-2 max-w-xl">
              Answer one quick question and I will point you to the best place to start.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {SURVEY_OPTIONS.map((opt) => (
                <button
                  key={opt.category}
                  onClick={() => setSurveyChoice(opt.category)}
                  className={`text-left text-sm font-medium rounded-xl border transition-all p-4 ${
                    surveyChoice === opt.category
                      ? "border-[#F59E0B] bg-[#F59E0B]/15 text-[#FDE68A]"
                      : "border-[#FDE68A]/10 bg-[#0B0B0F]/50 text-[#FDE68A]/80 hover:border-[#F59E0B]/40 hover:text-[#FDE68A]"
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    {opt.label}
                    <ChevronRight className={`w-4 h-4 shrink-0 transition-transform ${
                      surveyChoice === opt.category ? "rotate-90 text-[#F59E0B]" : "text-[#FDE68A]/40"
                    }`} />
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <Link to="/strategy-call">
                <Button
                  size="lg"
                  className="gap-2 bg-[#F59E0B] text-[#0B0B0F] hover:bg-[#FDE68A] font-semibold"
                >
                  Book a Free Call <ArrowUpRight className="w-4 h-4" />
                </Button>
              </Link>
              <span className="text-sm text-[#FDE68A]/50">
                Or talk to me directly and I will match you in real time.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Pop-out modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
            onClick={() => setSelected(null)}
          >
            <div className="absolute inset-0 bg-[#0B0B0F]/80 backdrop-blur-sm" />
            <motion.div
              key="modal-panel"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-2xl border border-[#FDE68A]/15 bg-[#141821] shadow-2xl overflow-hidden"
            >
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F59E0B]/60 to-transparent" />

              <button
                onClick={() => setSelected(null)}
                className="absolute top-4 right-4 inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#FDE68A]/15 text-[#FDE68A]/60 hover:text-[#FDE68A] hover:border-[#F59E0B]/40 transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="p-6 sm:p-8">
                <span className="text-[10px] uppercase tracking-[0.15em] text-[#F59E0B] font-semibold">
                  {CAT_LABEL[selected.category]}
                </span>
                <h3
                  className="text-2xl sm:text-3xl font-bold text-[#FDE68A] mt-2 leading-tight"
                  style={{ fontFamily: "'Space Grotesk', sans-serif" }}
                >
                  {selected.title}
                </h3>

                <div className="mt-6 space-y-5">
                  <div>
                    <h4 className="text-sm font-semibold text-[#F59E0B] uppercase tracking-wider mb-2">
                      What it does
                    </h4>
                    <p className="text-[#FDE68A]/80 leading-relaxed">
                      {selected.details}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#F59E0B]/20 bg-[#F59E0B]/10 p-4">
                    <h4 className="text-sm font-semibold text-[#F59E0B] uppercase tracking-wider mb-2">
                      Best way to use it
                    </h4>
                    <p className="text-[#FDE68A]/90 leading-relaxed">
                      {selected.bestFor}
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex items-center gap-3">
                  {selected.external ? (
                    <a
                      href={selected.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F59E0B] text-[#0B0B0F] font-semibold hover:bg-[#FDE68A] transition-colors"
                    >
                      Try it free <ArrowUpRight className="w-4 h-4" />
                    </a>
                  ) : (
                    <Link
                      to={selected.href}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F59E0B] text-[#0B0B0F] font-semibold hover:bg-[#FDE68A] transition-colors"
                    >
                      Try it free <ArrowUpRight className="w-4 h-4" />
                    </Link>
                  )}
                  <span className="text-xs text-[#FDE68A]/50">
                    {selected.trial}
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ResourceCard({ resource, onOpenDetails }: { resource: Resource; onOpenDetails: () => void }) {
  const Wrap = ({ children }: { children: React.ReactNode }) =>
    resource.external ? (
      <a href={resource.href} target="_blank" rel="noopener noreferrer" className="block h-full">
        {children}
      </a>
    ) : (
      <Link to={resource.href} className="block h-full">
        {children}
      </Link>
    );

  return (
    <div className="relative h-full">
      <Wrap>
        <motion.div
          whileHover={{ y: -4 }}
          transition={{ type: "spring", stiffness: 300, damping: 22 }}
          className="group relative h-full rounded-2xl border border-[#FDE68A]/10 bg-[#141821]/80 backdrop-blur p-6 overflow-hidden transition-colors hover:border-[#F59E0B]/50"
        >
          <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-[#F59E0B]/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-start justify-between gap-3 mb-4">
            <span className="text-[10px] uppercase tracking-[0.15em] text-[#F59E0B] font-semibold">
              {CAT_LABEL[resource.category]}
            </span>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#F59E0B]/15 text-[#FDE68A] border border-[#F59E0B]/30">
              {resource.trial}
            </span>
          </div>
          <h3
            className="text-xl font-bold text-[#FDE68A] mb-2 leading-tight"
            style={{ fontFamily: "'Space Grotesk', sans-serif" }}
          >
            {resource.title}
          </h3>
          <p className="text-sm text-[#FDE68A]/60 leading-relaxed mb-6">
            {resource.description}
          </p>
          <div className="flex items-center gap-1.5 text-sm font-medium text-[#F59E0B] group-hover:gap-2.5 transition-all">
            Try it free
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </motion.div>
      </Wrap>

      {/* Pop-out trigger */}
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onOpenDetails();
        }}
        className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full border border-[#FDE68A]/15 text-[#FDE68A]/50 hover:text-[#FDE68A] hover:border-[#F59E0B]/40 bg-[#141821]/60 backdrop-blur transition-colors z-10"
        aria-label={`Learn more about ${resource.title}`}
      >
        <Info className="w-4 h-4" />
      </button>
    </div>
  );
}