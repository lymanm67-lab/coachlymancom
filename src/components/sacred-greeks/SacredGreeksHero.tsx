import { Button } from "@/components/ui/button";
import { Heart, Smartphone, Calendar, ArrowRight, CheckCircle } from "lucide-react";

const SacredGreeksHero = () => (
  <section className="pt-24 lg:pt-8 pb-24 bg-gradient-to-br from-primary/10 via-accent/5 to-background">
    <div className="container mx-auto px-4">
      <div className="max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium mb-6">
          <Heart className="w-4 h-4" />
          Trusted by Christians in 9+ Greek organizations
        </div>
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
          Clarity for Christian Greeks{" "}
          <span className="text-accent">Tired of Choosing</span>
        </h1>
        <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-4">
          Daily devotionals and guided reflection, grounded in{" "}
          <strong className="text-foreground">P.R.O.O.F.</strong>, built for Greek life realities.
        </p>
        <p className="text-base text-muted-foreground mb-10 max-w-2xl mx-auto">
          Web app — no download required. Works instantly in your browser on any device.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a href="https://www.sacredgreekslife.com" target="_blank" rel="noopener noreferrer">
            <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground w-full text-lg px-8 py-6">
              <Smartphone className="w-5 h-5 mr-2" />
              Start Free on SacredGreeksLife
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </a>
          <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
            <Button size="lg" variant="outline" className="w-full text-lg px-8 py-6">
              <Calendar className="w-5 h-5 mr-2" />
              Schedule Consultation
            </Button>
          </a>
        </div>
        <div className="flex items-center justify-center gap-6 mt-8 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-accent" /> Faith-First</span>
          <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-accent" /> Free Forever</span>
          <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-accent" /> Daily Growth</span>
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksHero;
