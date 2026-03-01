import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import heroBackground from "@/assets/hero-background.jpg";

const MotionButton = motion.create(Button);

const CTA = () => {
  return (
    <section className="py-32 relative overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0">
        <img src={heroBackground} alt="" className="w-full h-full object-cover" loading="lazy" aria-hidden="true" />
        <div className="absolute inset-0 bg-foreground/85" />
      </div>

      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/8 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          {/* Left — editorial text */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="w-12 h-1 bg-accent mb-8 rounded-full" />
            <h2 className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold text-background leading-tight mb-6">
              Your next step toward clarity starts here
            </h2>
            <p className="text-xl text-background/70 leading-relaxed font-body">
              Whether you need to align your identity or strengthen your operations, Dr. Lyman's ecosystem has a pathway designed for you.
            </p>
          </motion.div>

          {/* Right — stacked CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="space-y-4"
          >
            <Link to="/sacred-greeks" className="block">
              <MotionButton
                size="lg"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground shadow-xl font-semibold px-8 py-7 text-lg group justify-between"
              >
                I need identity & faith clarity
                <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </MotionButton>
            </Link>
            <Link to="/focused-driven-compliance" className="block">
              <MotionButton
                size="lg"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className="w-full bg-accent hover:bg-accent/90 text-accent-foreground shadow-xl font-semibold px-8 py-7 text-lg group justify-between"
              >
                I need systems & compliance support
                <ArrowRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </MotionButton>
            </Link>
            <p className="text-sm text-center text-background/40 font-body pt-4">
              One leader. One philosophy. Two clear pathways to lasting impact.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
