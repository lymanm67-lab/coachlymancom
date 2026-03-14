import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { Check, Gift } from "lucide-react";
import { formatCents } from "@/lib/funnelConfig";
import type { Funnel } from "@/hooks/useFunnel";

interface Props {
  funnel: Funnel;
}

const defaultBonuses = [
  { name: "Proven frameworks for immediate transformation", value: 29700 },
  { name: "Step-by-step implementation guides", value: 19700 },
  { name: "Exclusive bonus resources & templates", value: 14700 },
  { name: "Access to private community", value: 9700 },
  { name: "Expert insights from Dr. Montgomery", value: 49700 },
];

const FunnelValueStack = ({ funnel }: Props) => {
  const totalValue = defaultBonuses.reduce((sum, b) => sum + b.value, 0);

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
          </motion.div>

          <motion.div variants={fadeUp} className="space-y-3 mb-8">
            {defaultBonuses.map((bonus, i) => (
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
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default FunnelValueStack;
