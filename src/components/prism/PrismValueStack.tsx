import { motion } from "framer-motion";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const items = [
  { label: "Financial Dashboard", value: "$299" },
  { label: "Subscription Audit + Cancellation Tools", value: "$149" },
  { label: "Safe-to-Spend System", value: "$99" },
  { label: "Cash Flow + Tax Organization", value: "$199" },
  { label: "Community Access", value: "$141" },
];

const PrismValueStack = () => {
  const totalValue = 887;

  return (
    <section className="py-16 md:py-24 bg-[hsl(220_25%_8%)] text-white">
      <div className="container mx-auto px-4">
        <motion.div
          className="max-w-2xl mx-auto"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="font-heading text-display-sm md:text-display text-center mb-8">
            Here's What You're Getting
          </h2>

          <div className="space-y-3 mb-8">
            {items.map(({ label, value }, i) => (
              <motion.div
                key={label}
                className="flex items-center justify-between p-3.5 rounded-xl bg-[hsl(220_25%_12%)] border border-[hsl(220_20%_20%)]"
                initial={{ opacity: 0, x: -15 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="flex items-center gap-3">
                  <Check className="w-4 h-4 text-[hsl(170_50%_50%)] flex-shrink-0" />
                  <span className="text-sm font-medium">{label}</span>
                </div>
                <span className="text-sm text-[hsl(220_15%_55%)] line-through">{value}</span>
              </motion.div>
            ))}
          </div>

          <motion.div
            className="text-center p-6 rounded-2xl bg-gradient-to-b from-[hsl(170_50%_45%/0.1)] to-[hsl(220_25%_12%)] border border-[hsl(170_50%_45%/0.2)]"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <p className="text-sm text-[hsl(220_15%_60%)] mb-1">
              Total value: <span className="line-through">${totalValue}</span>
            </p>
            <p className="text-3xl font-bold mb-1">
              Today: <span className="text-[hsl(170_50%_55%)]">$12.99/mo</span>
            </p>
            <p className="text-xs text-[hsl(140_50%_55%)] font-medium mb-1">
              Save even more with annual billing
            </p>
            <p className="text-[11px] text-[hsl(220_15%_50%)] mb-4">
              That's less than one missed subscription.
            </p>
            <a href="#prism-pricing">
              <Button className="bg-[hsl(170_50%_45%)] hover:bg-[hsl(170_50%_40%)] text-white font-semibold px-8 h-12 gap-2 shadow-lg shadow-[hsl(170_50%_45%/0.25)]">
                Start My Financial Control System
                <ArrowRight className="w-4 h-4" />
              </Button>
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default PrismValueStack;
