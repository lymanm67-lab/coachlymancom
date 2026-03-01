import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import heroImage from "@/assets/hero-background.jpg";

const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20 lg:pt-0">
      <div className="absolute inset-0">
        <img 
          src={heroImage} 
          alt="Dr. Lyman Montgomery helping leaders achieve clarity" 
          className="w-full h-full object-cover"
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/80 to-foreground/50" />
      </div>
      
      <div className="container mx-auto px-4 py-20 relative z-10">
        <div className="max-w-3xl text-left space-y-8 animate-fade-in">
          <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-background">
            Lead with Clarity. Lead with Systems. Lead with Impact.
          </h1>
          
          <p className="font-body text-lg md:text-xl leading-relaxed text-background/90 max-w-2xl">
            Dr. Lyman Montgomery helps mission driven leaders align their faith, identity, and purpose while building compliant, scalable, and sustainable organizations.
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 max-w-2xl">
            <Link to="/sacred-greeks">
              <Button 
                size="lg" 
                className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold text-sm px-4 py-6 w-full transition-all duration-300 hover:scale-105 hover:shadow-xl"
              >
                Explore Faith & Identity
                <ArrowRight className="ml-1 w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link to="/focused-driven-compliance">
              <Button 
                size="lg"
                className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-sm px-4 py-6 w-full transition-all duration-300 hover:scale-105 hover:shadow-xl"
              >
                Compliance Solutions
                <ArrowRight className="ml-1 w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link to="/quizzes">
              <Button 
                variant="outline"
                size="lg"
                className="border-background/40 text-background hover:bg-background/10 font-semibold text-sm px-4 py-6 w-full transition-all duration-300 hover:scale-105 hover:shadow-xl"
              >
                Not Sure? Take Quiz
                <ArrowRight className="ml-1 w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
