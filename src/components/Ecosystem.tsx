import { Heart, Target, Shield } from "lucide-react";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, lineGrow, textReveal } from "@/lib/motion";
import { useMagneticHover } from "@/hooks/useMagneticHover";

const pillars = [
  {
    icon: Heart,
    title: "Sacred Greeks",
    label: "Identity & Faith Integration",
    description:
      "Helping Greek Life members and faith driven leaders reconcile calling, culture, and conviction.",
  },
  {
    icon: Target,
    title: "Focused Driven Coaching",
    label: "Personal Clarity & Leadership Alignment",
    description:
      "Coaching frameworks that help high capacity leaders gain mental clarity, discipline, and direction.",
  },
  {
    icon: Shield,
    title: "FocusOS & Compliance",
    label: "Structure, Compliance & Sustainable Wealth",
    description:
      "Tools and consulting that help DODD and HCBS providers stay audit ready, scale operations, and build long term financial stability.",
  },
];

const PillarCard = ({ pillar, index }: { pillar: typeof pillars[0]; index: number }) => {
  const Icon = pillar.icon;
  const { springX, springY, handleMouseMove, handleMouseLeave } = useMagneticHover(0.15);

  return (
    <motion.div
      variants={fadeUp}
      className={`group relative ${index === 1 ? "lg:mt-8" : index === 2 ? "lg:mt-16" : ""}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <span className="absolute -top-4 -left-2 text-[8rem] font-heading font-bold text-foreground/[0.03] leading-none select-none pointer-events-none">
        {String(index + 1).padStart(2, "0")}
      </span>

      <motion.div
        style={{ x: springX, y: springY }}
        initial="rest"
        whileHover="hover"
        variants={{
          rest: { y: 0 },
          hover: { y: -8, transition: { type: "spring", stiffness: 300, damping: 20 } },
        }}
        className="relative rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-8 lg:p-10 h-full transition-colors duration-500 hover:border-accent/30 hover:shadow-[var(--shadow-elegant)]"
      >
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

        <motion.div
          className="mt-8 h-0.5 bg-gradient-to-r from-accent to-transparent"
          initial={{ scaleX: 0, originX: 0 }}
          whileInView={{ scaleX: 0 }}
          variants={{
            rest: { scaleX: 0, originX: 0 },
            hover: { scaleX: 1, transition: { duration: 0.5, ease: "easeOut" } },
          }}
        />
      </motion.div>
    </motion.div>
  );
};

const Ecosystem = () => {
  return (
    <section className="py-28 bg-background relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="max-w-6xl mx-auto mb-20"
        >
          <div className="grid lg:grid-cols-2 gap-8 items-end">
            <div>
              <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full" />
              <motion.h2 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold leading-tight">
                The Focused Driven Leadership Ecosystem
              </motion.h2>
            </div>
            <motion.p variants={fadeUp} className="text-lg md:text-xl text-muted-foreground font-body leading-relaxed lg:pb-2">
              Three interconnected pillars. One unified philosophy for leaders who refuse to separate who they are from how they operate.
            </motion.p>
          </div>
        </motion.div>

        <motion.div
          variants={staggerContainer(0.15)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="max-w-6xl mx-auto grid md:grid-cols-3 gap-6 lg:gap-8"
        >
          {pillars.map((pillar, index) => (
            <PillarCard key={index} pillar={pillar} index={index} />
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 80, damping: 15, delay: 0.3 }}
          className="max-w-3xl mx-auto mt-20 text-center"
        >
          <div className="w-8 h-0.5 bg-accent mx-auto mb-6" />
          <p className="text-lg md:text-xl font-heading italic text-foreground/70">
            One leader. One philosophy. Multiple solutions for clarity, compliance, and sustainable impact.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default Ecosystem;
