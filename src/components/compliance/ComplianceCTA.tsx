import { Button } from "@/components/ui/button";
import { Calendar, Heart, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import pathwaySystems from "@/assets/pathway-systems.jpg";

const ComplianceCTA = () => (
  <>
    {/* Ecosystem Cross-Reference */}
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h3 className="font-heading text-2xl md:text-3xl font-bold">
            FocusOS is one part of a larger leadership ecosystem
          </h3>
          <p className="text-muted-foreground font-body text-lg max-w-2xl mx-auto">
            FocusOS builds the structure that sustains the leader's mission. Need identity and faith integration? Explore Sacred Greeks, the other side of Dr. Lyman's ecosystem.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
            <Link to="/sacred-greeks">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                <Heart className="w-5 h-5 mr-2" />
                Explore Sacred Greeks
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

    {/* CTA with background image */}
    <section className="relative py-20 overflow-hidden">
      <div className="absolute inset-0">
        <img src={pathwaySystems} alt="" className="w-full h-full object-cover" loading="lazy" aria-hidden="true" width={1920} height={1080} />
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(225,30%,12%)]/90 via-[hsl(225,25%,16%)]/85 to-[hsl(26,65%,20%)]/80" />
      </div>
      <div className="container mx-auto px-4 text-center relative z-10">
        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-dark-section-foreground">
          Protect Your License. Protect Your People.
        </h2>
        <p className="text-xl text-dark-section-foreground/80 mb-8 max-w-2xl mx-auto">
          Get the compliance support you need to stay open and serve longer.
        </p>
        <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
          <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
            <Calendar className="w-5 h-5 mr-2" />
            Schedule Your Consultation
          </Button>
        </a>
      </div>
    </section>
  </>
);

export default ComplianceCTA;
