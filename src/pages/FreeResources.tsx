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
  ArrowUpRight, Sparkles, Search, LayoutGrid,
} from "lucide-react";

type Resource = {
  title: string;
  description: string;
  href: string;
  trial: string;
  category: string;
  external?: boolean;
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
  { category: "productivity", title: "Clarity App", description: "Free persona builder and clarity score for founders.", href: "/clarity-app", trial: "Free" },
  { category: "hr", title: "FocusOS HR", description: "Coaching and HR delivery platform for teams.", href: "/focusos-hr", trial: "30-day trial" },
  { category: "compliance", title: "Compliance Scorecard", description: "See exactly where your DODD agency stands in 12 minutes.", href: "/compliance-scorecard", trial: "Free" },
  { category: "coaching", title: "I WILL Framework", description: "Intention, Worth, Integrity, Learning, Leverage.", href: "/i-will-framework", trial: "Free" },
  { category: "speaking-writing", title: "I CAN'T to I WILL Podcast", description: "Real stories of the mindset shift, every week.", href: "/podcast/i-cant-to-i-will", trial: "Free" },
  { category: "speaking-writing", title: "StoryCast Academy", description: "Turn your story into a speaking asset that opens doors and closes rooms.", href: "https://story-casting-academy.lovable.app", trial: "Free", external: true },
  { category: "speaking-writing", title: "Sacred Greeks", description: "The truth about Greek life, faith, and culture in fraternity and sorority life.", href: "/sacred-greeks", trial: "Free" },
  { category: "credit-finance", title: "Prism Budget", description: "Envelope budgeting and cashflow clarity.", href: "/prism-budget", trial: "Free trial" },
  { category: "credit-finance", title: "FocusOS Capital", description: "Credit report parsing, business credit roadmap, and funding intelligence.", href: "/financial-command-center", trial: "Free" },
];

const CAT_LABEL: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c.label])
);

export default function FreeResources() {
  const [active, setActive] = useState<string>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return RESOURCES.filter((r) => {
      const catOk = active === "all" || r.category === active;
      const q = query.trim().toLowerCase();
      const qOk = !q || r.title.toLowerCase().includes(q) || r.description.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [active, query]);

  return (
    <div
      className="min-h-screen bg-[#0B0B0F] text-[#FDE68A]/90"
      style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}
    >
      <Helmet>
        <title>Free Resources & App Trials | Coach Lyman</title>
        <meta name="description" content="Try Coach Lyman's flagship apps free. One handpicked tool per area — productivity, HR, compliance, coaching, speaking, and finance." />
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
               Flagship tools across every area of your business. Filter, search, and start free with no overwhelm.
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

      {/* Deck */}
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-14">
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
                  <ResourceCard resource={r} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-20 relative overflow-hidden rounded-3xl border border-[#F59E0B]/30 bg-gradient-to-br from-[#141821] to-[#0B0B0F] p-8 sm:p-12">
          <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#F59E0B]/20 blur-3xl" />
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3
                className="text-2xl sm:text-3xl font-bold text-[#FDE68A]"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Not sure which one?
              </h3>
              <p className="text-[#FDE68A]/70 mt-2 max-w-md">
                Book a free 20-minute call and I'll point you to the right tool for where you are right now.
              </p>
            </div>
            <Link to="/strategy-call">
              <Button
                size="lg"
                className="gap-2 bg-[#F59E0B] text-[#0B0B0F] hover:bg-[#FDE68A] font-semibold"
              >
                Book a Free Call <ArrowUpRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function ResourceCard({ resource }: { resource: Resource }) {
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
  );
}
