import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const CTA = () => {
  return (
    <section className="py-24 relative overflow-hidden bg-dark-section">
      <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <h2 className="font-heading text-4xl md:text-5xl font-bold text-dark-section-foreground">
            Your next step toward clarity starts here
          </h2>
          <p className="text-xl text-dark-section-foreground/80 max-w-2xl mx-auto leading-relaxed font-body">
            Whether you need to align your identity or strengthen your operations, Dr. Lyman's ecosystem has a pathway designed for you.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            <Link to="/sacred-greeks">
              <Button 
                size="lg"
                className="bg-secondary hover:bg-secondary/90 text-secondary-foreground shadow-xl hover:shadow-2xl transition-all duration-300 font-semibold px-8 hover:scale-105 group"
              >
                I need identity and faith clarity
                <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </Link>
            <Link to="/focused-driven-compliance">
              <Button 
                size="lg"
                className="bg-accent hover:bg-accent/90 text-accent-foreground shadow-xl hover:shadow-2xl transition-all duration-300 font-semibold px-8 hover:scale-105 group"
              >
                I need systems and compliance support
                <ArrowRight className="ml-2 w-5 h-5 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>
          
          <p className="text-sm mt-8 text-dark-section-foreground/60 font-body">
            One leader. One philosophy. Two clear pathways to lasting impact.
          </p>
        </div>
      </div>
    </section>
  );
};

export default CTA;
