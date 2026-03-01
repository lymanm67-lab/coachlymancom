import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import heroImage from "@/assets/hero-background.jpg";

const CALENDLY_URL = "https://calendly.com/coachlyman";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-end overflow-hidden">
      {/* Video background */}
      <div className="absolute inset-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          poster={heroImage}
          className="w-full h-full object-cover"
        >
          <source src="/hero-video.mp4" type="video/mp4" />
        </video>
        {/* Fallback image if video doesn't load */}
        <img
          src={heroImage}
          alt="Dr. Lyman Montgomery coaching faith-driven leaders"
          className="absolute inset-0 w-full h-full object-cover -z-10"
          loading="eager"
          fetchPriority="high"
        />
      </div>

      {/* Dark gradient overlay for text readability */}
      <div className="absolute inset-0 bg-gradient-to-r from-[hsl(220,20%,8%/0.78)] via-[hsl(220,20%,8%/0.55)] to-[hsl(220,20%,8%/0.15)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[hsl(220,20%,8%/0.65)] via-transparent to-[hsl(220,20%,8%/0.2)]" />

      <div className="container mx-auto px-6 pb-24 pt-40 relative z-10">
        <div className="max-w-2xl space-y-6">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="font-heading text-4xl sm:text-5xl md:text-6xl lg:text-[4rem] font-black leading-[1.05] text-[hsl(35,30%,95%)]"
          >
            Lead with <span className="text-gradient">Clarity.</span>
            <br />
            Lead with <span className="text-gradient">Impact.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45 }}
            className="font-body text-base sm:text-lg md:text-xl leading-relaxed text-[hsl(35,30%,95%)] max-w-xl"
          >
            I help faith driven leaders stay compliant, protect what they built,
            and live fully aligned with their values, so they can lead with peace
            instead of pressure.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.65 }}
            className="flex flex-col sm:flex-row gap-4 pt-2"
          >
            <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">
              <Button
                size="lg"
                className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold text-base px-8 py-7 w-full sm:w-auto transition-all duration-300 hover:scale-105 hover:shadow-[0_20px_40px_-12px_hsl(18,85%,52%/0.4)] group"
              >
                Book a Clarity Call
              </Button>
            </a>
            <Link to="/focused-driven-coaching">
              <Button
                size="lg"
                className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold text-base px-8 py-7 w-full sm:w-auto transition-all duration-300 hover:scale-105 hover:shadow-[0_20px_40px_-12px_hsl(18,85%,52%/0.4)] group"
              >
                Explore Coaching and Consulting
                <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

export default Hero;
