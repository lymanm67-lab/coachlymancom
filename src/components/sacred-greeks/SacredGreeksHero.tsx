import { Button } from "@/components/ui/button";
import { Heart, Smartphone, Calendar, ArrowRight, CheckCircle, Zap } from "lucide-react";
import { motion } from "framer-motion";
import heroCoach from "@/assets/hero-coach.jpg";

const stats = [
  { value: "9+", label: "Greek Orgs" },
  { value: "50+", label: "Myths Debunked" },
  { value: "Free", label: "Forever" },
];

const SacredGreeksHero = () => (
  <section className="relative min-h-[90vh] flex items-center overflow-hidden">
    {/* Background image */}
    <div className="absolute inset-0">
      <img
        src={heroCoach}
        alt=""
        className="w-full h-full object-cover"
        fetchPriority="high"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-foreground via-foreground/90 to-foreground/50" />
      <div className="absolute inset-0 bg-gradient-to-t from-foreground via-transparent to-foreground/30" />
    </div>

    {/* Decorative angular accent */}
    <div className="absolute bottom-0 left-0 w-full h-32 bg-background clip-diagonal-top" />

    <div className="container mx-auto px-4 relative z-10 py-24">
      <div className="grid lg:grid-cols-5 gap-12 items-center">
        {/* Left content — 3 cols */}
        <motion.div
          className="lg:col-span-3"
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/20 border border-secondary/30 text-secondary text-sm font-semibold mb-6">
            <Heart className="w-4 h-4" />
            Trusted by Christians in 9+ Greek organizations
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight text-background">
            Clarity for{" "}
            <span className="text-gradient">Christian Greeks</span>
          </h1>

          <p className="text-lg md:text-xl text-background/80 mb-4 leading-relaxed max-w-xl">
            Daily devotionals and guided reflection, grounded in{" "}
            <strong className="text-secondary">P.R.O.O.F.</strong>, built for Greek life realities.
          </p>

          <p className="text-base text-background/50 mb-10 max-w-xl flex items-center gap-2">
            <Zap className="w-4 h-4 text-energy" />
            Web app — no download required. Works instantly in your browser.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-10">
            <a href="https://www.sacredgreekslife.com" target="_blank" rel="noopener noreferrer">
              <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground text-lg px-8 py-6 w-full shadow-[var(--shadow-glow)]">
                <Smartphone className="w-5 h-5 mr-2" />
                Start Free on SacredGreeksLife
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </a>
            <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="outline" className="border-background/30 text-background hover:bg-background/10 text-lg px-8 py-6 w-full">
                <Calendar className="w-5 h-5 mr-2" />
                Schedule Consultation
              </Button>
            </a>
          </div>

          <div className="flex flex-wrap gap-6">
            {["Faith-First", "Free Forever", "Daily Growth"].map((feature) => (
              <span key={feature} className="flex items-center gap-1.5 text-sm text-background/60">
                <CheckCircle className="w-4 h-4 text-energy" /> {feature}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Right stats — 2 cols */}
        <motion.div
          className="lg:col-span-2 hidden lg:flex flex-col gap-6"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
        >
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              className="bg-background/10 backdrop-blur-md border border-background/20 rounded-2xl p-6 text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.15 }}
              whileHover={{ scale: 1.05, backgroundColor: "hsl(28 75% 45% / 0.15)" }}
            >
              <div className="text-4xl font-bold text-gradient mb-1">{stat.value}</div>
              <div className="text-sm text-background/60 font-medium">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  </section>
);

export default SacredGreeksHero;
