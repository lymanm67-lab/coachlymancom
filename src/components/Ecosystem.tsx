import { Heart, Target, Shield, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, lineGrow, textReveal } from "@/lib/motion";
import { Link } from "react-router-dom";
import ecosystemDiagram from "@/assets/ecosystem-diagram.png";

const pillars = [
  {
    icon: Target,
    title: "Focused Driven Coaching",
    label: "Clarity & Leadership Alignment",
    description:
      "Coaching frameworks that help high capacity leaders gain mental clarity, discipline, and direction.",
    gradient: "from-accent to-primary-glow",
    iconBg: "from-accent/20 to-accent/5",
    iconColor: "text-accent",
    accentBar: "from-accent via-primary-glow to-transparent",
    link: "/focused-driven-coaching",
  },
  {
    icon: Heart,
    title: "Sacred Greeks",
    label: "Training & Speaking for Faith Leaders",
    description:
      "Equipping pastors, youth leaders, and universities with training, speaking, and resources to engage Greek life with biblical clarity.",
    gradient: "from-secondary to-secondary/70",
    iconBg: "from-secondary/20 to-secondary/5",
    iconColor: "text-secondary",
    accentBar: "from-secondary via-secondary/60 to-transparent",
    link: "/sacred-greeks",
  },
  {
    icon: Shield,
    title: "FocusOS & Compliance",
    label: "Structure & Sustainable Wealth",
    description:
      "Tools and consulting that help DODD and HCBS providers stay audit ready, scale operations, and build long term financial stability.",
    gradient: "from-accent/80 to-secondary/80",
    iconBg: "from-accent/15 to-secondary/10",
    iconColor: "text-accent",
    accentBar: "from-accent via-secondary to-transparent",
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
      <div className={`absolute -inset-1 rounded-3xl bg-gradient-to-br ${pillar.gradient} opacity-0 group-hover:opacity-15 blur-xl transition-opacity duration-700`} />

      <motion.div
        whileHover={{ y: -10, transition: { type: "spring", stiffness: 300, damping: 20 } }}
        className="relative rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-8 lg:p-10 h-full flex flex-col overflow-hidden transition-all duration-500 hover:border-white/20 hover:shadow-2xl"
      >
        {/* Top gradient bar */}
        <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${pillar.accentBar}`} />

        {/* Large ghost number */}
        <span className="absolute -top-6 -right-4 text-[9rem] font-heading font-bold text-dark-section-foreground/[0.03] leading-none select-none pointer-events-none">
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
        <p className="text-dark-section-foreground/70 font-body leading-relaxed flex-grow">
          {pillar.description}
        </p>

        {/* CTA Link */}
        <Link
          to={pillar.link}
          className={`mt-8 inline-flex items-center gap-2 text-sm font-semibold font-body group/link bg-gradient-to-r ${pillar.gradient} bg-clip-text text-transparent`}
          aria-label={`Explore ${pillar.title}`}
        >
          Explore {pillar.title}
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
    <section className="py-28 relative overflow-hidden bg-dark-section text-dark-section-foreground" aria-label="The Focused Driven Leadership Ecosystem">
      {/* Decorative background orbs using brand colors */}
      <div className="absolute top-20 left-[10%] w-72 h-72 bg-secondary/[0.06] rounded-full blur-3xl" />
      <div className="absolute top-40 right-[15%] w-96 h-96 bg-accent/[0.06] rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-[40%] w-80 h-80 bg-primary/[0.04] rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Title */}
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="text-center mb-12"
        >
          <motion.div variants={lineGrow} className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mb-6 rounded-full mx-auto" />
          <motion.h2 variants={textReveal} className="font-heading text-4xl md:text-5xl font-bold leading-tight mb-4">
            The Leadership{" "}
            <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">
              Ecosystem
            </span>
          </motion.h2>
          <motion.p variants={fadeUp} className="text-lg text-dark-section-foreground/70 font-body leading-relaxed max-w-2xl mx-auto">
            Clarity for your calling. Systems for your mission. One unified ecosystem by Coach Lyman Montgomery.
          </motion.p>
        </motion.div>

        {/* Ecosystem Diagram */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-6xl mx-auto mb-20 relative"
        >
          {/* Glow behind diagram */}
          <div className="absolute -inset-8 bg-gradient-to-br from-accent/10 via-secondary/8 to-primary/10 rounded-3xl blur-2xl" />
          <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/10 group/diagram cursor-pointer">
            <img
              src={ecosystemDiagram}
              alt="The Coach Lyman Leadership Ecosystem — Clarity, Compliance, Calling. Three interconnected pillars: Sacred Greeks for Faith Leaders, Focused Compliance for DODD Agency Leaders, and Focused Coaching with the Clarity Coaching App."
              className="w-full h-auto transition-transform duration-700 ease-out group-hover/diagram:scale-[1.03]"
              loading="lazy"
              width={1920}
              height={1080}
            />
          </div>
        </motion.div>

        {/* Header */}
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="max-w-6xl mx-auto mb-14"
        >
          <div className="text-center">
            <motion.div variants={lineGrow} className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mb-6 rounded-full mx-auto" />
            <motion.h2 variants={textReveal} className="font-heading text-3xl md:text-4xl font-bold leading-tight mb-4">
              Explore Each{" "}
              <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">
                Pillar
              </span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-dark-section-foreground/70 font-body leading-relaxed max-w-2xl mx-auto">
              Three interconnected pillars — one unified philosophy for leaders who refuse to separate who they are from how they operate.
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
          <p className="text-lg md:text-xl font-heading italic text-dark-section-foreground/70">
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
