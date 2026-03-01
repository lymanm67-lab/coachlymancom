import { Button } from "@/components/ui/button";
import { ArrowRight, Play, Zap, Users, Award } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import heroImage from "@/assets/hero-background.jpg";
import drLymanHeadshot from "@/assets/dr-lyman-headshot.png";

const stats = [
  { value: "20+", label: "Years Experience", icon: Award },
  { value: "500+", label: "Leaders Coached", icon: Users },
  { value: "9+", label: "Organizations", icon: Zap },
];

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <img 
          src={heroImage} 
          alt="Dr. Lyman Montgomery helping leaders achieve clarity" 
          className="w-full h-full object-cover scale-105"
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[hsl(220,25%,8%)] via-[hsl(220,25%,8%/0.92)] to-[hsl(220,25%,8%/0.6)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[hsl(220,25%,8%)] via-transparent to-[hsl(220,25%,8%/0.3)]" />
      </div>

      {/* Accent glow */}
      <div className="absolute top-1/4 right-1/4 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="container mx-auto px-4 py-20 pt-28 lg:pt-20 relative z-10">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Left content */}
          <div className="lg:col-span-7 space-y-8">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/15 border border-primary/25 text-primary-foreground/90"
            >
              <Zap className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold tracking-wide font-body">The Focused Driven Leadership Ecosystem</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-heading text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-[1.05] text-[hsl(30,15%,95%)]"
            >
              Lead with
              <span className="block text-gradient">Clarity.</span>
              Lead with
              <span className="block text-gradient">Impact.</span>
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="font-body text-lg md:text-xl leading-relaxed text-[hsl(30,15%,95%/0.75)] max-w-xl"
            >
              Dr. Lyman Montgomery helps mission-driven leaders align their faith, identity, and purpose while building compliant, scalable organizations.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="flex flex-col sm:flex-row gap-4 pt-2"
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
                  className="border-2 border-[hsl(30,15%,95%/0.3)] text-[hsl(30,15%,95%)] hover:bg-[hsl(30,15%,95%/0.1)] hover:border-primary font-bold text-base px-8 py-7 w-full sm:w-auto transition-all duration-300 hover:scale-105 group"
                >
                  Compliance Solutions
                  <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
                </Button>
              </Link>
            </motion.div>

            {/* Stats strip */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="flex flex-wrap gap-4 sm:gap-8 pt-4"
            >
              {stats.map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xl sm:text-2xl font-black text-[hsl(30,15%,95%)] font-body">{stat.value}</p>
                      <p className="text-[10px] sm:text-xs text-[hsl(30,15%,95%/0.5)] font-body uppercase tracking-wider">{stat.label}</p>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </div>

          {/* Right — floating headshot */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, x: 40 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="lg:col-span-5 hidden lg:flex justify-center"
          >
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-br from-primary/30 to-secondary/20 rounded-3xl blur-2xl" />
              <div className="relative border-gradient rounded-2xl overflow-hidden">
                <img
                  src={drLymanHeadshot}
                  alt="Dr. Lyman A. Montgomery"
                  className="w-80 h-auto object-cover rounded-2xl"
                />
              </div>
              {/* Floating badge */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -bottom-4 -left-8 bg-card/95 backdrop-blur-sm rounded-xl p-4 shadow-[var(--shadow-dramatic)] border border-border"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-secondary/15 flex items-center justify-center">
                    <Play className="w-5 h-5 text-secondary ml-0.5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold font-body">Watch Intro</p>
                    <p className="text-xs text-muted-foreground font-body">2 min overview</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom edge */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
};

export default Hero;
