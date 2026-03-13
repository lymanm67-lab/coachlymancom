import { FileText, Users, Shield, BookOpen, BarChart3, Cog } from "lucide-react";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";

const services = [
  {
    icon: Shield,
    title: "Audit Preparation",
    description: "Stop scrambling before reviews. Build systems that keep you ready year-round.",
    color: "from-accent/20 to-accent/5",
    border: "border-accent/20",
    iconBg: "bg-accent/15",
    iconColor: "text-accent",
    tag: "Most Requested",
  },
  {
    icon: FileText,
    title: "Policy Development",
    description: "Clear, compliant policies that protect your organization and your people.",
    color: "from-secondary/20 to-secondary/5",
    border: "border-secondary/20",
    iconBg: "bg-secondary/15",
    iconColor: "text-secondary",
  },
  {
    icon: Users,
    title: "Staff Training",
    description: "Equip your team to understand and follow compliance requirements confidently.",
    color: "from-primary/20 to-primary/5",
    border: "border-primary/20",
    iconBg: "bg-primary/15",
    iconColor: "text-primary",
  },
  {
    icon: BookOpen,
    title: "5S Growth Framework™",
    description: "Structure, Staffing, Systems, Sustainability, and Scale — your roadmap to growth.",
    color: "from-accent/20 to-primary/5",
    border: "border-accent/20",
    iconBg: "bg-accent/15",
    iconColor: "text-accent",
    tag: "Signature",
  },
  {
    icon: BarChart3,
    title: "Revenue Protection",
    description: "Fix documentation errors that cause claim rejections and revenue loss.",
    color: "from-secondary/15 to-accent/5",
    border: "border-secondary/20",
    iconBg: "bg-secondary/15",
    iconColor: "text-secondary",
  },
  {
    icon: Cog,
    title: "FocusOS™ Platform",
    description: "Digital tools to automate tracking, reporting, and compliance dashboards.",
    color: "from-primary/15 to-secondary/5",
    border: "border-primary/20",
    iconBg: "bg-primary/15",
    iconColor: "text-primary",
    tag: "Tech",
  },
];

const ComplianceServices = () => (
  <section className="py-24 bg-dark-section relative overflow-hidden">
    <div className="absolute top-0 left-[20%] w-96 h-96 bg-accent/[0.06] rounded-full blur-3xl" />
    <div className="absolute bottom-0 right-[15%] w-80 h-80 bg-secondary/[0.04] rounded-full blur-3xl" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-6xl mx-auto">
        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <motion.div variants={fadeUp} className="w-12 h-1 bg-accent mb-6 rounded-full mx-auto" />
          <motion.h2
            variants={fadeUp}
            className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-dark-section-foreground mb-4"
          >
            Your <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">Transformation</span>
          </motion.h2>
          <motion.p variants={fadeUp} className="text-dark-section-foreground/60 font-body text-lg max-w-2xl mx-auto">
            From reactive compliance to a proactive, sustainable operation.
          </motion.p>
        </motion.div>

        <motion.div
          variants={staggerContainer(0.06)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={service.title}
                variants={fadeUp}
                whileHover={{ y: -6, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={`relative rounded-2xl border ${service.border} bg-gradient-to-br ${service.color} p-6 backdrop-blur-sm`}
              >
                {service.tag && (
                  <span className="absolute top-4 right-4 text-[10px] font-bold uppercase tracking-wider bg-accent/20 text-accent px-2.5 py-1 rounded-full">
                    {service.tag}
                  </span>
                )}
                <div className={`w-12 h-12 rounded-xl ${service.iconBg} flex items-center justify-center mb-4`}>
                  <Icon className={`w-6 h-6 ${service.iconColor}`} />
                </div>
                <h3 className="font-heading text-lg font-bold text-dark-section-foreground mb-2">{service.title}</h3>
                <p className="font-body text-dark-section-foreground/60 text-sm leading-relaxed">{service.description}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </div>
  </section>
);

export default ComplianceServices;
