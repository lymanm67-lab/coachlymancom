import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { staggerContainer, lineGrow, buttonSpring } from "@/lib/motion";
import heroBackground from "@/assets/hero-background.jpg";
import { useIsMobile } from "@/hooks/use-mobile";

const MotionButton = motion.create(Button);

const Hero = () => {
  const sectionRef = useRef<HTMLDivElement>(null!);
  const [isFirstVisit, setIsFirstVisit] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    const hasVisited = localStorage.getItem("coachlyman_visited");
    if (!hasVisited) {
      setIsFirstVisit(true);
      localStorage.setItem("coachlyman_visited", "true");
    }
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const overlayOpacity = useTransform(scrollYProgress, [0, 0.5], [0.8, 0.95]);

  return (
    <section ref={sectionRef} className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20 lg:pt-0" aria-label="Hero – Focus. Systems. Impact.">
      <motion.div className="absolute inset-0" style={{ y: isMobile ? 0 : bgY }}>
        {isMobile ? (
          <img
            src={heroBackground}
            alt="Dr. Lyman Montgomery speaking at a leadership event"
            className="w-full h-full object-cover scale-110"
            fetchPriority="high"
            width={1920}
            height={1080}
          />
        ) : (
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="none"
            poster={heroBackground}
            className="w-full h-full object-cover scale-110"
            aria-hidden="true"
            width={1920}
            height={1080}
          >
            <source src="/videos/coachlyman_loop_video.webm" type="video/webm" />
            <source src="/videos/coachlyman_loop_video.mp4" type="video/mp4" />
          </video>
        )}
      </motion.div>
      {isMobile ? (
        <div className="absolute inset-0 bg-gradient-to-b from-foreground/90 via-foreground/75 to-foreground/85" />
      ) : (
        <motion.div
          className="absolute inset-0 bg-gradient-to-b from-foreground/90 via-foreground/75 to-foreground/85"
          style={{ opacity: overlayOpacity }}
        />
      )}

      <div className="container mx-auto px-4 relative z-10 flex items-center justify-center min-h-screen">
      <motion.div
          variants={isMobile ? undefined : staggerContainer(0.12)}
          initial={isMobile ? undefined : "hidden"}
          animate={isMobile ? undefined : "visible"}
          className="max-w-3xl text-center space-y-6 mx-auto"
        >
          {!isMobile && <motion.div variants={lineGrow} className="w-16 h-1 bg-accent rounded-full mx-auto" />}
          {isMobile && <div className="w-16 h-1 bg-accent rounded-full mx-auto" />}

          <h1 className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold leading-tight text-dark-section-foreground">
            Focus. Systems. Impact.
          </h1>

          <p className="font-body text-lg md:text-xl leading-relaxed text-dark-section-foreground/70">
            Coaching & consulting for leaders who refuse to settle.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 max-w-2xl mx-auto">
            {[
              { to: "/focused-driven-coaching", label: "Life & Business Coaching", cls: "bg-primary hover:bg-primary/90 text-primary-foreground" },
              { to: "/sacred-greeks", label: "Faith & Identity", cls: "bg-secondary hover:bg-secondary/90 text-secondary-foreground" },
              { to: "/focused-driven-compliance", label: "Compliance Solutions", cls: "bg-accent hover:bg-accent/90 text-accent-foreground" },
            ].map((btn) => (
              <div key={btn.to}>
                <Link to={btn.to}>
                  <MotionButton
                    size="lg"
                    {...buttonSpring}
                    className={`${btn.cls} font-semibold text-xs sm:text-sm px-3 py-5 w-full shadow-lg group`}
                  >
                    {btn.label}
                    <ArrowRight className="ml-1 w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                  </MotionButton>
                </Link>
              </div>
            ))}

            {isFirstVisit && (
              <div className="sm:col-span-3">
                <Link to="/quizzes">
                  <MotionButton
                    size="lg"
                    {...buttonSpring}
                    className="border-dark-section-foreground/40 text-dark-section-foreground hover:bg-dark-section-foreground/10 border-2 bg-transparent font-semibold text-xs sm:text-sm px-3 py-5 w-full shadow-lg group"
                  >
                    Not Sure? Take the Quiz
                    <ArrowRight className="ml-1 w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                  </MotionButton>
                </Link>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
