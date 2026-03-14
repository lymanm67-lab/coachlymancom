import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import { Shield, HeartHandshake, BookOpen, Users } from "lucide-react";

const guarantees = [
  {
    icon: Shield,
    title: "Implementation Support",
    description: "You'll never feel lost. Our team guides you through every step of implementation.",
  },
  {
    icon: HeartHandshake,
    title: "Extended Coaching Access",
    description: "If you don't hit your milestones, we'll extend your coaching at no additional cost.",
  },
  {
    icon: BookOpen,
    title: "Additional Training Resources",
    description: "Access our full library of frameworks, templates, and guides throughout your journey.",
  },
  {
    icon: Users,
    title: "Community Support",
    description: "Join a private community of leaders and agency owners on the same journey.",
  },
];

const FunnelRiskReversal = () => {
  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center mb-10"
        >
          <p className="text-accent font-semibold font-body text-sm uppercase tracking-wider mb-3">
            Your Success Is Guaranteed
          </p>
          <h2 className="font-heading text-3xl font-bold mb-2">
            We've Removed All The Risk
          </h2>
          <p className="text-muted-foreground font-body">
            We're so confident in this program that we back it with these commitments.
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto grid sm:grid-cols-2 gap-4">
          {guarantees.map((g, i) => (
            <motion.div
              key={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="p-5 rounded-xl border border-border bg-muted/20"
            >
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-3">
                <g.icon className="w-5 h-5 text-accent" />
              </div>
              <h3 className="font-heading font-bold text-sm mb-1">{g.title}</h3>
              <p className="text-xs text-muted-foreground font-body">{g.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FunnelRiskReversal;
