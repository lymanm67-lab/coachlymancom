import { Heart, Target, Shield } from "lucide-react";
import { motion } from "framer-motion";

const pillars = [
  {
    icon: Heart,
    title: "Sacred Greeks",
    label: "Identity & Faith",
    description:
      "Helping Greek Life members and faith-driven leaders reconcile calling, culture, and conviction.",
    accent: "from-secondary to-secondary/70",
    iconBg: "bg-secondary/10",
    iconColor: "text-secondary",
    number: "01",
  },
  {
    icon: Target,
    title: "Focused Driven Coaching",
    label: "Clarity & Alignment",
    description:
      "Coaching frameworks that help high-capacity leaders gain mental clarity, discipline, and direction.",
    accent: "from-accent to-accent/70",
    iconBg: "bg-accent/10",
    iconColor: "text-accent",
    number: "02",
  },
  {
    icon: Shield,
    title: "FocusOS & Compliance",
    label: "Systems & Scale",
    description:
      "Tools and consulting that help DODD and HCBS providers stay audit-ready, scale operations, and build stability.",
    accent: "from-primary to-primary-glow",
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
    number: "03",
  },
];

const Ecosystem = () => {
  return (
    <section className="py-28 bg-background relative overflow-hidden">
      {/* Radial glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-radial-glow opacity-50 pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center mb-20">
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-sm uppercase tracking-[0.2em] text-accent font-semibold mb-4"
          >
            One Ecosystem. Three Pillars.
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="mb-6"
          >
            The Focused Driven{" "}
            <span className="text-gradient">Leadership Ecosystem</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-lg text-muted-foreground max-w-2xl mx-auto"
          >
            Three interconnected pillars for leaders who refuse to separate who they are from how they operate.
          </motion.p>
        </div>

        {/* Editorial stacked layout */}
        <div className="max-w-5xl mx-auto space-y-6">
          {pillars.map((pillar, index) => {
            const Icon = pillar.icon;
            const isEven = index % 2 === 1;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: isEven ? 30 : -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, type: "spring", stiffness: 100 }}
                className={`group relative flex flex-col md:flex-row items-center gap-8 p-8 md:p-10 rounded-2xl border border-border bg-card card-elevated ${isEven ? "md:flex-row-reverse" : ""}`}
              >
                {/* Number & Icon */}
                <div className="flex-shrink-0 relative">
                  <span className="absolute -top-3 -left-3 text-6xl font-heading text-muted/80 select-none">
                    {pillar.number}
                  </span>
                  <div className={`w-20 h-20 rounded-2xl ${pillar.iconBg} flex items-center justify-center relative z-10 group-hover:scale-110 transition-transform`}>
                    <Icon className={`w-9 h-9 ${pillar.iconColor}`} />
                  </div>
                </div>

                {/* Content */}
                <div className={`flex-1 ${isEven ? "md:text-right" : ""}`}>
                  <p className={`text-xs uppercase tracking-[0.15em] font-semibold ${pillar.iconColor} mb-2`}>
                    {pillar.label}
                  </p>
                  <h3 className="text-2xl md:text-heading-lg mb-3">{pillar.title}</h3>
                  <p className="text-muted-foreground leading-relaxed max-w-lg">
                    {pillar.description}
                  </p>
                </div>

                {/* Accent bar */}
                <div className={`absolute ${isEven ? "right-0 top-0 bottom-0 w-1 rounded-r-2xl" : "left-0 top-0 bottom-0 w-1 rounded-l-2xl"} bg-gradient-to-b ${pillar.accent} opacity-0 group-hover:opacity-100 transition-opacity`} />
              </motion.div>
            );
          })}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="text-center text-lg italic text-muted-foreground mt-16 max-w-2xl mx-auto"
        >
          "One leader. One philosophy. Multiple solutions for clarity, compliance, and sustainable impact."
        </motion.p>
      </div>
    </section>
  );
};

export default Ecosystem;
