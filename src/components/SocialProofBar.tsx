import { motion } from "framer-motion";

const stats = [
  { value: "50,000+", label: "Leaders Coached" },
  { value: "7", label: "Bestselling Books" },
  { value: "30+", label: "Organizations Transformed" },
  { value: "30+", label: "Years of Impact" },
];

const SocialProofBar = () => (
  <section className="relative bg-gradient-to-r from-accent via-primary-glow to-secondary overflow-hidden" aria-label="Social proof statistics">
    {/* Subtle pattern overlay */}
    <div className="absolute inset-0 opacity-10" style={{
      backgroundImage: `repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(255,255,255,0.1) 40px, rgba(255,255,255,0.1) 41px)`,
    }} />
    <div className="container mx-auto px-4 relative z-10">
      <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-0 py-6 sm:py-5">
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
              <span className="font-heading text-xl sm:text-2xl font-bold text-white drop-shadow-md">
                {stat.value}
              </span>
              <span className="text-white/80 text-sm font-body font-medium">
                {stat.label}
              </span>
            </div>
            {i < stats.length - 1 && (
              <span className="hidden sm:block text-white/30 text-lg font-light select-none">
                |
              </span>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default SocialProofBar;
