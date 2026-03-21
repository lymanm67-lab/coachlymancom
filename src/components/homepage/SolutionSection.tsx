import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";
import { Lightbulb, ShieldCheck, Heart, CheckCircle } from "lucide-react";

const pillars = [
  { icon: Lightbulb, title: "Clarity", desc: "So you know what matters and what to do next" },
  { icon: ShieldCheck, title: "Compliance", desc: "So your business is protected and structured" },
  { icon: Heart, title: "Calling", desc: "So your leadership stays aligned with your purpose" },
];

const outcomes = [
  "You stop guessing",
  "You start leading with confidence",
  "You build something that lasts",
];

const SolutionSection = () => (
  <section className="py-16 md:py-24 bg-background" aria-label="The solution">
    <div className="container mx-auto px-4">
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="max-w-4xl mx-auto text-center space-y-8"
      >
        <motion.p variants={fadeUp} className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body">
          A Better Way
        </motion.p>
        <motion.h2 variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-foreground leading-tight">
          A Better Way to Build and Lead
        </motion.h2>
        <motion.p variants={fadeUp} className="font-body text-muted-foreground text-base md:text-lg max-w-2xl mx-auto">
          We bring together three essential elements that most people treat separately.
        </motion.p>

        <motion.div variants={fadeUp} className="grid md:grid-cols-3 gap-6 pt-4">
          {pillars.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="p-6 rounded-2xl bg-muted/30 border border-border/50 text-center space-y-3 hover:border-accent/30 transition-colors"
            >
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
                <Icon className="w-6 h-6 text-accent" />
              </div>
              <h3 className="font-heading text-xl font-bold text-foreground">{title}</h3>
              <p className="font-body text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </motion.div>

        <motion.p variants={fadeUp} className="font-body text-foreground font-semibold text-base">
          When these three work together, everything changes.
        </motion.p>

        <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          {outcomes.map((outcome) => (
            <div key={outcome} className="flex items-center gap-2 text-sm font-body text-foreground/80">
              <CheckCircle className="w-4 h-4 text-accent shrink-0" />
              {outcome}
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  </section>
);

export default SolutionSection;
