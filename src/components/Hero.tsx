import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { staggerContainer, fadeUp, textReveal, lineGrow, buttonSpring } from "@/lib/motion";
import heroBackground from "@/assets/hero-background.jpg";
import headshotImg from "@/assets/dr-lyman-headshot.png";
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
  const overlayOpacity = useTransform(scrollYProgress, [0, 0.5], [0.8, 0.95]);

  return (
    <section ref={sectionRef} className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20 lg:pt-0">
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
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-foreground/95 via-foreground/80 to-foreground/50"
        style={{ opacity: overlayOpacity }}
      />

      <div className="container mx-auto px-4 py-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Text Column */}
          <motion.div
            variants={staggerContainer(0.12)}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            <motion.div variants={lineGrow} className="w-16 h-1 bg-accent rounded-full" />

            <motion.h1
              variants={textReveal}
              className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold leading-tight text-background"
            >
              Lead with Clarity. Lead with Systems. Lead with Impact.
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="font-body text-lg md:text-xl leading-relaxed text-background/80"
            >
              Clarity for your calling. Systems for your mission.
            </motion.p>

            <motion.div
              variants={staggerContainer(0.08, 0.2)}
              className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2"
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
                      className={`${btn.cls} font-semibold text-xs sm:text-sm px-3 py-5 w-full shadow-lg group`}
                    >
                      {btn.label}
                      <ArrowRight className="ml-1 w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                    </MotionButton>
                  </Link>
                </motion.div>
              ))}

              {isFirstVisit && (
                <motion.div variants={fadeUp} className="sm:col-span-3">
                  <Link to="/quizzes">
                    <MotionButton
                      size="lg"
                      {...buttonSpring}
                      className="border-background/40 text-background hover:bg-background/10 border-2 bg-transparent font-semibold text-xs sm:text-sm px-3 py-5 w-full shadow-lg group"
                    >
                      Not Sure? Take the Quiz
                      <ArrowRight className="ml-1 w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                    </MotionButton>
                  </Link>
                </motion.div>
              )}
            </motion.div>
          </motion.div>

          {/* Visual Column — Headshot */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            className="hidden lg:flex justify-center"
          >
            <div className="relative">
              <div className="w-80 h-80 xl:w-96 xl:h-96 rounded-2xl overflow-hidden shadow-2xl ring-2 ring-accent/30">
                <img
                  src={headshotImg}
                  alt="Dr. Lyman Montgomery"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="absolute -bottom-4 -right-4 bg-accent text-accent-foreground px-4 py-2 rounded-lg shadow-lg font-heading text-sm font-bold">
                Author · Coach · Consultant
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
