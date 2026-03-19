import { motion } from "framer-motion";
import { Check } from "lucide-react";

const bullets = [
  "Fewer apps to manage",
  "Fewer money leaks",
  "More peace of mind",
  "Better business visibility",
  "Stronger financial planning",
  "Year-round organization, not last-minute panic",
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
            Why people choose Prism over cheaper apps
          </motion.h2>
          <motion.p
            className="text-muted-foreground text-lg mb-10 leading-relaxed"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Cheap apps usually do one thing. Prism helps you do what actually matters —
            organize your financial life, catch problems early, make better decisions,
            and plan ahead.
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
