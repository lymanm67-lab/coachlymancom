import { motion } from "framer-motion";
import ScrollReveal from "@/components/ScrollReveal";

const trustedOrgs = [
  "TrainHR",
  "Greek University",
  "Resolute Magazine",
  "IMDB",
  "Amazon",
  "Medium",
  "Pipelineology",
  "BBB",
  "Prism Budget",
];

const TrustedBy = () => {
  return (
    <section className="py-12 md:py-16 bg-muted/30 border-y border-border/30">
      <div className="container mx-auto px-4">
        <ScrollReveal>
          <p className="text-center text-sm uppercase tracking-[0.2em] text-muted-foreground font-body font-semibold mb-8">
            Featured & Trusted By
          </p>
        </ScrollReveal>

        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-6 max-w-4xl mx-auto">
          {trustedOrgs.map((org, i) => (
            <motion.span
              key={org}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              className="text-lg md:text-xl font-heading font-bold text-foreground/40 hover:text-accent transition-colors duration-300 cursor-default select-none"
            >
              {org}
            </motion.span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustedBy;
