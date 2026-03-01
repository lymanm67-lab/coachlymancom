import { Button } from "@/components/ui/button";
import { ArrowRight, Heart, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import pathwayIdentityImg from "@/assets/pathway-identity.jpg";
import pathwaySystemsImg from "@/assets/pathway-systems.jpg";

const MotionButton = motion.create(Button);

const Pathways = () => {
  return (
    <section className="py-28 bg-dark-section relative overflow-hidden noise-overlay">
      {/* Background accents */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-primary/8 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-secondary/8 rounded-full blur-[100px] pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-4xl mx-auto mb-16"
        >
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary mb-4 font-body">Find Your Path</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-6 text-dark-section-foreground">
            Choose Your Leadership
            <span className="block text-gradient">Pathway</span>
          </h2>
          <p className="text-xl text-dark-section-foreground/60 font-body max-w-2xl mx-auto">
            Whether you need to align your identity or your operations — there is a clear path forward.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Identity Pathway */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <div className="group relative rounded-2xl overflow-hidden bg-card/5 backdrop-blur-sm border border-dark-section-foreground/10 hover:border-secondary/50 transition-all duration-500 hover:shadow-[0_30px_60px_-15px_hsl(18,85%,52%/0.2)]">
              <div className="relative h-56 overflow-hidden">
                <img 
                  src={pathwayIdentityImg} 
                  alt="Leaders collaborating on identity and faith alignment" 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[hsl(220,25%,8%)] via-[hsl(220,25%,8%/0.5)] to-transparent" />
                <div className="absolute bottom-4 left-6 w-14 h-14 rounded-xl bg-secondary/90 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Heart className="w-7 h-7 text-secondary-foreground" />
                </div>
                <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-secondary/20 backdrop-blur-sm border border-secondary/30 text-secondary-foreground text-xs font-bold font-body uppercase tracking-wider">
                  Faith & Identity
                </div>
              </div>
              <div className="p-8 space-y-4">
                <h3 className="font-heading text-2xl md:text-3xl font-black text-dark-section-foreground">
                  Lead with Identity & Calling
                </h3>
                <p className="text-dark-section-foreground/60 font-body text-lg leading-relaxed">
                  For faith-driven leaders and Greek Life members seeking clarity between faith, culture, and purpose.
                </p>
                <Link to="/sacred-greeks">
                  <MotionButton
                    size="lg"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold mt-2 group/btn"
                  >
                    Enter Sacred Greeks
                    <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover/btn:translate-x-1" />
                  </MotionButton>
                </Link>
              </div>
            </div>
          </motion.div>

          {/* Systems Pathway */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="group relative rounded-2xl overflow-hidden bg-card/5 backdrop-blur-sm border border-dark-section-foreground/10 hover:border-primary/50 transition-all duration-500 hover:shadow-[0_30px_60px_-15px_hsl(28,75%,45%/0.2)]">
              <div className="relative h-56 overflow-hidden">
                <img 
                  src={pathwaySystemsImg} 
                  alt="Team working on systems and compliance strategy" 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[hsl(220,25%,8%)] via-[hsl(220,25%,8%/0.5)] to-transparent" />
                <div className="absolute bottom-4 left-6 w-14 h-14 rounded-xl bg-primary/90 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Shield className="w-7 h-7 text-primary-foreground" />
                </div>
                <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-primary/20 backdrop-blur-sm border border-primary/30 text-primary-foreground text-xs font-bold font-body uppercase tracking-wider">
                  Systems & Scale
                </div>
              </div>
              <div className="p-8 space-y-4">
                <h3 className="font-heading text-2xl md:text-3xl font-black text-dark-section-foreground">
                  Lead with Systems & Sustainability
                </h3>
                <p className="text-dark-section-foreground/60 font-body text-lg leading-relaxed">
                  For agency owners and executives who need compliant, scalable, and profitable operations.
                </p>
                <Link to="/focused-driven-compliance">
                  <MotionButton
                    size="lg"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold mt-2 group/btn"
                  >
                    Explore FocusOS & Compliance
                    <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover/btn:translate-x-1" />
                  </MotionButton>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Pathways;
