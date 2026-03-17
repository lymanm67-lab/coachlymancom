import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { staggerContainer, fadeUp, textReveal, lineGrow, buttonSpring } from "@/lib/motion";
import heroBackground from "@/assets/hero-background.jpg";
import UrgencyBanner from "@/components/UrgencyBanner";

const MotionButton = motion.create(Button);

const CTA = () => {
  const ref = useRef<HTMLDivElement>(null!);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 100]);

  return (
    <section ref={ref} className="py-16 sm:py-20 lg:py-32 relative overflow-hidden" aria-label="Choose your pathway – call to action">
      <motion.div className="absolute inset-0" style={{ y: bgY }}>
        <img src={heroBackground} alt="" className="w-full h-full object-cover scale-110" loading="lazy" aria-hidden="true" width={1920} height={1080} />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-b from-dark-section/[0.88] via-dark-section/[0.82] to-dark-section/[0.88]" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/8 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-8 rounded-full" />
            <motion.h2 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold text-dark-section-foreground leading-tight mb-6 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
              Your next step toward clarity starts here
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg sm:text-xl text-dark-section-foreground font-semibold leading-relaxed font-body drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
              Whether you need to align your identity or strengthen your operations, Dr. Lyman's ecosystem has a pathway designed for you.
            </motion.p>
          </motion.div>

          <motion.div
            variants={staggerContainer(0.1, 0.15)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="space-y-4"
          >
            {[
              { to: "/focus-driven-coaching", label: "I need business & life coaching", ariaLabel: "Start your coaching journey with Dr. Lyman", cls: "bg-primary hover:bg-primary/90 text-primary-foreground" },
              { to: "/sacred-greeks", label: "I need identity & faith clarity", ariaLabel: "Explore the Sacred Greeks faith pathway", cls: "bg-secondary hover:bg-secondary/90 text-secondary-foreground" },
              { to: "/focused-driven-compliance", label: "I need systems & compliance support", ariaLabel: "Learn about compliance and systems solutions", cls: "bg-accent hover:bg-accent/90 text-accent-foreground" },
            ].map((btn) => (
              <motion.div key={btn.to} variants={fadeUp}>
                <Link to={btn.to} className="block">
                  <MotionButton
                    size="lg"
                    {...buttonSpring}
                    aria-label={btn.ariaLabel}
                    className={`w-full ${btn.cls} shadow-xl font-semibold px-6 py-7 text-base sm:text-lg group justify-between`}
                  >
                    {btn.label}
                    <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                  </MotionButton>
                </Link>
              </motion.div>
            ))}
            <motion.div variants={fadeUp} className="pt-1 hidden lg:block">
              <UrgencyBanner spotsLeft={7} totalSpots={25} />
            </motion.div>
            <motion.p variants={fadeUp} className="text-sm text-center text-dark-section-foreground/75 font-body pt-2">
              One leader. One philosophy. Three clear pathways to lasting impact.
            </motion.p>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
