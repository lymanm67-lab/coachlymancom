import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import heroImage from "@/assets/hero-background.jpg";
import MagneticButton from "@/components/MagneticButton";

const CALENDLY_URL = "https://calendly.com/coachlyman";

const Hero = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  const openCalendly = () => window.open(CALENDLY_URL, "_blank", "noopener,noreferrer");

  return (
    <section ref={sectionRef} className="relative min-h-screen flex items-end overflow-hidden">
      {/* Parallax Background */}
      <motion.div className="absolute inset-0 -top-[10%] -bottom-[10%]" style={{ y: bgY }}>
        <img
          src={heroImage}
          alt="Dr. Lyman Montgomery helping leaders achieve clarity"
          className="w-full h-full object-cover"
          loading="eager"
          fetchPriority="high"
        />
      </motion.div>

      {/* Warm dark overlay — heavier at bottom for text legibility */}
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(30,10%,6%)] via-[hsl(30,8%,10%/0.65)] to-[hsl(30,5%,15%/0.15)]" />
      <div className="absolute inset-0 bg-gradient-to-r from-[hsl(30,8%,8%/0.6)] to-transparent" />

      {/* Bottom-aligned content */}
      <motion.div style={{ y: textY, opacity }} className="container mx-auto px-4 pb-20 pt-48 relative z-10">
        <div className="max-w-3xl space-y-6">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-display-xl text-primary-foreground leading-[1.1] font-heading"
          >
            Clarity for your calling,{" "}
            <br className="hidden sm:block" />
            your agency, and your{" "}
            <br className="hidden sm:block" />
            influence
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="text-lg md:text-xl leading-relaxed text-primary-foreground/80 max-w-2xl"
          >
            I help faith driven leaders stay compliant, protect what they built, and live fully aligned with their values, so they can lead with peace instead of pressure.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 pt-4"
          >
            <MagneticButton>
              <Button
                size="lg"
                onClick={openCalendly}
                className="btn-premium font-semibold text-base px-8 py-6 w-full sm:w-auto group"
              >
                Book a Clarity Call
                <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </MagneticButton>
            <MagneticButton>
              <Link to="/focus-driven-coaching">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-primary-foreground/25 text-primary-foreground hover:bg-primary-foreground/10 font-semibold text-base px-8 py-6 w-full sm:w-auto backdrop-blur-sm group"
                >
                  Explore Coaching and Consulting
                  <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </MagneticButton>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;
