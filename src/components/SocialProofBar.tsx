import { motion } from "framer-motion";

const stats = [
  { value: "50,000+", label: "Leaders Coached" },
  { value: "7", label: "Bestselling Books" },
  { value: "30+", label: "Organizations Transformed" },
  { value: "30+", label: "Years of Impact" },
];

const SocialProofBar = () => (
  <section className="bg-dark-section border-y border-accent/10" aria-label="Social proof statistics">
    <div className="container mx-auto px-4">
      <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-0 py-5 sm:py-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.4 }}
            className="flex items-center gap-2 sm:gap-0"
          >
            <div className="flex items-baseline gap-1.5 sm:px-6">
              <span className="font-heading text-lg sm:text-xl font-bold text-accent">
                {stat.value}
              </span>
              <span className="text-dark-section-foreground/70 text-sm font-body">
                {stat.label}
              </span>
            </div>
            {i < stats.length - 1 && (
              <span className="hidden sm:block text-dark-section-foreground/20 text-lg font-light select-none">
                •
              </span>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default SocialProofBar;
