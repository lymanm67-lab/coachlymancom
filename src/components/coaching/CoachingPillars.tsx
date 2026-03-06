import { motion } from "framer-motion";
import { staggerContainer, fadeUp, textReveal, lineGrow } from "@/lib/motion";
import { Eye, Zap, Crown } from "lucide-react";

const pillars = [
  {
    icon: Eye,
    number: "01",
    title: "Clarity",
    description:
      "Know exactly where you're going, why it matters, and what success looks like. Clarity cuts through confusion and creates focus.",
    gradient: "from-accent to-primary-glow",
    iconBg: "bg-accent/15",
    iconColor: "text-accent",
  },
  {
    icon: Zap,
    number: "02",
    title: "Agency",
    description:
      'Take ownership of your choices and actions. Agency empowers you to move from "I CAN\'T" to "I WILL" with confidence.',
    gradient: "from-secondary to-secondary/70",
    iconBg: "bg-secondary/15",
    iconColor: "text-secondary",
  },
  {
    icon: Crown,
    number: "03",
    title: "Influence",
    description:
      "Lead with impact. Influence is the natural result of clarity and agency, creating lasting change in yourself and others.",
    gradient: "from-accent/80 to-secondary/80",
    iconBg: "bg-accent/10",
    iconColor: "text-accent",
  },
];

const CoachingPillars = () => (
  <section className="py-24 relative overflow-hidden bg-gradient-to-br from-[hsl(225,30%,12%)] via-[hsl(225,25%,16%)] to-[hsl(225,20%,14%)]">
    <div className="absolute top-20 left-[10%] w-72 h-72 bg-accent/[0.06] rounded-full blur-3xl" />
    <div className="absolute bottom-20 right-[15%] w-80 h-80 bg-secondary/[0.05] rounded-full blur-3xl" />

    <div className="container mx-auto px-4 relative z-10">
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        className="max-w-4xl mx-auto text-center mb-16"
      >
        <motion.div variants={lineGrow} className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mb-6 rounded-full mx-auto" />
        <motion.h2 variants={textReveal} className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-dark-section-foreground">
          The Focused Driven{" "}
          <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">Framework</span>
        </motion.h2>
        <motion.p variants={fadeUp} className="font-body text-dark-section-foreground/60 max-w-2xl mx-auto">
          Built on three foundational pillars that transform how leaders think, act, and lead.
        </motion.p>
      </motion.div>

      <motion.div
        variants={staggerContainer(0.15)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6 lg:gap-8"
      >
        {pillars.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <motion.div
              key={pillar.title}
              variants={fadeUp}
              className="group relative"
            >
              <div className={`absolute -inset-1 rounded-3xl bg-gradient-to-br ${pillar.gradient} opacity-0 group-hover:opacity-15 blur-xl transition-opacity duration-700`} />
              <motion.div
                whileHover={{ y: -8, transition: { type: "spring", stiffness: 300, damping: 20 } }}
                className="relative rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur-sm p-8 h-full flex flex-col transition-all duration-500 hover:border-white/20"
              >
                <span className="absolute -top-4 -right-2 text-[7rem] font-heading font-bold text-white/[0.03] leading-none select-none pointer-events-none">
                  {pillar.number}
                </span>
                <div className={`w-14 h-14 rounded-2xl ${pillar.iconBg} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500`}>
                  <Icon className={`w-7 h-7 ${pillar.iconColor}`} />
                </div>
                <h3 className="font-heading text-2xl font-bold mb-3 text-dark-section-foreground">{pillar.title}</h3>
                <p className="font-body text-dark-section-foreground/60 leading-relaxed">{pillar.description}</p>
              </motion.div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  </section>
);

export default CoachingPillars;
