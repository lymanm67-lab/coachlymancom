import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { AlertTriangle, Eye, Lock, TrendingDown, Flame, Lightbulb } from "lucide-react";

interface CuriosityHookProps {
  pillar?: string | null;
  productName?: string;
}

const PILLAR_HOOKS: Record<string, {
  openLoop: string;
  mysteryStats: { stat: string; label: string }[];
  teasers: string[];
  icon: any;
  badge: string;
}> = {
  compliance: {
    openLoop: "87% of DODD agencies that lose their license share one invisible pattern. Most owners never see it until the citation letter arrives.",
    mysteryStats: [
      { stat: "3.2x", label: "more likely to fail review without this system" },
      { stat: "$47K", label: "average cost of a single failed audit" },
      { stat: "14 days", label: "is all it takes to become audit-proof" },
    ],
    teasers: [
      "The #1 documentation gap auditors look for first (page 12)",
      "Why 'good enough' compliance costs agencies $47K+ per year",
      "The 3-step framework that turned a failing agency into a model provider",
    ],
    icon: AlertTriangle,
    badge: "⚠️ Compliance Risk Alert",
  },
  coaching: {
    openLoop: "The top 3% of entrepreneurs share one mental pattern that the other 97% actively avoid. It has nothing to do with strategy, funding, or talent.",
    mysteryStats: [
      { stat: "73%", label: "of founders quit after their first 'no'" },
      { stat: "5.4x", label: "revenue difference with this one shift" },
      { stat: "21 days", label: "to rewire your default response" },
    ],
    teasers: [
      "The rejection pattern silently killing your close rate (Chapter 3)",
      "Why 'hustle harder' is the worst advice for stuck entrepreneurs",
      "The counterintuitive habit 6-figure coaches use every morning",
    ],
    icon: Eye,
    badge: "🔍 What Top Performers Know",
  },
  faith: {
    openLoop: "Most pastors lose their most promising young leaders to a question they were never taught to answer. The conversation isn't about theology — it's about identity.",
    mysteryStats: [
      { stat: "68%", label: "of young leaders leave over this one issue" },
      { stat: "4 in 5", label: "pastors have never addressed this topic" },
      { stat: "12 pages", label: "of Scripture most churches overlook" },
    ],
    teasers: [
      "The identity question young leaders are afraid to ask their pastor",
      "Why silence on this topic is more damaging than the wrong answer",
      "The biblical framework that transforms an awkward conversation into a leadership moment",
    ],
    icon: Lightbulb,
    badge: "📖 What Most Pastors Miss",
  },
  agency: {
    openLoop: "The agencies spending the most on ads are rarely the most profitable. There's a 4-step pre-launch audit that separates winning campaigns from expensive mistakes.",
    mysteryStats: [
      { stat: "$2,300", label: "wasted per month on unaudited campaigns" },
      { stat: "3 mins", label: "to catch the mistake most marketers miss" },
      { stat: "41%", label: "higher ROAS with this pre-launch system" },
    ],
    teasers: [
      "The targeting mistake that burns 60% of most ad budgets",
      "Why your 'winning' campaign might be hiding a scaling trap",
      "The compliance check that prevents ad account shutdowns",
    ],
    icon: TrendingDown,
    badge: "📊 Campaign Intelligence Brief",
  },
  business: {
    openLoop: "Most businesses treat operational inefficiency like a minor leak. In reality, it compounds — and by the time you notice, you've lost more than you think.",
    mysteryStats: [
      { stat: "23%", label: "of revenue lost to invisible inefficiency" },
      { stat: "6 weeks", label: "to see measurable operational gains" },
      { stat: "$0", label: "additional staff needed with this framework" },
    ],
    teasers: [
      "The process bottleneck hiding in your most 'efficient' workflow",
      "Why hiring more people actually makes this problem worse",
      "The Six Sigma shortcut designed specifically for small businesses",
    ],
    icon: Flame,
    badge: "🔥 Operational Blind Spot",
  },
  finance: {
    openLoop: "You're making money — but you don't have a clear picture of where it's going. And the longer you wait, the more you lose to invisible waste.",
    mysteryStats: [
      { stat: "$1,200+", label: "average hidden waste found per user" },
      { stat: "10 min", label: "to see your full financial picture" },
      { stat: "87%", label: "of users cut unnecessary expenses in Week 1" },
    ],
    teasers: [
      "The subscription trap costing you hundreds per year — and you don't even know it",
      "Why checking your bank balance gives you a false sense of control",
      "The one number that tells you exactly what you can safely spend today",
    ],
    icon: TrendingDown,
    badge: "💰 Financial Blind Spot",
  },
};

const FunnelCuriosityHook = ({ pillar, productName }: CuriosityHookProps) => {
  const normalizedPillar = pillar?.toLowerCase() === "sacred greeks" ? "faith" : (pillar?.toLowerCase() ?? "coaching");
  const hook = PILLAR_HOOKS[normalizedPillar] || PILLAR_HOOKS.coaching;
  const Icon = hook.icon;

  return (
    <section className="py-16 px-4 border-y border-accent/10 bg-gradient-to-b from-background to-muted/30">
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="container mx-auto max-w-4xl"
      >
        {/* Open Loop */}
        <motion.div variants={fadeUp} className="text-center mb-12">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent bg-accent/10 border border-accent/20 px-4 py-1.5 rounded-full mb-6">
            <Lock className="w-3.5 h-3.5" />
            {hook.badge}
          </span>
          <p className="font-heading text-2xl md:text-3xl font-bold leading-snug max-w-2xl mx-auto">
            {hook.openLoop}
          </p>
        </motion.div>

        {/* Mystery Stats */}
        <motion.div variants={fadeUp} className="grid grid-cols-3 gap-4 md:gap-8 mb-12">
          {hook.mysteryStats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="font-heading text-3xl md:text-4xl font-black text-accent">{s.stat}</p>
              <p className="text-xs md:text-sm text-muted-foreground font-body mt-1">{s.label}</p>
            </div>
          ))}
        </motion.div>

        {/* Teaser List — What's Inside */}
        <motion.div variants={fadeUp} className="bg-card border border-border rounded-xl p-6 md:p-8">
          <div className="flex items-center gap-2 mb-4">
            <Icon className="w-5 h-5 text-accent" />
            <h3 className="font-heading text-lg font-bold">Here's a glimpse of what you'll discover…</h3>
          </div>
          <ul className="space-y-3">
            {hook.teasers.map((t, i) => (
              <li key={i} className="flex items-start gap-3 text-sm font-body">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-accent/10 text-accent font-bold text-xs flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                <span className="text-foreground/90">{t}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground font-body mt-4 italic">
            …and that's just the first section. The full system goes much deeper. ↓
          </p>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default FunnelCuriosityHook;
