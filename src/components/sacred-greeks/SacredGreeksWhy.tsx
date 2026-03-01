import { Flame, BookOpen, Users, Star } from "lucide-react";
import { motion } from "framer-motion";

const whySacredGreeks = [
  { icon: Flame, title: "Purpose-Built for Greek Life", description: "Not a generic devotional app. Every feature addresses real situations you face — from ritual concerns to renouncement pressure." },
  { icon: BookOpen, title: "P.R.O.O.F. Framework", description: "A unique theological framework to help you evaluate practices biblically and stand firm in your convictions." },
  { icon: Users, title: "Community Understanding", description: "Created by Dr. Lyman Montgomery, a Greek himself. We understand BGLO, Divine Nine, NPHC, and all Greek traditions." },
  { icon: Star, title: "Complete Ecosystem", description: "Beyond typical campus ministry apps — we offer book, podcast, coaching, and community all in one journey." },
];

const SacredGreeksWhy = () => (
  <section className="py-24 relative overflow-hidden">
    {/* Diagonal accent bg */}
    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-energy/5" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-energy mb-4">
            What Sets Us Apart
          </span>
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Why Sacred Greeks?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Unlike generic faith apps, we're built specifically for the unique challenges of Greek life.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {whySacredGreeks.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={index}
                className="flex gap-5 p-6 rounded-2xl border border-border bg-card hover:border-primary/30 transition-all duration-300 hover:shadow-[var(--shadow-elegant)]"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ x: 4 }}
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0 shadow-lg">
                  <Icon className="w-7 h-7 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksWhy;
