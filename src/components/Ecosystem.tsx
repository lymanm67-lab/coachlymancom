import { Heart, Target, Shield } from "lucide-react";
import { motion } from "framer-motion";

const pillars = [
  {
    icon: Heart,
    title: "Sacred Greeks",
    label: "Identity and Faith Integration",
    description:
      "Helping Greek Life members and faith driven leaders reconcile calling, culture, and conviction.",
    color: "from-secondary/20 to-secondary/5",
    borderColor: "border-secondary/30",
    iconColor: "text-secondary",
  },
  {
    icon: Target,
    title: "Focused Driven Coaching",
    label: "Personal Clarity and Leadership Alignment",
    description:
      "Coaching frameworks that help high capacity leaders gain mental clarity, discipline, and direction.",
    color: "from-accent/20 to-accent/5",
    borderColor: "border-accent/30",
    iconColor: "text-accent",
  },
  {
    icon: Shield,
    title: "FocusOS and Compliance Systems",
    label: "Structure, Compliance, and Sustainable Wealth",
    description:
      "Tools and consulting that help DODD and HCBS providers stay audit ready, scale operations, and build long term financial stability.",
    color: "from-primary/20 to-primary/5",
    borderColor: "border-primary/30",
    iconColor: "text-primary",
  },
];

const cardVariants = {
  rest: { y: 0 },
  hover: { 
    y: -8,
    transition: { type: "spring" as const, stiffness: 300, damping: 20 }
  },
};

const iconVariants = {
  rest: { scale: 1 },
  hover: { scale: 1.15, transition: { type: "spring" as const, stiffness: 400, damping: 12 } },
};

const Ecosystem = () => {
  return (
    <section className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-4xl mx-auto mb-16">
          <h2 className="font-heading text-4xl md:text-5xl font-bold mb-6">
            The Focused Driven Leadership Ecosystem
          </h2>
          <p className="text-xl text-muted-foreground font-body leading-relaxed">
            Three interconnected pillars. One unified philosophy for leaders who refuse to separate who they are from how they operate.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-12">
          {pillars.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={index}
                variants={cardVariants}
                initial="rest"
                whileHover="hover"
                className={`relative rounded-2xl border-2 ${pillar.borderColor} bg-gradient-to-b ${pillar.color} p-8 text-center cursor-pointer transition-colors duration-300 hover:shadow-[var(--shadow-elegant)]`}
              >
                {/* Connector lines on desktop */}
                {index < pillars.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-0.5 bg-border z-10" />
                )}

                <motion.div variants={iconVariants} className="w-16 h-16 rounded-full bg-card flex items-center justify-center mx-auto mb-6 shadow-md">
                  <Icon className={`w-8 h-8 ${pillar.iconColor}`} />
                </motion.div>

                <h3 className="font-heading text-xl font-bold mb-2">{pillar.title}</h3>
                <p className="text-sm font-semibold text-accent mb-4 font-body uppercase tracking-wide">
                  {pillar.label}
                </p>
                <p className="text-muted-foreground font-body leading-relaxed">
                  {pillar.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        <div className="text-center max-w-3xl mx-auto">
          <p className="text-lg md:text-xl font-heading italic text-foreground/80">
            One leader. One philosophy. Multiple solutions for clarity, compliance, and sustainable impact.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Ecosystem;
