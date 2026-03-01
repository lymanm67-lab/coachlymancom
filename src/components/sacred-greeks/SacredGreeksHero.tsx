import { Button } from "@/components/ui/button";
import { Heart, Smartphone, Calendar, ArrowRight, CheckCircle } from "lucide-react";
import heroCoach from "@/assets/hero-coach.jpg";

const SacredGreeksHero = () => (
  <section className="relative min-h-[85vh] flex items-center overflow-hidden">
    {/* Background image */}
    <div className="absolute inset-0">
      <img
        src={heroCoach}
        alt=""
        className="w-full h-full object-cover"
        fetchPriority="high"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/95 to-background/70" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/40" />
    </div>

    <div className="container mx-auto px-4 relative z-10 py-24">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium mb-6">
          <Heart className="w-4 h-4" />
          Trusted by Christians in 9+ Greek organizations
        </div>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
          Clarity for <span className="text-accent">Christian Greeks</span>
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground mb-4 leading-relaxed">
          Daily devotionals and guided reflection, grounded in{" "}
          <strong className="text-foreground">P.R.O.O.F.</strong>, built for Greek life realities.
        </p>
        <p className="text-base text-muted-foreground mb-10 max-w-xl">
          Web app — no download required. Works instantly in your browser on any device.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 mb-10">
          <a href="https://www.sacredgreekslife.com" target="_blank" rel="noopener noreferrer">
            <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground text-lg px-8 py-6 w-full">
              <Smartphone className="w-5 h-5 mr-2" />
              Start Free on SacredGreeksLife
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </a>
          <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
            <Button size="lg" variant="outline" className="text-lg px-8 py-6 w-full">
              <Calendar className="w-5 h-5 mr-2" />
              Schedule Consultation
            </Button>
          </a>
        </div>
        <div className="flex flex-wrap gap-6">
          {["Faith-First", "Free Forever", "Daily Growth"].map((feature) => (
            <span key={feature} className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <CheckCircle className="w-4 h-4 text-accent" /> {feature}
            </span>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksHero;
