import { motion } from "framer-motion";
import { AlertTriangle, Eye, CreditCard, Calculator, Shuffle, TrendingDown } from "lucide-react";
import prismOverview from "@/assets/prism/prism-screenshots-overview.png";

const painPoints = [
  { icon: Shuffle, text: "Too many apps for one financial life" },
  { icon: CreditCard, text: "Hidden subscriptions and recurring charges" },
  { icon: Eye, text: "Poor visibility into where money is going" },
  { icon: Calculator, text: "Stress around tax prep and bill planning" },
  { icon: AlertTriangle, text: "Confusion when personal and business money overlap" },
  { icon: TrendingDown, text: "No clear picture of cash flow or future expenses" },
];

const PrismProblem = () => {
  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center mb-14">
          <motion.h2
            className="font-heading text-display-sm md:text-display text-foreground mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Most money apps show numbers.{" "}
            <span className="text-primary">Prism helps you take action.</span>
          </motion.h2>
          <motion.p
            className="text-muted-foreground text-lg leading-relaxed"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            People are tired of bouncing between budgeting apps, subscription trackers,
            spreadsheets, business expense tools, and tax prep checklists. That scattered
            approach creates stress, confusion, and missed opportunities. Prism brings
            everything together into one financial control center so you can stop reacting
            and start making smarter decisions.
          </motion.p>
        </div>

        {/* App screenshots showcase */}
        <motion.div
          className="max-w-4xl mx-auto mb-14 rounded-2xl overflow-hidden shadow-xl"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15 }}
        >
          <img
            src={prismOverview}
            alt="Prism Budget App — Take control of your financial life, personal and business finances together, full picture visibility"
            className="w-full h-auto"
          />
        </motion.div>

        <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {painPoints.map(({ icon: Icon, text }, i) => (
            <motion.div
              key={text}
              className="flex items-start gap-3 p-5 rounded-xl bg-[hsl(0_70%_55%/0.04)] border border-[hsl(0_70%_55%/0.1)]"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="w-8 h-8 rounded-lg bg-[hsl(0_70%_55%/0.1)] flex items-center justify-center flex-shrink-0 mt-0.5">
                <Icon className="w-4 h-4 text-[hsl(0_60%_50%)]" />
              </div>
              <span className="text-sm font-medium text-foreground">{text}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PrismProblem;
