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
  <section className="py-28 bg-muted/30 relative overflow-hidden">
    <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-6xl mx-auto">
        {/* Editorial header */}
        <div className="mb-20">
          <div className="grid lg:grid-cols-2 gap-8 items-end">
            <div>
              <div className="w-12 h-1 bg-accent mb-6 rounded-full" />
              <h2 className="font-heading text-4xl md:text-5xl font-bold leading-tight">
                Everything You Need to Thrive
              </h2>
            </div>
            <p className="text-lg text-muted-foreground font-body leading-relaxed lg:pb-2">
              Powerful resources built by Greeks, for Greeks — grounded in faith and designed for your journey.
            </p>
          </div>
        </div>

        {/* Alternating feature rows */}
        <div className="space-y-0">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const isEven = index % 2 === 0;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className={`grid md:grid-cols-12 gap-6 items-center py-8 ${index !== features.length - 1 ? "border-b border-border/40" : ""}`}
              >
                <div className={`md:col-span-1 ${isEven ? "" : "md:order-last"}`}>
                  <span className="text-4xl font-heading font-bold text-foreground/[0.05]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className={`md:col-span-1 ${isEven ? "" : "md:order-3"}`}>
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                    <Icon className="w-6 h-6 text-accent" />
                  </div>
                </div>
                <div className={`md:col-span-10 ${isEven ? "" : "md:order-first md:text-right"}`}>
                  <h3 className="font-heading text-xl font-bold mb-1">{feature.title}</h3>
                  <p className="text-muted-foreground font-body">{feature.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksFeatures;
