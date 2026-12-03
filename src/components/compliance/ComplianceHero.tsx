import { Button } from "@/components/ui/button";
import { Shield, Calendar, ArrowRight, CheckCircle } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { staggerContainer, fadeUp, textReveal, scaleIn, buttonSpring } from "@/lib/motion";
import teamCoaching from "@/assets/team-coaching.jpg";

const MotionButton = motion.create(Button);

const ComplianceHero = () => {
  const ref = useRef<HTMLDivElement>(null!);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 120]);

  return (
    <section ref={ref} className="relative min-h-[85vh] flex items-center overflow-hidden">
      <motion.div className="absolute inset-0" style={{ y: bgY }}>
        <img
          src={teamCoaching}
          alt="Team coaching session"
          className="w-full h-full object-cover scale-110"
          style={{ objectPosition: "50% 30%" }}
          fetchPriority="high"
          width={1920}
          height={1080}
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-[hsl(225,30%,10%)] via-[hsl(225,30%,10%)/0.97] to-[hsl(225,30%,10%)/0.88]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(225,30%,10%)] via-[hsl(225,30%,10%)/0.6] to-[hsl(225,30%,10%)/0.75]" />

      <div className="container mx-auto px-4 relative z-10 py-24">
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          animate="visible"
          className="max-w-2xl"
        >
          <motion.div
            variants={scaleIn}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/30 border border-accent/50 text-dark-section-foreground text-sm font-semibold mb-6 backdrop-blur-sm shadow-lg"
          >
            <Shield className="w-4 h-4 text-accent" />
            DODD &amp; HCBS Compliance Consulting
          </motion.div>

          <motion.h1
            variants={textReveal}
            className="text-4xl md:text-5xl lg:text-display-lg font-bold mb-6 leading-tight font-heading text-dark-section-foreground"
          >
            Structure, Compliance &amp;{" "}
            <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">
              Sustainable Wealth
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="text-lg md:text-xl text-dark-section-foreground/70 mb-4 leading-relaxed font-body"
          >
            Protect your license and your people. Build clear policies, simple systems, and staff who know what to do.
          </motion.p>

          <motion.div variants={staggerContainer(0.08)} className="flex flex-col sm:flex-row gap-4 mb-10">
            <motion.div variants={fadeUp}>
              <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer">
                <MotionButton
                  size="lg"
                  {...buttonSpring}
                  className="bg-accent hover:bg-accent/90 text-accent-foreground text-lg px-8 py-6 w-full"
                >
                  <Calendar className="w-5 h-5 mr-2" />
                  Schedule Consultation
                  <ArrowRight className="w-5 h-5 ml-2" />
                </MotionButton>
              </a>
            </motion.div>
            <motion.div variants={fadeUp}>
              <a href="https://www.focusosapp.com" target="_blank" rel="noopener noreferrer">
                <MotionButton
                  size="lg"
                  variant="outline"
                  {...buttonSpring}
                  className="border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10 text-lg px-8 py-6 w-full"
                >
                  FocusOS
                </MotionButton>
              </a>
            </motion.div>
          </motion.div>

          <motion.div variants={staggerContainer(0.06)} className="flex flex-wrap gap-6">
            {["Audit Preparation", "Policy Development", "Staff Training"].map((feature) => (
              <motion.span
                key={feature}
                variants={fadeUp}
                className="flex items-center gap-1.5 text-sm text-dark-section-foreground font-body"
              >
                <CheckCircle className="w-4 h-4 text-accent" /> {feature}
              </motion.span>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default ComplianceHero;
