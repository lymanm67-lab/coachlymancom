import { Button } from "@/components/ui/button";
import { ArrowRight, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { staggerContainer, fadeUp, lineGrow, buttonSpring } from "@/lib/motion";
import heroBackground from "@/assets/hero-background.jpg";
import { useAudienceSegment } from "@/hooks/useAudienceSegment";
import { heroContent } from "@/lib/segmentContent";
import TrustBarHero from "@/components/homepage/TrustBarHero";

const MotionButton = motion.create(Button);

import PillarChooserHero from "@/components/homepage/PillarChooserHero";

const HeroBrand = () => {
  const { segment } = useAudienceSegment();
  if (!segment) return <PillarChooserHero />;
  const c = heroContent[segment];

  return (
    <section className="relative min-h-[90vh] md:min-h-screen flex items-center overflow-hidden" aria-label="Hero">
      <Helmet>
        <link rel="preload" as="image" href={heroBackground} fetchPriority="high" />
      </Helmet>
      <div className="absolute inset-0">
        {/* Video hero with image fallback */}
        <video
          autoPlay
          muted
          loop
          playsInline
          poster={heroBackground}
          className="w-full h-full object-cover scale-110"
          aria-hidden="true"
        >
          <source src="/hero-reel.mp4" type="video/mp4" />
        </video>
        <img
          src={heroBackground}
          alt="Dr. Lyman Montgomery"
          className="w-full h-full object-cover scale-110 absolute inset-0"
          fetchPriority="high"
          decoding="sync"
          width={1920}
          height={1080}
          style={{ display: "var(--hero-img-display, none)" }}
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-[hsl(225,30%,10%,0.92)] via-[hsl(225,30%,12%,0.88)] to-[hsl(225,30%,10%,0.95)]" />

      <div className="container mx-auto px-4 relative z-10 py-20 md:py-0">
        <motion.div
          variants={staggerContainer(0.12)}
          initial="hidden"
          animate="visible"
          className="max-w-3xl mx-auto text-center space-y-6"
        >
          <motion.div variants={lineGrow} className="w-16 h-1 bg-accent rounded-full mx-auto" />

          <motion.p variants={fadeUp} className="text-accent font-bold uppercase tracking-[0.2em] text-xs md:text-sm font-body">
            {c.tagline}
          </motion.p>

          <motion.h1
            variants={fadeUp}
            className="font-heading text-3xl md:text-5xl lg:text-display-lg font-bold leading-[1.08] text-dark-section-foreground drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
          >
            {c.headline}
            <span className="text-accent">{c.highlight}</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="font-body text-sm md:text-lg leading-relaxed text-dark-section-foreground/75 max-w-xl mx-auto"
            style={{ textWrap: "pretty" as any }}
          >
            {c.subtext}
          </motion.p>

          <TrustBarHero />

          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3 justify-center pt-2 max-w-md mx-auto">
            <Link to={c.primaryLink} className="flex-1">
              <MotionButton
                size="lg"
                {...buttonSpring}
                className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-base px-6 py-6 w-full shadow-xl group"
              >
                <Calendar className="mr-2 w-5 h-5" />
                {c.primaryCta}
                <ArrowRight className="ml-2 w-5 h-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </MotionButton>
            </Link>
            <Link to={c.secondaryLink} className="flex-1">
              <Button
                size="lg"
                variant="outline"
                className="border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10 font-semibold text-base px-6 py-6 w-full"
              >
                {c.secondaryCta}
              </Button>
            </Link>
          </motion.div>

          <motion.div variants={fadeUp} className="pt-2 flex flex-col sm:flex-row gap-3 items-center justify-center">
            <Link
              to="/book"
              className="inline-flex items-center gap-2 text-sm md:text-base font-semibold text-accent hover:text-accent/80 underline-offset-4 hover:underline"
            >
              <Calendar className="w-4 h-4" />
              Book a Meeting with Dr. Lyman
              <ArrowRight className="w-4 h-4" />
            </Link>
            <span className="hidden sm:inline text-dark-section-foreground/30">·</span>
            <Link
              to="/start"
              className="inline-flex items-center gap-2 text-sm md:text-base font-semibold text-dark-section-foreground/90 hover:text-accent underline-offset-4 hover:underline"
            >
              See the full path
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroBrand;
