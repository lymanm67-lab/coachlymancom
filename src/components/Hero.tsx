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
      {/* Video background — full bleed, visible especially on right */}
      <motion.div className="absolute inset-0" style={{ y: bgY }}>
        <video
          autoPlay
          loop
          muted
          playsInline
          poster={heroBackground}
          className="w-full h-full object-cover object-right-top scale-110"
        >
          <source src="/videos/coachlyman_loop_video.mp4" type="video/mp4" />
        </video>
      </motion.div>

      {/* Dark purple/indigo tint matching JDS aesthetic */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to right, rgba(30, 15, 60, 0.95) 0%, rgba(30, 15, 60, 0.75) 40%, rgba(30, 15, 60, 0.3) 70%, transparent 100%)" }} />
      {/* Bottom fade */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(30, 15, 60, 0.9) 0%, transparent 40%, transparent 70%, rgba(30, 15, 60, 0.4) 100%)" }} />

      <div className="container mx-auto px-4 sm:px-8 relative z-10 pb-24 pt-36 lg:pt-0 lg:pb-32">
        <motion.div
          variants={staggerContainer(0.14)}
          initial="hidden"
          animate="visible"
          className="max-w-2xl space-y-8"
        >
          <motion.h1
            variants={textReveal}
            className="font-heading text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-light leading-[1.05] text-white tracking-tight"
          >
            Clarity. Systems.{" "}
            <span className="font-bold">Impact.</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="font-body text-lg md:text-xl leading-relaxed text-white/60 max-w-md"
          >
            Clarity for your calling. Systems for your mission.
          </motion.p>

          <motion.div
            variants={staggerContainer(0.08, 0.2)}
            className="flex flex-col sm:flex-row flex-nowrap gap-3 pt-2"
          >
            {[
              { to: "/sacred-greeks", label: "Faith & Identity", cls: "bg-white/10 hover:bg-white/20 text-white border border-white/20" },
              { to: "/focused-driven-compliance", label: "Compliance Solutions", cls: "bg-white/10 hover:bg-white/20 text-white border border-white/20" },
              { to: "/focused-driven-coaching", label: "Life & Business Coaching", cls: "bg-white/10 hover:bg-white/20 text-white border border-white/20" },
            ].map((btn) => (
              <motion.div key={btn.to} variants={fadeUp}>
                <Link to={btn.to}>
                  <MotionButton
                    size="lg"
                    {...buttonSpring}
                    className={`${btn.cls} font-medium text-sm px-6 py-5 shadow-none backdrop-blur-sm group rounded-full`}
                  >
                    {btn.label}
                    <ArrowRight className="ml-2 w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                  </MotionButton>
                </Link>
              </motion.div>
            ))}

            {isFirstVisit && (
              <motion.div variants={fadeUp}>
                <Link to="/quizzes">
                  <MotionButton
                    size="lg"
                    {...buttonSpring}
                    className="bg-white text-[#1e0f3c] hover:bg-white/90 font-semibold text-sm px-6 py-5 group rounded-full"
                  >
                    Not Sure? Take the Quiz
                    <ArrowRight className="ml-2 w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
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
