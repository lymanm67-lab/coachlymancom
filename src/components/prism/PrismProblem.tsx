import { motion } from "framer-motion";
import { Eye, Layers, TrendingUp, DollarSign, FileText } from "lucide-react";
import prismOverview from "@/assets/prism/prism-screenshots-overview.png";

const outcomes = [
  {
    icon: Layers,
    title: "See Everything in One Place",
    desc: "Unify your personal and business finances with real-time clarity.",
  },
  {
    icon: Eye,
    title: "Stop Hidden Money Leaks",
    desc: "Identify subscriptions, see costs, and cancel instantly.",
  },
  {
    icon: DollarSign,
    title: "Know What You Can Safely Spend",
    desc: "A dynamic number that removes guesswork from daily decisions.",
  },
  {
    icon: TrendingUp,
    title: "Plan Ahead With Confidence",
    desc: "Forecast cash flow and avoid financial surprises.",
  },
  {
    icon: FileText,
    title: "Stay Organized for Taxes",
    desc: "Always prepared for reporting and business decisions.",
  },
];

const PrismProblem = () => {
  return (
    <section className="py-16 md:py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center mb-10">
          <motion.h2
            className="font-heading text-display-sm md:text-display text-foreground mb-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            What Prism Gives You
          </motion.h2>
          <motion.p
            className="text-muted-foreground text-base leading-relaxed"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Five clear outcomes that turn financial chaos into confident control.
          </motion.p>
        </div>

        <motion.div
          className="max-w-4xl mx-auto mb-10 rounded-2xl overflow-hidden shadow-xl"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15 }}
        >
          <img
            src={prismOverview}
            alt="Prism Financial Control System showing unified personal and business finance dashboard"
            className="w-full h-auto"
          />
        </motion.div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {outcomes.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              className="group p-5 rounded-2xl bg-card border border-border hover:border-[hsl(170_50%_45%/0.3)] transition-all duration-300"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
            >
              <div className="w-10 h-10 rounded-xl bg-[hsl(170_50%_45%/0.1)] flex items-center justify-center mb-3 group-hover:bg-[hsl(170_50%_45%/0.15)] transition-colors">
                <Icon className="w-5 h-5 text-[hsl(170_50%_45%)]" />
              </div>
              <h3 className="font-semibold text-foreground text-base mb-1.5">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PrismProblem;
