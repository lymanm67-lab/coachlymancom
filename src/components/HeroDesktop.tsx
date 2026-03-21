import { Button } from "@/components/ui/button";
import { ArrowRight, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { staggerContainer, lineGrow, buttonSpring, fadeUp } from "@/lib/motion";

const MotionButton = motion.create(Button);

interface Props {
  heroBackground: string;
}

const HeroDesktop = ({ heroBackground }: Props) => {
  const sectionRef = useRef<HTMLDivElement>(null!);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoVisible, setVideoVisible] = useState(false);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const overlayOpacity = useTransform(scrollYProgress, [0, 0.5], [0.85, 0.95]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVideoVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (videoVisible && videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, [videoVisible]);

  return (
    <section ref={sectionRef} className="relative min-h-screen flex items-center justify-center overflow-hidden" aria-label="Hero – Find Your Path">
      <motion.div className="absolute inset-0" style={{ y: bgY }}>
        {videoVisible ? (
          <video
            ref={videoRef}
            loop muted playsInline
            preload="none"
            poster={heroBackground}
            className="w-full h-full object-cover scale-110"
            aria-hidden="true"
            width={1920} height={1080}
          >
            <source src="/videos/coachlyman_loop_video.webm" type="video/webm" />
            <source src="/videos/coachlyman_loop_video.mp4" type="video/mp4" />
          </video>
        ) : (
          <img src={heroBackground} alt="" className="w-full h-full object-cover scale-110" width={1920} height={1080} />
        )}
      </motion.div>

      <motion.div
        className="absolute inset-0 bg-gradient-to-b from-[hsl(225,30%,10%,0.92)] via-[hsl(225,30%,12%,0.88)] to-[hsl(225,30%,10%,0.94)]"
        style={{ opacity: overlayOpacity }}
      />

      <div className="container mx-auto px-4 relative z-10 flex items-center justify-center min-h-screen">
        <motion.div variants={staggerContainer(0.12)} initial="hidden" animate="visible" className="max-w-3xl text-center space-y-6 mx-auto">
          <motion.div variants={lineGrow} className="w-16 h-1 bg-accent rounded-full mx-auto" />
          
          <h1 className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold leading-[1.05] text-dark-section-foreground">
            Helping Leaders Build Compliant,
            <br />
            <span className="text-accent">Purpose-Driven Organizations.</span>
          </h1>

          <motion.p variants={fadeUp} className="font-body text-base md:text-lg leading-relaxed text-dark-section-foreground/70 max-w-xl mx-auto" style={{ textWrap: "pretty" as any }}>
            Business coaching, compliance consulting, and faith-based leadership for agency owners, Greek-letter organizations, and driven professionals ready for their next level.
          </motion.p>

          {/* Primary CTA */}
          <motion.div variants={fadeUp} className="max-w-sm mx-auto space-y-3 pt-2">
            <Link to="/quizzes">
              <MotionButton size="lg" {...buttonSpring} className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-base md:text-lg px-8 py-6 w-full shadow-xl group">
                Find Your Path
                <ArrowRight className="ml-2 w-5 h-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </MotionButton>
            </Link>
            <p className="text-xs text-dark-section-foreground/50 font-body leading-snug">
              Take the short assessment to get a personalized recommendation based on your current situation.
            </p>
          </motion.div>

          {/* Secondary CTA */}
          <motion.div variants={fadeUp}>
            <button className="inline-flex items-center gap-2 text-dark-section-foreground/60 hover:text-dark-section-foreground/80 text-sm font-semibold font-body transition-colors group">
              <span className="w-8 h-8 rounded-full border border-dark-section-foreground/30 flex items-center justify-center group-hover:border-dark-section-foreground/50 transition-colors">
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              </span>
              Watch the Training
            </button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroDesktop;
