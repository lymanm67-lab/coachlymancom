import { Button } from "@/components/ui/button";
import { ArrowRight, Heart, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const MotionButton = motion.create(Button);

const cardVariants = {
  rest: { y: 0, boxShadow: "0 0 0 0 transparent" },
  hover: { 
    y: -6, 
    boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)",
    transition: { type: "spring" as const, stiffness: 300, damping: 20 }
  },
};

const iconVariants = {
  rest: { scale: 1, rotate: 0 },
  hover: { scale: 1.15, rotate: 5, transition: { type: "spring" as const, stiffness: 400, damping: 12 } },
};

const Pathways = () => {
  return (
    <section className="py-24 bg-dark-section">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-4xl mx-auto mb-16">
          <h2 className="font-heading text-4xl md:text-5xl font-bold mb-6 text-dark-section-foreground">
            Choose Your Leadership Pathway
          </h2>
          <p className="text-xl text-dark-section-foreground/70 font-body">
            Whether you need to align your identity or your operations, there is a clear path forward.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Identity Pathway */}
          <motion.div
            variants={cardVariants}
            initial="rest"
            whileHover="hover"
            className="rounded-2xl border border-dark-section-foreground/10 bg-card/5 backdrop-blur-sm p-6 sm:p-8 md:p-10 space-y-6 hover:border-secondary/40 transition-colors duration-300 overflow-hidden cursor-pointer"
          >
            <motion.div variants={iconVariants} className="w-14 h-14 rounded-full bg-secondary/20 flex items-center justify-center">
              <Heart className="w-7 h-7 text-secondary" />
            </motion.div>
            <h3 className="font-heading text-2xl md:text-3xl font-bold text-dark-section-foreground">
              Lead with Identity and Calling
            </h3>
            <p className="text-dark-section-foreground/70 font-body text-lg leading-relaxed">
              For faith driven leaders and Greek Life members seeking clarity between faith, culture, and purpose. Discover how your identity fuels your leadership.
            </p>
            <Link to="/sacred-greeks">
              <MotionButton
                size="lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold mt-2 group/btn"
              >
                Enter the Sacred Greeks Experience
                <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover/btn:translate-x-1" />
              </MotionButton>
            </Link>
          </motion.div>

          {/* Systems Pathway */}
          <motion.div
            variants={cardVariants}
            initial="rest"
            whileHover="hover"
            className="rounded-2xl border border-dark-section-foreground/10 bg-card/5 backdrop-blur-sm p-6 sm:p-8 md:p-10 space-y-6 hover:border-accent/40 transition-colors duration-300 overflow-hidden cursor-pointer"
          >
            <motion.div variants={iconVariants} className="w-14 h-14 rounded-full bg-accent/20 flex items-center justify-center">
              <Shield className="w-7 h-7 text-accent" />
            </motion.div>
            <h3 className="font-heading text-2xl md:text-3xl font-bold text-dark-section-foreground">
              Lead with Systems and Sustainability
            </h3>
            <p className="text-dark-section-foreground/70 font-body text-lg leading-relaxed">
              For agency owners and executives who need compliant, scalable, and profitable operations. Build systems that protect what you have built.
            </p>
            <Link to="/focused-driven-compliance">
              <MotionButton
                size="lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold mt-2 group/btn"
              >
                Explore FocusOS and Compliance Consulting
                <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover/btn:translate-x-1" />
              </MotionButton>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Pathways;
