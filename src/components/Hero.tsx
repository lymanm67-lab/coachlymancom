import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import heroImage from "@/assets/hero-background.jpg";

const CALENDLY_URL = "https://calendly.com/coachlyman";

const Hero = () => {
  const openCalendly = () => {
    window.open(CALENDLY_URL, "_blank", "noopener,noreferrer");
  };

  const scrollToServices = () => {
    const element = document.getElementById("what-we-do");
    element?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Background image */}
      <div className="absolute inset-0">
        <img 
          src={heroImage} 
          alt="Dr. Lyman Montgomery coaching leaders" 
          className="w-full h-full object-cover"
        />
        {/* Dark gradient overlay from left side */}
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/60 to-transparent" />
      </div>
      
      <div className="container mx-auto px-4 py-20 relative z-10">
        <div className="max-w-2xl text-left space-y-6 animate-fade-in">
          <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-background">
            Clarity for your calling, your agency, and your influence
          </h1>
          
          <p className="font-body text-lg md:text-xl leading-relaxed text-background/90 max-w-xl">
            I help faith driven leaders stay compliant, protect what they built, and live fully aligned with their values, so they can lead with peace instead of pressure.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Button 
              onClick={openCalendly}
              size="lg" 
              className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold text-base px-6 py-6"
            >
              Book a Clarity Call
            </Button>
            <Button 
              onClick={scrollToServices}
              size="lg"
              className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-base px-6 py-6"
            >
              Explore Coaching and Consulting
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;