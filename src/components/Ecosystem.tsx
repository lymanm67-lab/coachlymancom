import { Heart, Target, Shield } from "lucide-react";
import { motion } from "framer-motion";

const pillars = [
  {
    icon: Heart,
    title: "Sacred Greeks",
    label: "Identity & Faith Integration",
    description:
      "Helping Greek Life members and faith driven leaders reconcile calling, culture, and conviction.",
    accent: "secondary",
  },
  {
    icon: Target,
    title: "Focused Driven Coaching",
    label: "Personal Clarity & Leadership Alignment",
    description:
      "Coaching frameworks that help high capacity leaders gain mental clarity, discipline, and direction.",
    accent: "accent",
  },
  {
    icon: Shield,
    title: "FocusOS & Compliance",
    label: "Structure, Compliance & Sustainable Wealth",
    description:
      "Tools and consulting that help DODD and HCBS providers stay audit ready, scale operations, and build long term financial stability.",
    accent: "primary",
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.15 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" as const } },
};

const Ecosystem = () => {
  return (
    <section className="py-28 bg-background relative overflow-hidden">
      {/* Decorative blurs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Editorial header — left-aligned with accent line */}
        <div className="max-w-6xl mx-auto mb-20">
          <div className="grid lg:grid-cols-2 gap-8 items-end">
            <div>
              <div className="w-12 h-1 bg-accent mb-6 rounded-full" />
              <h2 className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold leading-tight">
                The Focused Driven Leadership Ecosystem
              </h2>
            </div>
            <p className="text-lg md:text-xl text-muted-foreground font-body leading-relaxed lg:pb-2">
              Three interconnected pillars. One unified philosophy for leaders who refuse to separate who they are from how they operate.
            </p>
          </div>
        </div>

        {/* Offset staggered cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="max-w-6xl mx-auto grid md:grid-cols-3 gap-6 lg:gap-8"
        >
          {pillars.map((pillar, index) => {
            const Icon = pillar.icon;
            const isMiddle = index === 1;
            return (
              <motion.div
                key={index}
                variants={itemVariants}
                className={`group relative ${isMiddle ? "md:-mt-0 lg:mt-8" : index === 2 ? "md:mt-0 lg:mt-16" : ""}`}
              >
                {/* Large number watermark */}
                <span className="absolute -top-4 -left-2 text-[8rem] font-heading font-bold text-foreground/[0.03] leading-none select-none pointer-events-none">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="relative rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-8 lg:p-10 h-full transition-all duration-500 hover:border-accent/30 hover:shadow-[var(--shadow-elegant)] group-hover:-translate-y-2">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-accent/15 to-accent/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                    <Icon className="w-7 h-7 text-accent" />
                  </div>

                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent mb-3 font-body">
                    {pillar.label}
                  </p>
                  <h3 className="font-heading text-2xl font-bold mb-4">{pillar.title}</h3>
                  <p className="text-muted-foreground font-body leading-relaxed">
                    {pillar.description}
                  </p>

                  {/* Bottom accent line */}
                  <div className="mt-8 w-0 group-hover:w-full h-0.5 bg-gradient-to-r from-accent to-transparent transition-all duration-500" />
                </div>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Bottom quote */}
        <div className="max-w-3xl mx-auto mt-20 text-center">
          <div className="w-8 h-0.5 bg-accent mx-auto mb-6" />
          <p className="text-lg md:text-xl font-heading italic text-foreground/70">
            One leader. One philosophy. Multiple solutions for clarity, compliance, and sustainable impact.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Ecosystem;
