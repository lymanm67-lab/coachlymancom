import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { Users, Clock, Award, TrendingUp } from "lucide-react";

const metrics = [
  { icon: Users, value: "500+", label: "Clients Coached", color: "text-accent" },
  { icon: Clock, value: "10,000+", label: "Coaching Hours", color: "text-primary" },
  { icon: Award, value: "15+", label: "Years Experience", color: "text-accent" },
  { icon: TrendingUp, value: "98%", label: "Client Satisfaction", color: "text-primary" },
];

const AggregateMetrics = () => (
  <section className="py-12 md:py-16 bg-dark-section" aria-label="Impact metrics">
    <div className="container mx-auto px-4">
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 max-w-4xl mx-auto"
      >
        {metrics.map(({ icon: Icon, value, label, color }) => (
          <motion.div
            key={label}
            variants={fadeUp}
            className="text-center space-y-2"
          >
            <Icon className={`w-6 h-6 mx-auto ${color} opacity-80`} />
            <p className="font-heading text-2xl md:text-4xl font-bold text-dark-section-foreground">{value}</p>
            <p className="font-body text-xs md:text-sm text-dark-section-foreground/60">{label}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  </section>
);

export default AggregateMetrics;
