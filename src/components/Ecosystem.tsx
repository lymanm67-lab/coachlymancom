import { Heart, Target, Shield, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const pillars = [
  {
    icon: Heart,
    number: "01",
    title: "Sacred Greeks",
    label: "Identity & Faith",
    description:
      "Helping Greek Life members and faith-driven leaders reconcile calling, culture, and conviction.",
    link: "/sacred-greeks",
    accentClass: "from-secondary to-primary",
    iconBg: "bg-secondary/15",
    iconColor: "text-secondary",
  },
  {
    icon: Target,
    number: "02",
    title: "Focused Driven Coaching",
    label: "Clarity & Alignment",
    description:
      "Coaching frameworks that help high-capacity leaders gain mental clarity, discipline, and direction.",
    link: "/focused-driven-coaching",
    accentClass: "from-primary to-secondary",
    iconBg: "bg-primary/15",
    iconColor: "text-primary",
  },
  {
    icon: Shield,
    number: "03",
    title: "FocusOS & Compliance",
    label: "Systems & Scale",
    description:
      "Tools and consulting for DODD/HCBS providers to stay audit-ready, scale operations, and build long-term stability.",
    link: "/focused-driven-compliance",
    accentClass: "from-primary to-secondary",
    iconBg: "bg-primary/15",
    iconColor: "text-primary",
  },
];

const Ecosystem = () => {
  return (
    <section className="py-28 bg-background relative overflow-hidden">
      {/* Subtle background accent */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-4xl mx-auto mb-20"
        >
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary mb-4 font-body">Three Pillars. One Mission.</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-6">
            The Focused Driven
            <span className="block text-gradient">Leadership Ecosystem</span>
          </h2>
          <p className="text-xl text-muted-foreground font-body leading-relaxed max-w-2xl mx-auto">
            For leaders who refuse to separate who they are from how they operate.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
          {pillars.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
              >
                <Link to={pillar.link} className="block h-full">
                  <div className="group relative h-full rounded-2xl border-2 border-border bg-card p-8 transition-all duration-500 hover:border-primary/40 hover:shadow-[var(--shadow-dramatic)] hover:-translate-y-2 cursor-pointer overflow-hidden">
                    {/* Top accent bar */}
                    <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${pillar.accentClass} transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500`} />

                    {/* Number */}
                    <span className="text-7xl font-black text-muted/60 absolute top-4 right-6 font-body select-none group-hover:text-primary/15 transition-colors duration-300">{pillar.number}</span>

                    <div className={`w-14 h-14 rounded-xl ${pillar.iconBg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className={`w-7 h-7 ${pillar.iconColor}`} />
                    </div>

                    <p className="text-xs font-bold uppercase tracking-[0.15em] text-primary mb-2 font-body">
                      {pillar.label}
                    </p>
                    <h3 className="font-heading text-xl font-bold mb-3">{pillar.title}</h3>
                    <p className="text-muted-foreground font-body leading-relaxed mb-6">
                      {pillar.description}
                    </p>

                    <div className="flex items-center gap-2 text-primary font-semibold text-sm font-body group-hover:gap-3 transition-all duration-300">
                      Learn more <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Ecosystem;
