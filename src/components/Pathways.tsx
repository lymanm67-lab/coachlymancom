import { Button } from "@/components/ui/button";
import { ArrowRight, Heart, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import pathwayIdentityImg from "@/assets/pathway-identity.jpg";
import pathwaySystemsImg from "@/assets/pathway-systems.jpg";

const MotionButton = motion.create(Button);

const Pathways = () => {
  return (
    <section className="py-0 bg-dark-section">
      {/* Section header */}
      <div className="container mx-auto px-4 pt-24 pb-16">
        <div className="max-w-3xl">
          <div className="w-12 h-1 bg-accent mb-6 rounded-full" />
          <h2 className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold mb-6 text-dark-section-foreground">
            Choose Your Pathway
          </h2>
          <p className="text-xl text-dark-section-foreground/60 font-body leading-relaxed">
            Whether you need to align your identity or your operations, there is a clear path forward.
          </p>
        </div>
      </div>

      {/* Full-bleed split-screen pathway 1 */}
      <div className="grid lg:grid-cols-2 min-h-[500px]">
        {/* Image side — full bleed */}
        <div className="relative h-72 lg:h-auto overflow-hidden">
          <img
            src={pathwayIdentityImg}
            alt="Leaders collaborating on identity and faith alignment"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-dark-section/30 lg:bg-none" />
        </div>

        {/* Content side */}
        <div className="flex items-center bg-dark-section px-8 lg:px-16 xl:px-24 py-16">
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-lg"
          >
            <div className="w-14 h-14 rounded-full bg-secondary/15 flex items-center justify-center mb-6">
              <Heart className="w-7 h-7 text-secondary" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-secondary mb-3 font-body">Pathway One</p>
            <h3 className="font-heading text-3xl md:text-4xl font-bold text-dark-section-foreground mb-6">
              Lead with Identity & Calling
            </h3>
            <p className="text-dark-section-foreground/60 font-body text-lg leading-relaxed mb-8">
              For faith driven leaders and Greek Life members seeking clarity between faith, culture, and purpose. Discover how your identity fuels your leadership.
            </p>
            <Link to="/sacred-greeks">
              <MotionButton
                size="lg"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold group/btn"
              >
                Enter the Sacred Greeks Experience
                <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover/btn:translate-x-1" />
              </MotionButton>
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Full-bleed split-screen pathway 2 — reversed */}
      <div className="grid lg:grid-cols-2 min-h-[500px]">
        {/* Content side */}
        <div className="flex items-center bg-dark-section px-8 lg:px-16 xl:px-24 py-16 order-2 lg:order-1">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-lg"
          >
            <div className="w-14 h-14 rounded-full bg-accent/15 flex items-center justify-center mb-6">
              <Shield className="w-7 h-7 text-accent" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent mb-3 font-body">Pathway Two</p>
            <h3 className="font-heading text-3xl md:text-4xl font-bold text-dark-section-foreground mb-6">
              Lead with Systems & Sustainability
            </h3>
            <p className="text-dark-section-foreground/60 font-body text-lg leading-relaxed mb-8">
              For agency owners and executives who need compliant, scalable, and profitable operations. Build systems that protect what you have built.
            </p>
            <Link to="/focused-driven-compliance">
              <MotionButton
                size="lg"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold group/btn"
              >
                Explore FocusOS & Compliance
                <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover/btn:translate-x-1" />
              </MotionButton>
            </Link>
          </motion.div>
        </div>

        {/* Image side — full bleed */}
        <div className="relative h-72 lg:h-auto overflow-hidden order-1 lg:order-2">
          <img
            src={pathwaySystemsImg}
            alt="Team working on systems and compliance strategy"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-transparent to-dark-section/30 lg:bg-none" />
        </div>
      </div>
    </section>
  );
};

export default Pathways;
