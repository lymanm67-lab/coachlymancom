import { BookOpen, Shield, MessageCircle, Search, BookMarked } from "lucide-react";
import { motion } from "framer-motion";

const features = [
  { icon: BookOpen, title: "Daily Devotionals", description: "Scripture tailored to Greek life challenges — start each day grounded in the Word." },
  { icon: Shield, title: "P.R.O.O.F. Framework", description: "Evaluate practices biblically — Pledge, Ritual, Oaths, Obscurity, Founders." },
  { icon: MessageCircle, title: "Prayer Journal", description: "A personal space to document prayers, reflections, and answered requests." },
  { icon: Search, title: "MythBusters", description: "50+ myths debunked with biblical answers about Greek life and faith compatibility." },
  { icon: BookMarked, title: "Symbols & Rituals Guide", description: "Understand the biblical and historical context behind Greek traditions." },
  { icon: Shield, title: "Anti-Hazing Resources", description: "Prevention tools, success stories, and memorial resources to keep chapters safe." },
];

const SacredGreeksFeatures = () => (
  <section className="py-24 bg-dark-section relative overflow-hidden noise-overlay">
    {/* Decorative glow */}
    <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
    <div className="absolute bottom-0 left-0 w-64 h-64 bg-energy/10 rounded-full blur-3xl" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <motion.span
            className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-energy mb-4"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Everything You Need
          </motion.span>
          <motion.h2
            className="text-3xl md:text-5xl font-bold mb-4 text-dark-section-foreground"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            Built to Help You <span className="text-gradient">Thrive</span>
          </motion.h2>
          <p className="text-lg text-dark-section-foreground/60 max-w-2xl mx-auto">
            Powerful resources built by Greeks, for Greeks — grounded in faith and designed for your journey.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                className="group relative bg-dark-section-foreground/5 border border-dark-section-foreground/10 rounded-2xl p-6 hover:border-primary/40 transition-all duration-300"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                whileHover={{ y: -4, boxShadow: "0 20px 60px -15px hsl(28 75% 45% / 0.2)" }}
              >
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/15 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-lg font-bold mb-2 text-dark-section-foreground">{feature.title}</h3>
                <p className="text-dark-section-foreground/50 text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksFeatures;
