import { motion } from "framer-motion";
import { AlertCircle, BarChart3, Brain, DollarSign } from "lucide-react";

const painPoints = [
  {
    icon: BarChart3,
    text: "You're bringing in income, but your accounts don't tell a clear story.",
  },
  {
    icon: AlertCircle,
    text: "Your business is growing, but your finances feel scattered and out of control.",
  },
  {
    icon: Brain,
    text: "You're making decisions without full visibility — and that creates stress you can't ignore.",
  },
];

const PrismProblemReinforcement = () => {
  return (
    <section className="py-16 md:py-22 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[hsl(0_70%_55%/0.08)] border border-[hsl(0_70%_55%/0.15)] text-[hsl(0_60%_50%)] text-xs font-semibold mb-6"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <DollarSign className="w-3.5 h-3.5" />
            The average entrepreneur loses $1,200+/year to hidden financial waste
          </motion.div>

          <motion.h2
            className="font-heading text-display-sm md:text-display text-foreground mb-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Your Financial{" "}
            <span className="text-[hsl(0_60%_50%)]">Blind Spots</span>
          </motion.h2>

          <div className="space-y-4 mb-8">
            {painPoints.map(({ icon: Icon, text }, i) => (
              <motion.div
                key={i}
                className="flex items-start gap-4 text-left p-4 rounded-xl bg-[hsl(0_70%_55%/0.04)] border border-[hsl(0_70%_55%/0.1)]"
                initial={{ opacity: 0, x: -15 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <div className="w-10 h-10 rounded-lg bg-[hsl(0_70%_55%/0.1)] flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Icon className="w-5 h-5 text-[hsl(0_60%_50%)]" />
                </div>
                <p className="text-foreground text-base leading-relaxed">{text}</p>
              </motion.div>
            ))}
          </div>

          <motion.p
            className="text-lg text-[hsl(170_50%_45%)] font-medium"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.25 }}
          >
            Prism gives you one place to see, understand, and control everything — in 10 minutes.
          </motion.p>
        </div>
      </div>
    </section>
  );
};

export default PrismProblemReinforcement;
