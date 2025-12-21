import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar } from "lucide-react";

const CALENDLY_URL = "https://calendly.com/coachlyman";

const CTA = () => {
  const openCalendly = () => {
    window.open(CALENDLY_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <section className="py-24 relative overflow-hidden bg-dark-section">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-heading text-4xl md:text-5xl font-bold mb-6 text-dark-section-foreground">
            Your Growth Journey Starts Here
          </h2>
          <p className="text-xl mb-8 text-dark-section-foreground/80 max-w-2xl mx-auto leading-relaxed font-body">
            From the Sacred Greeks Movement to Focused Compliance Advisors and Focused Driven Lifestyle Coaching, every path leads to one purpose: alignment in life and leadership.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              onClick={openCalendly}
              size="lg"
              className="bg-secondary hover:bg-secondary/90 text-secondary-foreground shadow-xl hover:shadow-2xl transition-all group font-semibold px-8"
            >
              <Calendar className="mr-2 w-5 h-5" />
              Book a Clarity Call
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
          
          <p className="text-sm mt-8 text-dark-section-foreground/60 font-body">
            Focus is freedom. Structure and spirit belong together.
          </p>
        </div>
      </div>
    </section>
  );
};

export default CTA;