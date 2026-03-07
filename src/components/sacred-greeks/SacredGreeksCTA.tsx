import { Button } from "@/components/ui/button";
import { Smartphone, Calendar, ArrowRight, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import heroBackground from "@/assets/hero-background.jpg";

const SacredGreeksCTA = () => (
    <section className="relative py-32 overflow-hidden">
      <div className="absolute inset-0">
        <img src={heroBackground} alt="" className="w-full h-full object-cover" loading="lazy" aria-hidden="true" width={1920} height={1080} />
        <div className="absolute inset-0 bg-foreground/85" />
      </div>
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/8 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="w-12 h-1 bg-accent mb-8 rounded-full" />
            <h2 className="font-heading text-4xl md:text-5xl font-bold text-dark-section-foreground leading-tight mb-6">
              Equip Your Ministry Today
            </h2>
            <p className="text-xl text-dark-section-foreground/70 leading-relaxed font-body mb-2">
              Bring Dr. Lyman Montgomery to your church, campus, or conference — and give your leaders the tools to engage Greek life with truth and compassion.
            </p>
            <p className="text-dark-section-foreground/50 font-body">
              Speaking inquiries, workshop bookings, and free resources — start here.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="space-y-4"
          >
            <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer" className="block">
              <Button size="lg" className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground text-lg px-8 py-7 justify-between group">
                <span className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Book Dr. Lyman for Your Event
                </span>
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </a>
            <a href="https://www.sacredgreekslife.com" target="_blank" rel="noopener noreferrer" className="block">
              <Button size="lg" variant="outline" className="w-full border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10 text-lg px-8 py-7 justify-between group">
                <span className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5" />
                  Explore Free Resources
                </span>
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Button>
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  </>
);

export default SacredGreeksCTA;
