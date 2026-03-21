import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { Check, Gift } from "lucide-react";
import { formatCents } from "@/lib/funnelConfig";
import type { Funnel } from "@/hooks/useFunnel";

interface Props {
  funnel: Funnel;
}

/* ── Pillar-specific value stacks ── */
const PILLAR_BONUSES: Record<string, { name: string; value: number }[]> = {
  finance: [
    { name: "Complete Personal & Business Financial Dashboard", value: 49700 },
    { name: "Subscription audit & cancellation letter generator", value: 29700 },
    { name: "Dynamic safe-to-spend calculator", value: 19700 },
    { name: "Cash flow forecasting & tax-ready reports", value: 14700 },
    { name: "Access to the Prism Financial Control Community", value: 9700 },
  ],
  compliance: [
    { name: "The Complete 5 Systems Compliance Framework", value: 49700 },
    { name: "Audit-ready documentation templates & checklists", value: 29700 },
    { name: "Staff training protocols that reduce turnover", value: 19700 },
    { name: "DODD provider policy & procedure toolkit", value: 14700 },
    { name: "Access to the Focused Driven Agency Community", value: 9700 },
  ],
  coaching: [
    { name: "Proven frameworks used by 600+ entrepreneurs", value: 49700 },
    { name: "Step-by-step implementation playbooks", value: 29700 },
    { name: "Revenue growth templates & action planners", value: 19700 },
    { name: "Exclusive bonus resources for founders", value: 14700 },
    { name: "Access to the Focused Driven Community", value: 9700 },
  ],
  faith: [
    { name: "Biblical framework for faith & Greek life integration", value: 49700 },
    { name: "Ministry conversation guides & discussion prompts", value: 29700 },
    { name: "Chapter advisor & youth leader toolkit", value: 19700 },
    { name: "Scripture-based leadership exercises", value: 14700 },
    { name: "Access to the Sacred Greeks Community", value: 9700 },
  ],
};

const DEFAULT_BONUSES = PILLAR_BONUSES.coaching;

const FunnelValueStack = ({ funnel }: Props) => {
  const isFinancial = funnel.slug?.includes("prism") || funnel.slug?.includes("budget") || funnel.slug?.includes("financial");
  const normalizedPillar = isFinancial ? "finance" : (funnel.pillar?.toLowerCase() === "sacred greeks" ? "faith" : (funnel.pillar?.toLowerCase() ?? "coaching"));
  const bonuses = PILLAR_BONUSES[normalizedPillar] || DEFAULT_BONUSES;
  const totalValue = bonuses.reduce((sum, b) => sum + b.value, 0);

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-2xl mx-auto"
        >
          <motion.div variants={fadeUp} className="text-center mb-10">
            <p className="text-accent font-semibold font-body text-sm uppercase tracking-wider mb-3">
              Everything Included
            </p>
            <h2 className="font-heading text-3xl font-bold mb-2">
              Here's What You're Getting Today
            </h2>
            <p className="text-sm text-muted-foreground font-body">
              {normalizedPillar === "finance"
                ? "Everything you need to see, control, and grow your personal and business finances."
                : normalizedPillar === "compliance"
                ? "Everything you need to pass audits, protect your license, and scale your DODD agency with confidence."
                : normalizedPillar === "faith"
                ? "Everything you need to lead the conversation at the intersection of faith and fraternity."
                : "Everything you need to build systems, grow revenue, and lead with clarity."}
            </p>
          </motion.div>

          <motion.div variants={fadeUp} className="space-y-3 mb-8">
            {bonuses.map((bonus, i) => (
              <div key={i} className="flex items-center justify-between p-4 rounded-lg border border-border bg-muted/20">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                    {i === 0 ? <Gift className="w-4 h-4 text-accent" /> : <Check className="w-4 h-4 text-accent" />}
                  </div>
                  <span className="font-body text-sm font-medium">{bonus.name}</span>
                </div>
                <span className="text-sm text-muted-foreground font-body line-through">
                  {formatCents(bonus.value)}
                </span>
              </div>
            ))}
          </motion.div>

          <motion.div variants={fadeUp} className="text-center p-6 rounded-xl border-2 border-accent/30 bg-accent/5">
            <p className="text-sm text-muted-foreground font-body mb-1">Total Value</p>
            <p className="text-2xl font-heading font-bold line-through text-muted-foreground mb-2">
              {formatCents(totalValue)}
            </p>
            <p className="text-sm text-muted-foreground font-body mb-1">Your Investment Today</p>
            <p className="text-4xl font-heading font-bold text-accent">
              {formatCents(funnel.main_price_cents)}
            </p>
            <p className="text-xs text-muted-foreground font-body mt-2">
              That's {Math.round(((totalValue - funnel.main_price_cents) / totalValue) * 100)}% off the total value
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default FunnelValueStack;
