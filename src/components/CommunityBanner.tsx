import { ArrowRight, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";

const CommunityBanner = () => (
  <section className="py-20 bg-dark-section relative overflow-hidden" aria-label="Join the Leadership Network">
    <div className="absolute top-0 right-0 w-96 h-96 bg-accent/[0.08] rounded-full blur-[100px]" />
    <div className="absolute bottom-0 left-0 w-80 h-80 bg-secondary/[0.06] rounded-full blur-[80px]" />

    <div className="container mx-auto px-4 relative z-10">
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        className="max-w-4xl mx-auto text-center space-y-6"
      >
        <motion.div variants={fadeUp} className="inline-flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-1.5 mx-auto">
          <Users className="w-4 h-4 text-accent" />
          <span className="text-xs font-semibold text-accent font-body tracking-wide uppercase">Free to Join</span>
        </motion.div>

        <motion.h2 variants={fadeUp} className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-dark-section-foreground leading-tight">
          Join the{" "}
          <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">
            Leadership Network
          </span>
        </motion.h2>

        <motion.p variants={fadeUp} className="font-body text-lg text-dark-section-foreground/60 max-w-2xl mx-auto leading-relaxed">
          Free courses, live events, community spaces, and personalized coaching pathways — built for leaders who refuse to settle.
        </motion.p>

        <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link to="/join">
            <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2 px-8 shadow-lg">
              Join Free Now
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link to="/quizzes">
            <Button size="lg" variant="outline" className="border-dark-section-foreground/20 text-dark-section-foreground hover:bg-dark-section-foreground/10 font-semibold gap-2 px-8">
              Find Your Pathway
            </Button>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  </section>
);

export default CommunityBanner;
