import { Button } from "@/components/ui/button";
import { Calendar, Heart, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import pathwaySystems from "@/assets/pathway-systems.jpg";

const ComplianceCTA = () => (
  <>
    {/* Ecosystem Cross-Reference */}
    <section className="py-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-muted/50 to-energy/5" />
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          className="max-w-4xl mx-auto text-center space-y-6"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-energy mb-2">
            The Bigger Picture
          </span>
          <h3 className="font-heading text-2xl md:text-4xl font-bold">
            FocusOS is one part of a larger leadership ecosystem
          </h3>
          <p className="text-muted-foreground font-body text-lg max-w-2xl mx-auto leading-relaxed">
            FocusOS builds the structure that sustains the leader's mission. Need identity and faith integration? Explore Sacred Greeks.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link to="/sacred-greeks">
              <Button variant="outline" size="lg" className="w-full sm:w-auto border-2 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all">
                <Heart className="w-5 h-5 mr-2" />
                Explore Sacred Greeks
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link to="/">
              <Button variant="ghost" size="lg" className="w-full sm:w-auto text-secondary hover:text-secondary">
                View the Full Ecosystem
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>

    {/* CTA with background image */}
    <section className="relative py-28 overflow-hidden">
      <div className="absolute inset-0">
        <img src={pathwaySystems} alt="" className="w-full h-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-foreground/90" />
      </div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-background">
            Protect Your License. Protect Your People.
          </h2>
          <p className="text-xl text-background/70 mb-10 max-w-2xl mx-auto">
            Get the compliance support you need to stay open and serve longer.
          </p>
          <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
            <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground text-lg px-8 py-6 shadow-[var(--shadow-glow)]">
              <Calendar className="w-5 h-5 mr-2" />
              Schedule Your Consultation
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </a>
        </motion.div>
      </div>
    </section>
  </>
);

export default ComplianceCTA;
