import { motion } from "framer-motion";
import { Check } from "lucide-react";

const bullets = [
  "Complete visibility into every dollar",
  "One system for personal and business finances",
  "Eliminate hidden subscriptions and waste",
  "Make confident spending decisions daily",
  "Be prepared for taxes year-round",
  "Replace financial stress with clarity",
];

const PrismWhyUpgrade = () => {
  return (
    <section className="py-20 md:py-28 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          <motion.h2
            className="font-heading text-display-sm md:text-display text-foreground mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Why entrepreneurs choose Prism
          </motion.h2>
          <motion.p
            className="text-muted-foreground text-lg mb-10 leading-relaxed"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Prism is not another budgeting app. It is a financial control system that gives you the visibility and confidence to grow your business and protect your money.
          </motion.p>

          <motion.div
            className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            {bullets.map((b) => (
              <div key={b} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-card border border-border text-left">
                <Check className="w-4 h-4 text-[hsl(170_50%_45%)] flex-shrink-0" />
                <span className="text-sm font-medium text-foreground">{b}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default PrismWhyUpgrade;
