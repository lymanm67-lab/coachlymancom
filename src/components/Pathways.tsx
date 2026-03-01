import { Button } from "@/components/ui/button";
import { ArrowRight, Heart, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import pathwayIdentityImg from "@/assets/pathway-identity.jpg";
import pathwaySystemsImg from "@/assets/pathway-systems.jpg";
import MagneticButton from "@/components/MagneticButton";

const Pathways = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const imgY1 = useTransform(scrollYProgress, [0, 1], ["0%", "8%"]);
  const imgY2 = useTransform(scrollYProgress, [0, 1], ["0%", "-8%"]);

  return (
    <section ref={sectionRef} className="py-28 bg-dark-section relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <p className="text-sm uppercase tracking-[0.2em] text-accent font-semibold mb-4">
            Choose Your Path
          </p>
          <h2 className="text-dark-section-foreground mb-6">
            Two Pathways. <span className="text-gradient">One Mission.</span>
          </h2>
          <p className="text-lg text-dark-section-foreground/60">
            Whether you need to align your identity or your operations, there is a clear path forward.
          </p>
        </div>

        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-0 rounded-2xl overflow-hidden border border-dark-section-foreground/10">
          {/* Identity Pathway */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            whileHover={{ scale: 1.01 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="relative group"
          >
            <div className="relative h-72 lg:h-80 overflow-hidden">
              <motion.img
                style={{ y: imgY1 }}
                src={pathwayIdentityImg}
                alt="Leaders collaborating on identity and faith alignment"
                className="w-full h-[120%] object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[hsl(220,15%,8%)] via-[hsl(220,15%,8%/0.6)] to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <div className="flex items-center gap-3 mb-3">
                  <motion.div
                    whileHover={{ rotate: 10, scale: 1.2 }}
                    className="w-10 h-10 rounded-xl bg-secondary/90 flex items-center justify-center"
                  >
                    <Heart className="w-5 h-5 text-secondary-foreground" />
                  </motion.div>
                  <span className="text-xs uppercase tracking-widest text-secondary font-semibold">Identity & Calling</span>
                </div>
                <h3 className="text-2xl md:text-heading text-primary-foreground mb-2">
                  Lead with Identity
                </h3>
              </div>
            </div>
            <div className="p-8 bg-[hsl(220,15%,10%)]">
              <p className="text-dark-section-foreground/70 mb-6 leading-relaxed">
                For faith-driven leaders and Greek Life members seeking clarity between faith, culture, and purpose.
              </p>
              <MagneticButton>
                <Link to="/sacred-greeks">
                  <Button className="btn-premium group/btn w-full sm:w-auto">
                    Enter the Sacred Greeks Experience
                    <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover/btn:translate-x-1" />
                  </Button>
                </Link>
              </MagneticButton>
            </div>
          </motion.div>

          {/* Systems Pathway */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            whileHover={{ scale: 1.01 }}
            transition={{ type: "spring", stiffness: 200 }}
            className="relative group border-t lg:border-t-0 lg:border-l border-dark-section-foreground/10"
          >
            <div className="relative h-72 lg:h-80 overflow-hidden">
              <motion.img
                style={{ y: imgY2 }}
                src={pathwaySystemsImg}
                alt="Team working on systems and compliance strategy"
                className="w-full h-[120%] object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[hsl(220,15%,8%)] via-[hsl(220,15%,8%/0.6)] to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <div className="flex items-center gap-3 mb-3">
                  <motion.div
                    whileHover={{ rotate: -10, scale: 1.2 }}
                    className="w-10 h-10 rounded-xl bg-accent/90 flex items-center justify-center"
                  >
                    <Shield className="w-5 h-5 text-accent-foreground" />
                  </motion.div>
                  <span className="text-xs uppercase tracking-widest text-accent font-semibold">Systems & Scale</span>
                </div>
                <h3 className="text-2xl md:text-heading text-primary-foreground mb-2">
                  Lead with Systems
                </h3>
              </div>
            </div>
            <div className="p-8 bg-[hsl(220,15%,10%)]">
              <p className="text-dark-section-foreground/70 mb-6 leading-relaxed">
                For agency owners and executives who need compliant, scalable, and profitable operations.
              </p>
              <MagneticButton>
                <Link to="/focused-driven-compliance">
                  <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold shadow-lg group/btn w-full sm:w-auto">
                    Explore Compliance Consulting
                    <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover/btn:translate-x-1" />
                  </Button>
                </Link>
              </MagneticButton>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Pathways;
