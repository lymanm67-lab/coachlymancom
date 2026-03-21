import { Button } from "@/components/ui/button";
import { ArrowRight, Users, ShieldCheck, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, buttonSpring } from "@/lib/motion";

const MotionButton = motion.create(Button);

const services = [
  {
    icon: Users,
    title: "Coaching and Strategy",
    desc: "Work directly with Dr. Lyman to gain clarity, make decisions, and move forward with confidence.",
    link: "/focus-driven-coaching",
  },
  {
    icon: ShieldCheck,
    title: "Compliance and Operational Structure",
    desc: "Build systems that protect your agency, reduce risk, and support growth.",
    link: "/focused-driven-compliance",
  },
  {
    icon: BookOpen,
    title: "Faith-Based Leadership Development",
    desc: "Strengthen your leadership by aligning your work with your values and purpose.",
    link: "/sacred-greeks",
  },
];

const ServicesSection = () => (
  <section className="py-16 md:py-24 bg-muted/20" aria-label="Services">
    <div className="container mx-auto px-4">
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="max-w-5xl mx-auto space-y-10"
      >
        <div className="text-center space-y-4">
          <motion.p variants={fadeUp} className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body">
            Services
          </motion.p>
          <motion.h2 variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-foreground">
            How We Help You Move Forward
          </motion.h2>
        </div>

        <motion.div variants={fadeUp} className="grid md:grid-cols-3 gap-6">
          {services.map(({ icon: Icon, title, desc, link }) => (
            <Link
              key={title}
              to={link}
              className="group p-6 rounded-2xl bg-background border border-border/50 hover:border-accent/40 hover:shadow-lg transition-all space-y-4"
            >
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                <Icon className="w-6 h-6 text-accent" />
              </div>
              <h3 className="font-heading text-lg font-bold text-foreground">{title}</h3>
              <p className="font-body text-sm text-muted-foreground leading-relaxed">{desc}</p>
              <span className="inline-flex items-center gap-1 text-accent text-sm font-semibold font-body group-hover:gap-2 transition-all">
                Learn more <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          ))}
        </motion.div>

        <motion.div variants={fadeUp} className="text-center pt-4">
          <Link to="/services">
            <MotionButton size="lg" {...buttonSpring} className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8 py-6">
              See How We Can Work Together
              <ArrowRight className="ml-2 w-5 h-5" />
            </MotionButton>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  </section>
);

export default ServicesSection;
