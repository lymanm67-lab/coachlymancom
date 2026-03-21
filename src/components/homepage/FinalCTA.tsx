import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, buttonSpring } from "@/lib/motion";
import heroBackground from "@/assets/hero-background.jpg";

const MotionButton = motion.create(Button);

const FinalCTA = () => (
  <section className="py-16 md:py-24 relative overflow-hidden" aria-label="Final call to action">
    <div className="absolute inset-0">
      <img src={heroBackground} alt="" className="w-full h-full object-cover" loading="lazy" aria-hidden="true" width={1920} height={1080} />
    </div>
    <div className="absolute inset-0 bg-gradient-to-b from-[hsl(225,30%,10%,0.92)] via-[hsl(225,30%,12%,0.88)] to-[hsl(225,30%,10%,0.95)]" />

    <div className="container mx-auto px-4 relative z-10">
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="max-w-2xl mx-auto text-center space-y-6"
      >
        <motion.h2
          variants={fadeUp}
          className="font-heading text-3xl md:text-4xl font-bold text-dark-section-foreground leading-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
        >
          It Is Time to Lead with Clarity and Confidence
        </motion.h2>
        <motion.p variants={fadeUp} className="font-body text-dark-section-foreground/75 text-base md:text-lg max-w-xl mx-auto">
          You do not have to keep guessing, reacting, or carrying the weight alone. You can build a business that is structured, compliant, and aligned with your purpose.
        </motion.p>

        <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3 justify-center pt-2 max-w-md mx-auto">
          <Link to="/booking" className="flex-1">
            <MotionButton
              size="lg"
              {...buttonSpring}
              className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-base px-6 py-6 w-full shadow-xl group"
            >
              <Calendar className="mr-2 w-5 h-5" />
              Book Your Consultation
              <ArrowRight className="ml-2 w-5 h-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
            </MotionButton>
          </Link>
          <Link to="/resources" className="flex-1">
            <Button
              size="lg"
              variant="outline"
              className="border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10 font-semibold text-base px-6 py-6 w-full"
            >
              Start With a Free Resource
            </Button>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  </section>
);

export default FinalCTA;
