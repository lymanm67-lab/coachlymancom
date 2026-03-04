import { Button } from "@/components/ui/button";
import { Heart, Smartphone, Calendar, ArrowRight, CheckCircle } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { staggerContainer, fadeUp, textReveal, lineGrow, buttonSpring, scaleIn } from "@/lib/motion";
import heroCoach from "@/assets/dr-lyman-fireplace.png";

const MotionButton = motion.create(Button);

const SacredGreeksHero = () => {
  const ref = useRef<HTMLDivElement>(null!);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 120]);

  return (
    <section ref={ref} className="relative min-h-[85vh] flex items-center overflow-hidden">
      <motion.div className="absolute inset-0" style={{ y: bgY }}>
        <img src={heroCoach} alt="" className="w-full h-full object-cover scale-110" style={{ objectPosition: "75% 20%" }} fetchPriority="high" width={1200} height={1600} />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/50" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/30" />

      <div className="container mx-auto px-4 relative z-10 py-24">
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          animate="visible"
          className="max-w-2xl"
        >
          <motion.div
            variants={scaleIn}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium mb-6"
          >
            <Heart className="w-4 h-4" />
            Trusted by Christians in 9+ Greek organizations
          </motion.div>

          <motion.h1 variants={textReveal} className="text-4xl md:text-5xl lg:text-display-lg font-bold mb-6 leading-tight font-heading">
            Clarity for <span className="text-accent">Christian Greeks</span>
          </motion.h1>

          <motion.p variants={fadeUp} className="text-lg md:text-xl text-muted-foreground mb-4 leading-relaxed font-body">
            Daily devotionals and guided reflection, grounded in{" "}
            <strong className="text-foreground">P.R.O.O.F.</strong>, built for Greek life realities.
          </motion.p>

          <motion.p variants={fadeUp} className="text-base text-muted-foreground mb-10 max-w-xl font-body">
            Web app — no download required. Works instantly in your browser on any device.
          </motion.p>

          <motion.div variants={staggerContainer(0.08)} className="flex flex-col sm:flex-row gap-4 mb-10">
            <motion.div variants={fadeUp}>
              <a href="https://www.sacredgreekslife.com" target="_blank" rel="noopener noreferrer">
                <MotionButton size="lg" {...buttonSpring} className="bg-secondary hover:bg-secondary/90 text-secondary-foreground text-lg px-8 py-6 w-full">
                  <Smartphone className="w-5 h-5 mr-2" />
                  Start Free on SacredGreeksLife
                  <ArrowRight className="w-5 h-5 ml-2" />
                </MotionButton>
              </a>
            </motion.div>
            <motion.div variants={fadeUp}>
              <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
                <MotionButton size="lg" variant="outline" {...buttonSpring} className="text-lg px-8 py-6 w-full">
                  <Calendar className="w-5 h-5 mr-2" />
                  Schedule Consultation
                </MotionButton>
              </a>
            </motion.div>
          </motion.div>

          <motion.div variants={staggerContainer(0.06)} className="flex flex-wrap gap-6">
            {["Faith-First", "Free Forever", "Daily Growth"].map((feature) => (
              <motion.span key={feature} variants={fadeUp} className="flex items-center gap-1.5 text-sm text-muted-foreground font-body">
                <CheckCircle className="w-4 h-4 text-accent" /> {feature}
              </motion.span>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default SacredGreeksHero;
