import { Button } from "@/components/ui/button";
import { Shield, Calendar, ArrowRight, Zap } from "lucide-react";
import { motion } from "framer-motion";
import teamCoaching from "@/assets/team-coaching.jpg";

const ComplianceHero = () => (
  <section className="relative min-h-[85vh] flex items-center overflow-hidden">
    <div className="absolute inset-0">
      <img src={teamCoaching} alt="" className="w-full h-full object-cover" fetchPriority="high" />
      <div className="absolute inset-0 bg-gradient-to-r from-foreground via-foreground/90 to-foreground/50" />
      <div className="absolute inset-0 bg-gradient-to-t from-foreground via-transparent to-foreground/30" />
    </div>
    <div className="absolute bottom-0 left-0 w-full h-32 bg-background clip-diagonal-top" />

    <div className="container mx-auto px-4 relative z-10 py-24">
      <div className="max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-energy/20 border border-energy/30 text-energy text-sm font-semibold mb-6">
            <Shield className="w-4 h-4" />
            Structure · Compliance · Sustainable Wealth
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight text-background">
            FocusOS and{" "}
            <span className="text-gradient">Compliance Consulting</span>
          </h1>

          <p className="text-lg md:text-xl text-background/70 max-w-2xl mb-8 leading-relaxed">
            For agency owners, HR professionals, and organizational leaders who want to 
            protect their license and their people. Build clear policies, simple systems, 
            and staff who know what to do.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
              <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground text-lg px-8 py-6 w-full shadow-[var(--shadow-glow)]">
                <Calendar className="w-5 h-5 mr-2" />
                Schedule Consultation
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </a>
            <a href="https://www.focusosapp.com" target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="outline" className="border-background/30 text-background hover:bg-background/10 text-lg px-8 py-6 w-full">
                <Zap className="w-5 h-5 mr-2" />
                FocusOS App
              </Button>
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  </section>
);

export default ComplianceHero;
