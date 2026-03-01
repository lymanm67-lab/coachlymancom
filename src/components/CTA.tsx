import { Button } from "@/components/ui/button";
import { ArrowRight, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import heroBackground from "@/assets/hero-background.jpg";

const MotionButton = motion.create(Button);

const CTA = () => {
  return (
    <section className="relative py-32 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <img 
          src={heroBackground} 
          alt="" 
          className="w-full h-full object-cover"
          loading="lazy"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-[hsl(220,25%,8%/0.92)]" />
      </div>

      {/* Accent glows */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-primary/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[100px] pointer-events-none" />
      
      {/* Diagonal edges */}
      <div className="absolute top-0 left-0 right-0 h-20 bg-background" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 0%, 0 100%)' }} />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary/15 border border-primary/25 text-primary mx-auto"
          >
            <Zap className="w-4 h-4" />
            <span className="text-sm font-bold font-body uppercase tracking-wider">Take the Next Step</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-[hsl(30,15%,95%)]"
          >
            Your next step toward clarity
            <span className="block text-gradient">starts here</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl text-[hsl(30,15%,95%/0.7)] max-w-2xl mx-auto leading-relaxed font-body"
          >
            Whether you need to align your identity or strengthen your operations, Dr. Lyman's ecosystem has a pathway designed for you.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4"
          >
            <Link to="/sacred-greeks">
              <MotionButton 
                size="lg"
                whileHover={{ scale: 1.06, boxShadow: "0 25px 50px -12px hsl(18 85% 52% / 0.4)" }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className="bg-secondary hover:bg-secondary/90 text-secondary-foreground shadow-xl font-bold px-10 py-7 text-base group"
              >
                I need identity & faith clarity
                <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </MotionButton>
            </Link>
            <Link to="/focused-driven-compliance">
              <MotionButton 
                size="lg"
                whileHover={{ scale: 1.06, boxShadow: "0 25px 50px -12px hsl(28 75% 45% / 0.4)" }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-xl font-bold px-10 py-7 text-base group"
              >
                I need systems & compliance
                <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </MotionButton>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
