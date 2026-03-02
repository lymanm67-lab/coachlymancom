import { Heart, Target, Shield, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, lineGrow, textReveal } from "@/lib/motion";
import { Link } from "react-router-dom";

const pillars = [
  {
    icon: Heart,
    title: "Sacred Greeks",
    label: "Identity & Faith Integration",
    description:
      "Helping Greek Life members and faith driven leaders reconcile calling, culture, and conviction.",
    gradient: "from-[hsl(340,70%,50%)] to-[hsl(16,80%,50%)]",
    iconBg: "from-[hsl(340,70%,50%)/0.2] to-[hsl(16,80%,50%)/0.1]",
    iconColor: "text-[hsl(340,70%,50%)]",
    accentBar: "from-[hsl(340,70%,50%)] via-[hsl(16,80%,50%)] to-transparent",
    link: "/sacred-greeks",
  },
  {
    icon: Target,
    title: "Focused Driven Coaching",
    label: "Clarity & Leadership Alignment",
    description:
      "Coaching frameworks that help high capacity leaders gain mental clarity, discipline, and direction.",
    gradient: "from-[hsl(26,65%,46%)] to-[hsl(35,75%,55%)]",
    iconBg: "from-[hsl(26,65%,46%)/0.2] to-[hsl(35,75%,55%)/0.1]",
    iconColor: "text-[hsl(26,65%,46%)]",
    accentBar: "from-[hsl(26,65%,46%)] via-[hsl(35,75%,55%)] to-transparent",
    link: "/focused-driven-coaching",
  },
  {
    icon: Shield,
    title: "FocusOS & Compliance",
    label: "Structure & Sustainable Wealth",
    description:
      "Tools and consulting that help DODD and HCBS providers stay audit ready, scale operations, and build long term financial stability.",
    gradient: "from-[hsl(180,50%,40%)] to-[hsl(200,60%,45%)]",
    iconBg: "from-[hsl(180,50%,40%)/0.2] to-[hsl(200,60%,45%)/0.1]",
    iconColor: "text-[hsl(180,50%,40%)]",
    accentBar: "from-[hsl(180,50%,40%)] via-[hsl(200,60%,45%)] to-transparent",
    link: "/focused-driven-compliance",
  },
];

const PillarCard = ({ pillar, index }: { pillar: typeof pillars[0]; index: number }) => {
  const Icon = pillar.icon;

  return (
    <motion.div
      variants={fadeUp}
      className="group relative"
    >
      {/* Glow effect behind card */}
      <div className={`absolute -inset-1 rounded-3xl bg-gradient-to-br ${pillar.gradient} opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-700`} />

      <motion.div
        whileHover={{ y: -10, transition: { type: "spring", stiffness: 300, damping: 20 } }}
        className="relative rounded-2xl border border-border/40 bg-card/90 backdrop-blur-sm p-8 lg:p-10 h-full flex flex-col overflow-hidden transition-all duration-500 hover:border-border/60 hover:shadow-2xl"
      >
        {/* Top gradient bar */}
        <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${pillar.accentBar}`} />

        {/* Large ghost number */}
        <span className="absolute -top-6 -right-4 text-[9rem] font-heading font-bold text-foreground/[0.03] leading-none select-none pointer-events-none">
          {String(index + 1).padStart(2, "0")}
        </span>

        {/* Icon */}
        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${pillar.iconBg} flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500`}>
          <Icon className={`w-8 h-8 ${pillar.iconColor}`} />
        </div>

        {/* Label */}
        <p className={`text-xs font-bold uppercase tracking-[0.2em] mb-3 font-body bg-gradient-to-r ${pillar.gradient} bg-clip-text text-transparent`}>
          {pillar.label}
        </p>

        {/* Title */}
        <h3 className="font-heading text-2xl lg:text-[1.65rem] font-bold mb-4 leading-tight">{pillar.title}</h3>

        {/* Description */}
        <p className="text-muted-foreground font-body leading-relaxed flex-grow">
          {pillar.description}
        </p>

        {/* CTA Link */}
        <Link
          to={pillar.link}
          className={`mt-8 inline-flex items-center gap-2 text-sm font-semibold font-body group/link bg-gradient-to-r ${pillar.gradient} bg-clip-text text-transparent`}
        >
          Explore
          <ArrowRight className={`w-4 h-4 ${pillar.iconColor} group-hover/link:translate-x-1 transition-transform duration-300`} />
        </Link>

        {/* Bottom accent line on hover */}
        <motion.div
          className={`absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r ${pillar.accentBar}`}
          initial={{ scaleX: 0, originX: 0 }}
          whileInView={{ scaleX: 0 }}
          whileHover={{ scaleX: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </motion.div>
    </motion.div>
  );
};

const Ecosystem = () => {
  return (
    <section className="py-28 relative overflow-hidden bg-gradient-to-b from-background via-background to-muted/30">
      {/* Decorative background orbs */}
      <div className="absolute top-20 left-[10%] w-72 h-72 bg-[hsl(340,70%,50%)/0.06] rounded-full blur-3xl" />
      <div className="absolute top-40 right-[15%] w-96 h-96 bg-[hsl(26,65%,46%)/0.06] rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-[40%] w-80 h-80 bg-[hsl(180,50%,40%)/0.05] rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="max-w-6xl mx-auto mb-20"
        >
          <div className="grid lg:grid-cols-2 gap-8 items-end">
            <div>
              <motion.div variants={lineGrow} className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mb-6 rounded-full" />
              <motion.h2 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold leading-tight">
                The Focused Driven{" "}
                <span className="bg-gradient-to-r from-accent via-secondary to-[hsl(340,70%,50%)] bg-clip-text text-transparent">
                  Leadership Ecosystem
                </span>
              </motion.h2>
            </div>
            <motion.p variants={fadeUp} className="text-lg md:text-xl text-muted-foreground font-body leading-relaxed lg:pb-2">
              Three interconnected pillars. One unified philosophy for leaders who refuse to separate who they are from how they operate.
            </motion.p>
          </div>
        </motion.div>

        {/* Cards */}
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

        {/* Bottom tagline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 80, damping: 15, delay: 0.3 }}
          className="max-w-3xl mx-auto mt-20 text-center"
        >
          <div className="w-8 h-0.5 bg-gradient-to-r from-accent to-secondary mx-auto mb-6" />
          <p className="text-lg md:text-xl font-heading italic text-foreground/70">
            One leader. One philosophy. Multiple solutions for{" "}
            <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent not-italic font-bold">
              clarity, compliance, and sustainable impact.
            </span>
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default Ecosystem;
