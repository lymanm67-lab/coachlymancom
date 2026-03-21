import { motion } from "framer-motion";
import { AlertCircle, BarChart3, Brain } from "lucide-react";

const painPoints = [
  {
    icon: BarChart3,
    text: "You're bringing in income, but your accounts don't tell a clear story.",
  },
  {
    icon: AlertCircle,
    text: "Your business is growing, but your finances feel scattered.",
  },
  {
    icon: Brain,
    text: "You're making decisions without full visibility, and that creates stress you can't ignore.",
  },
];

const PrismProblemReinforcement = () => {
  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          <motion.h2
            className="font-heading text-display-sm md:text-display text-foreground mb-10"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Where Your Money Feels{" "}
            <span className="text-primary">Out of Control</span>
          </motion.h2>

          <div className="space-y-5 mb-10">
            {painPoints.map(({ icon: Icon, text }, i) => (
              <motion.div
                key={i}
                className="flex items-start gap-4 text-left p-5 rounded-xl bg-[hsl(0_70%_55%/0.04)] border border-[hsl(0_70%_55%/0.1)]"
                initial={{ opacity: 0, x: -15 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <div className="w-10 h-10 rounded-lg bg-[hsl(0_70%_55%/0.1)] flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Icon className="w-5 h-5 text-[hsl(0_60%_50%)]" />
                </div>
                <p className="text-foreground text-base leading-relaxed">{text}</p>
              </motion.div>
            ))}
          </div>

          <motion.p
            className="text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            Prism changes that by giving you one place to see, understand, and control everything.
          </motion.p>
        </div>
      </div>
    </section>
  );
};

export default PrismProblemReinforcement;
