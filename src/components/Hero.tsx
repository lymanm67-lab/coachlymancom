import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import heroImage from "@/assets/hero-background.jpg";
import MagneticButton from "@/components/MagneticButton";

const Hero = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section ref={sectionRef} className="relative min-h-screen flex items-center overflow-hidden">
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
      {/* Static overlays that always cover the viewport */}
      <div className="absolute inset-0 bg-gradient-to-r from-[hsl(220,15%,2%)] via-[hsl(220,15%,4%/0.95)] to-[hsl(220,15%,6%/0.7)]" />
      <div className="absolute inset-0 bg-[hsl(220,15%,3%/0.45)]" />

      <motion.div style={{ y: textY, opacity }} className="container mx-auto px-4 py-32 relative z-10">
        <div className="max-w-3xl space-y-8">
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-[hsl(220,15%,8%/0.85)] backdrop-blur-md border border-primary-foreground/15 rounded-full px-5 py-2 text-sm font-medium text-primary-foreground"
          >
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            The Focused Driven Leadership Ecosystem
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-6xl lg:text-display-xl text-primary-foreground leading-[1.05]"
          >
            Lead with Clarity.{" "}
            <span className="text-gradient">Lead with Impact.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl leading-relaxed text-primary-foreground/75 max-w-2xl"
          >
            Dr. Lyman Montgomery helps mission-driven leaders align faith, identity, and purpose while building compliant, scalable, and sustainable organizations.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
            className="flex flex-col sm:flex-row gap-4 pt-2"
          >
            <MagneticButton>
              <Link to="/sacred-greeks">
                <Button
                  size="lg"
                  className="btn-premium font-semibold text-base px-8 py-6 w-full sm:w-auto group"
                >
                  Explore Faith & Identity
                  <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </MagneticButton>
            <MagneticButton>
              <Link to="/focused-driven-compliance">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 font-semibold text-base px-8 py-6 w-full sm:w-auto backdrop-blur-sm group"
                >
                  Compliance Solutions
                  <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </MagneticButton>
            <MagneticButton>
              <Link to="/focus-driven-coaching">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-accent/40 text-primary-foreground hover:bg-accent/10 font-semibold text-base px-8 py-6 w-full sm:w-auto backdrop-blur-sm group"
                >
                  Not Sure? Start Here
                  <ArrowRight className="ml-2 w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </MagneticButton>
          </motion.div>

          {/* Trust bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="flex flex-wrap gap-x-8 gap-y-2 pt-6 text-sm text-primary-foreground font-medium"
          >
            {["20+ Years Experience", "Published Author", "PhD Leadership"].map((item) => (
              <span key={item} className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-accent" />
                {item}
              </span>
            ))}
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;
