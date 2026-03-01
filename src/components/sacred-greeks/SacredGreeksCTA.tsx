import { Button } from "@/components/ui/button";
import { Smartphone, Calendar, ArrowRight, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import heroBackground from "@/assets/hero-background.jpg";

const SacredGreeksCTA = () => (
  <>
    {/* Ecosystem Cross-Reference */}
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h3 className="font-heading text-2xl md:text-3xl font-bold">
            Sacred Greeks is one part of a larger leadership ecosystem
          </h3>
          <p className="text-muted-foreground font-body text-lg max-w-2xl mx-auto">
            Sacred Greeks shapes the heart of the leader. Need systems, compliance, or operational support? Explore the other pathways Dr. Lyman has built for you.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
            <Link to="/focused-driven-compliance">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                <Shield className="w-5 h-5 mr-2" />
                Explore FocusOS and Compliance
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link to="/">
              <Button variant="ghost" size="lg" className="w-full sm:w-auto text-accent">
                View the Full Ecosystem
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>

    {/* Final CTA with background image */}
    <section className="relative py-24 overflow-hidden">
      <div className="absolute inset-0">
        <img src={heroBackground} alt="" className="w-full h-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-foreground/85" />
      </div>
      <div className="container mx-auto px-4 text-center relative z-10">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-background">
            Find Peace, Not Pressure
          </h2>
          <p className="text-xl text-background/80 mb-4 max-w-2xl mx-auto">
            Join the movement proving that faith and culture can coexist with integrity.
          </p>
          <p className="text-background/60 mb-10">
            Free forever. No download needed. Start in your browser right now.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="https://www.sacredgreekslife.com" target="_blank" rel="noopener noreferrer">
              <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground text-lg px-8 py-6">
                <Smartphone className="w-5 h-5 mr-2" />
                Start Free on SacredGreeksLife
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </a>
            <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="outline" className="border-background/30 text-background hover:bg-background/10 text-lg px-8 py-6">
                <Calendar className="w-5 h-5 mr-2" />
                Talk to Dr. Lyman
              </Button>
            </a>
          </div>
        </div>
      </div>
    </section>
  </>
);

export default SacredGreeksCTA;
