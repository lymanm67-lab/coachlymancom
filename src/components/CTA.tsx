import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import heroBackground from "@/assets/hero-background.jpg";

const MotionButton = motion.create(Button);

const CTA = () => {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <img 
          src={heroBackground} 
          alt="" 
          className="w-full h-full object-cover"
          loading="lazy"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-foreground/85" />
      </div>

      <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="font-heading text-4xl md:text-5xl font-bold text-background"
          >
            Your next step toward clarity starts here
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-xl text-background/80 max-w-2xl mx-auto leading-relaxed font-body"
          >
            Whether you need to align your identity or strengthen your operations, Dr. Lyman's ecosystem has a pathway designed for you.
          </motion.p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            <Link to="/sacred-greeks">
              <MotionButton 
                size="lg"
                whileHover={{ scale: 1.06, boxShadow: "0 20px 40px -12px hsla(var(--secondary) / 0.4)" }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className="bg-secondary hover:bg-secondary/90 text-secondary-foreground shadow-xl font-semibold px-8 group"
              >
                I need identity and faith clarity
                <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </MotionButton>
            </Link>
            <Link to="/focused-driven-compliance">
              <MotionButton 
                size="lg"
                whileHover={{ scale: 1.06, boxShadow: "0 20px 40px -12px hsla(var(--accent) / 0.4)" }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className="bg-accent hover:bg-accent/90 text-accent-foreground shadow-xl font-semibold px-8 group"
              >
                I need systems and compliance support
                <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </MotionButton>
            </Link>
          </div>
          
          <p className="text-sm mt-8 text-background/60 font-body">
            One leader. One philosophy. Two clear pathways to lasting impact.
          </p>
        </div>
      </div>
    </section>
  );
};

export default CTA;