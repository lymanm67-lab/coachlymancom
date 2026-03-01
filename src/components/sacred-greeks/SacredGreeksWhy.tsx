import { Flame, BookOpen, Users, Star } from "lucide-react";
import { motion } from "framer-motion";

const whySacredGreeks = [
  { icon: Flame, title: "Purpose-Built for Greek Life", description: "Not a generic devotional app. Every feature addresses real situations you face — from ritual concerns to renouncement pressure." },
  { icon: BookOpen, title: "P.R.O.O.F. Framework", description: "A unique theological framework to help you evaluate practices biblically and stand firm in your convictions." },
  { icon: Users, title: "Community Understanding", description: "Created by Dr. Lyman Montgomery, a Greek himself. We understand BGLO, Divine Nine, NPHC, and all Greek traditions." },
  { icon: Star, title: "Complete Ecosystem", description: "Beyond typical campus ministry apps — we offer book, podcast, coaching, and community all in one journey." },
];

const SacredGreeksWhy = () => (
  <section className="py-28 bg-dark-section relative overflow-hidden">
    <div className="absolute top-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-6xl mx-auto">
        <div className="mb-16">
          <div className="w-12 h-1 bg-accent mb-6 rounded-full" />
          <h2 className="font-heading text-4xl md:text-5xl font-bold text-dark-section-foreground mb-4">
            Why Sacred Greeks?
          </h2>
          <p className="text-lg text-dark-section-foreground/60 font-body max-w-2xl">
            Unlike generic faith apps, we're built specifically for the unique challenges of Greek life.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-x-12 gap-y-10">
          {whySacredGreeks.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="group flex gap-5"
              >
                <div className="w-14 h-14 rounded-xl bg-card/5 border border-dark-section-foreground/10 flex items-center justify-center flex-shrink-0 group-hover:border-accent/30 transition-colors">
                  <Icon className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h3 className="font-heading text-lg font-bold text-dark-section-foreground mb-2">{item.title}</h3>
                  <p className="text-dark-section-foreground/60 font-body leading-relaxed">{item.description}</p>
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
