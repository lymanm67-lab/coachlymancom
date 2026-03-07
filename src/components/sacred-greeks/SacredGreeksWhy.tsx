import { Flame, BookOpen, Users, Star } from "lucide-react";
import { motion } from "framer-motion";

const whySacredGreeks = [
  { icon: Flame, title: "Built for Ministry Leaders", description: "Not a generic faith resource. Every tool addresses the real questions pastors, youth leaders, and chaplains hear from Greek members." },
  { icon: BookOpen, title: "P.R.O.O.F. Framework", description: "A unique theological framework your team can use to evaluate Greek practices biblically and counsel members with confidence." },
  { icon: Users, title: "Credibility That Connects", description: "Dr. Lyman Montgomery is a Greek himself (Phi Beta Sigma). He speaks from lived experience — not theory — which resonates with your audience." },
  { icon: Star, title: "Complete Ecosystem", description: "Book, podcast, web app, speaking, and curriculum — everything you need to run a campus or church series on faith and Greek life." },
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
