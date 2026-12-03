import { Button } from "@/components/ui/button";
import { Calendar, Heart, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import pathwaySystems from "@/assets/pathway-systems.jpg";

const ComplianceCTA = () => (
  <>
    {/* Ecosystem Cross-Reference — light */}
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center space-y-6"
        >
          <motion.h3 variants={fadeUp} className="font-heading text-2xl md:text-3xl font-bold">
            Part of a Larger Leadership Ecosystem
          </motion.h3>
          <motion.p variants={fadeUp} className="text-muted-foreground font-body text-lg max-w-2xl mx-auto">
            FocusOS builds the structure. Sacred Greeks builds the identity. Together, they build the leader.
          </motion.p>
          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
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
          </motion.div>
        </motion.div>
      </div>
    </section>

    {/* Final CTA with visible background image */}
    <section className="relative py-28 overflow-hidden">
      <div className="absolute inset-0">
        <img
          src={pathwaySystems}
          alt=""
          className="w-full h-full object-cover"
          loading="lazy"
          aria-hidden="true"
          width={1920}
          height={1080}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(225,30%,10%)]/95 via-[hsl(225,25%,14%)]/92 to-[hsl(225,30%,10%)]/88" />
      </div>
      <div className="container mx-auto px-4 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="font-heading text-3xl md:text-5xl font-bold mb-4 text-dark-section-foreground">
            Protect Your License. Protect Your People.
          </h2>
          <p className="text-xl text-dark-section-foreground/70 mb-8 max-w-2xl mx-auto font-body">
            Get the compliance support you need to stay open and serve longer.
          </p>
          <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer">
            <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground text-lg px-8 py-6">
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
