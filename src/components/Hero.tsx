import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { staggerContainer, fadeUp, textReveal, lineGrow, buttonSpring } from "@/lib/motion";
import heroBackground from "@/assets/hero-background.jpg";
const MotionButton = motion.create(Button);

const Hero = () => {
  const sectionRef = useRef<HTMLDivElement>(null!);
  const [isFirstVisit, setIsFirstVisit] = useState(false);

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

  return (
    <section ref={sectionRef} className="relative min-h-screen flex items-end overflow-hidden">
      {/* Video background — full bleed */}
      <motion.div className="absolute inset-0" style={{ y: bgY }}>
        <video
          autoPlay
          loop
          muted
          playsInline
          poster={heroBackground}
          className="w-full h-full object-cover scale-110"
        >
          <source src="/videos/coachlyman_loop_video.mp4" type="video/mp4" />
        </video>
      </motion.div>

      {/* Gradient: heavy on left for text legibility, fading to transparent on right to reveal video */}
      <div className="absolute inset-0 bg-gradient-to-r from-foreground via-foreground/85 to-transparent" />
      {/* Bottom fade for depth */}
      <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-transparent to-foreground/30" />

      <div className="container mx-auto px-4 relative z-10 pb-20 pt-32 lg:pt-0 lg:pb-28">
        <motion.div
          variants={staggerContainer(0.12)}
          initial="hidden"
          animate="visible"
          className="max-w-xl space-y-6"
        >
          <motion.div variants={lineGrow} className="w-16 h-1 bg-accent rounded-full" />

          <motion.h1
            variants={textReveal}
            className="font-heading text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] text-background"
          >
            Clarity. Systems. Impact.
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="font-body text-lg md:text-xl leading-relaxed text-background/70 max-w-md"
          >
            Clarity for your calling. Systems for your mission.
          </motion.p>

          <motion.div
            variants={staggerContainer(0.08, 0.2)}
            className="flex flex-wrap gap-3 pt-2"
          >
            {[
              { to: "/sacred-greeks", label: "Faith & Identity", cls: "bg-secondary hover:bg-secondary/90 text-secondary-foreground" },
              { to: "/focused-driven-compliance", label: "Compliance Solutions", cls: "bg-accent hover:bg-accent/90 text-accent-foreground" },
              { to: "/focused-driven-coaching", label: "Life & Business Coaching", cls: "bg-primary hover:bg-primary/90 text-primary-foreground" },
            ].map((btn) => (
              <motion.div key={btn.to} variants={fadeUp}>
                <Link to={btn.to}>
                  <MotionButton
                    size="lg"
                    {...buttonSpring}
                    className={`${btn.cls} font-semibold text-sm px-5 py-5 shadow-lg group`}
                  >
                    {btn.label}
                    <ArrowRight className="ml-1 w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                  </MotionButton>
                </Link>
              </motion.div>
            ))}

            {isFirstVisit && (
              <motion.div variants={fadeUp} className="w-full">
                <Link to="/quizzes">
                  <MotionButton
                    size="lg"
                    variant="outline"
                    {...buttonSpring}
                    className="border-background/30 text-background hover:bg-background/10 font-semibold text-sm px-5 py-5 group"
                  >
                    Not Sure? Take the Quiz
                    <ArrowRight className="ml-1 w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                  </MotionButton>
                </Link>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
