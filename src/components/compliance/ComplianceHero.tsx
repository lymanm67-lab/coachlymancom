import { Button } from "@/components/ui/button";
import { Shield, Calendar } from "lucide-react";
import teamCoaching from "@/assets/team-coaching.jpg";

const ComplianceHero = () => (
  <section className="relative pt-24 lg:pt-8 pb-20 overflow-hidden">
    <div className="absolute inset-0">
      <img src={teamCoaching} alt="" className="w-full h-full object-cover" fetchPriority="high" aria-hidden="true" width={1920} height={1080} />
      <div className="absolute inset-0 bg-gradient-to-r from-background via-background/95 to-background/70" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/60" />
    </div>
    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-4xl mx-auto text-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center mx-auto mb-6">
          <Shield className="w-8 h-8 text-accent-foreground" />
        </div>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
          FocusOS and Compliance Consulting
        </h1>
        <p className="text-xl md:text-2xl text-accent font-medium mb-4">
          Structure, Compliance, and Sustainable Wealth
        </p>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
          For agency owners, HR professionals, and organizational leaders who want to 
          protect their license and their people. Build clear policies, simple systems, 
          and staff who know what to do.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
            <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground w-full">
              <Calendar className="w-5 h-5 mr-2" />
              Schedule Consultation
            </Button>
          </a>
          <a href="https://www.focusosapp.com" target="_blank" rel="noopener noreferrer">
            <Button size="lg" variant="outline" className="w-full">
              FocusOS App
            </Button>
          </a>
        </div>
      </div>
    </div>
  </section>
);

export default ComplianceHero;
