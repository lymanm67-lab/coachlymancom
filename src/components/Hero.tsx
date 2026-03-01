import { Button } from "@/components/ui/button";
import { ArrowRight, Zap, Users, Award } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const stats = [
  { value: "20+", label: "Years Experience", icon: Award },
  { value: "500+", label: "Leaders Coached", icon: Users },
  { value: "9+", label: "Organizations", icon: Zap },
];

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-[hsl(220,25%,6%)]">
      {/* Animated gradient blobs */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            x: [0, 80, -40, 0],
            y: [0, -60, 40, 0],
            scale: [1, 1.2, 0.9, 1],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] max-w-[700px] max-h-[700px] rounded-full bg-primary/20 blur-[120px]"
        />
        <motion.div
          animate={{
            x: [0, -60, 50, 0],
            y: [0, 50, -30, 0],
            scale: [1, 0.85, 1.15, 1],
          }}
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[-5%] right-[-5%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] rounded-full bg-secondary/15 blur-[100px]"
        />
        <motion.div
          animate={{
            x: [0, 40, -30, 0],
            y: [0, -40, 60, 0],
            scale: [1, 1.1, 0.95, 1],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[40%] right-[20%] w-[35vw] h-[35vw] max-w-[450px] max-h-[450px] rounded-full bg-[hsl(var(--energy))]/10 blur-[100px]"
        />
        {/* Subtle noise texture */}
        <div className="absolute inset-0 noise-overlay opacity-[0.03]" />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `linear-gradient(hsl(30,15%,95%/0.1) 1px, transparent 1px), linear-gradient(90deg, hsl(30,15%,95%/0.1) 1px, transparent 1px)`,
            backgroundSize: "60px 60px",
          }}
        />
      </div>

      <div className="container mx-auto px-4 py-20 pt-28 lg:pt-20 relative z-10">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary/10 border border-primary/20 backdrop-blur-sm"
          >
            <Zap className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold tracking-wide font-body text-[hsl(30,15%,95%/0.9)]">
              The Focused Driven Leadership Ecosystem
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="font-heading text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black leading-[1.05] text-[hsl(30,15%,97%)]"
          >
            Lead with{" "}
            <span className="text-gradient">Clarity.</span>
            <br />
            Lead with{" "}
            <span className="text-gradient">Impact.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="font-body text-lg md:text-xl leading-relaxed text-[hsl(30,15%,95%/0.7)] max-w-2xl mx-auto"
          >
            Dr. Lyman Montgomery helps mission-driven leaders align their faith,
            identity, and purpose while building compliant, scalable organizations.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 pt-2 justify-center"
          >
            <Link to="/sacred-greeks">
              <Button
                size="lg"
                className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold text-base px-8 py-7 w-full sm:w-auto transition-all duration-300 hover:scale-105 hover:shadow-[0_20px_40px_-12px_hsl(18,85%,52%/0.4)] group"
              >
                Explore Faith & Identity
                <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link to="/focused-driven-compliance">
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-[hsl(30,15%,95%/0.25)] text-[hsl(30,15%,95%)] hover:bg-[hsl(30,15%,95%/0.08)] hover:border-primary font-bold text-base px-8 py-7 w-full sm:w-auto transition-all duration-300 hover:scale-105 group"
              >
                Compliance Solutions
                <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.65 }}
            className="flex flex-wrap justify-center gap-6 sm:gap-10 pt-6 border-t border-[hsl(30,15%,95%/0.08)] mt-4"
          >
            {stats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xl sm:text-2xl font-black text-[hsl(30,15%,97%)] font-body">
                      {stat.value}
                    </p>
                    <p className="text-[10px] sm:text-xs text-[hsl(30,15%,95%/0.5)] font-body uppercase tracking-wider">
                      {stat.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

export default Hero;
