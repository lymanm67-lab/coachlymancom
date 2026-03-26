import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";

const mediaLogos = [
  { name: "Amazon", icon: "📦" },
  { name: "Medium", icon: "✍️" },
  { name: "IMDB", icon: "🎬" },
  { name: "TrainHR", icon: "🎓" },
  { name: "BBB", icon: "🏛️" },
  { name: "Resolute Magazine", icon: "📰" },
  { name: "Greek University", icon: "🏛️" },
  { name: "Pipelineology", icon: "🔗" },
];

const AsSeenInBar = () => (
  <section className="py-8 md:py-10 bg-muted/30 border-y border-border/20" aria-label="As seen in">
    <div className="container mx-auto px-4">
      <motion.p
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="text-center text-[10px] md:text-xs uppercase tracking-[0.25em] text-muted-foreground font-body font-bold mb-6"
      >
        As Seen In & Featured By
      </motion.p>
      <div className="flex flex-wrap items-center justify-center gap-x-6 md:gap-x-10 gap-y-4 max-w-4xl mx-auto">
        {mediaLogos.map((logo, i) => (
          <motion.div
            key={logo.name}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06, duration: 0.4 }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-card/50 border border-border/30 hover:border-accent/30 transition-colors"
          >
            <span className="text-lg">{logo.icon}</span>
            <span className="text-xs md:text-sm font-heading font-bold text-foreground/70">{logo.name}</span>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default AsSeenInBar;
