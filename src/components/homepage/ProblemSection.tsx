import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";
import { AlertTriangle } from "lucide-react";

const painPoints = [
  "Worried about audits or compliance gaps",
  "Unsure if your systems will hold as you grow",
  "Constantly reacting instead of leading",
  "Feeling successful on the outside but stretched on the inside",
];

const ProblemSection = () => (
  <section className="py-16 md:py-24 bg-muted/30" aria-label="The challenge">
    <div className="container mx-auto px-4">
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="max-w-3xl mx-auto text-center space-y-6"
      >
        <motion.p variants={fadeUp} className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body">
          The Challenge
        </motion.p>
        <motion.h2
          variants={fadeUp}
          className="font-heading text-3xl md:text-4xl font-bold text-foreground leading-tight"
        >
          You Are Trying to Grow, But Everything Feels Heavy
        </motion.h2>
        <motion.p variants={fadeUp} className="font-body text-muted-foreground text-base md:text-lg leading-relaxed max-w-2xl mx-auto">
          Many agency owners and professionals are doing their best to lead, serve, and grow, but they are buried in paperwork, unclear expectations, and constant pressure to get it right.
        </motion.p>

        <motion.div variants={fadeUp} className="grid sm:grid-cols-2 gap-4 pt-4 text-left max-w-2xl mx-auto">
          {painPoints.map((point) => (
            <div
              key={point}
              className="flex items-start gap-3 p-4 rounded-xl bg-background border border-border/50"
            >
              <AlertTriangle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
              <p className="font-body text-sm text-foreground/80">{point}</p>
            </div>
          ))}
        </motion.div>

        <motion.p variants={fadeUp} className="font-body text-foreground font-semibold text-base pt-2">
          This is not just a compliance issue. It is a clarity and leadership issue.
        </motion.p>
      </motion.div>
    </div>
  </section>
);

export default ProblemSection;
