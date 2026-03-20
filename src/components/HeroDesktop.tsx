import { Button } from "@/components/ui/button";
import { ArrowRight, Users, Building2, Award } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useEffect, useState } from "react";
import { staggerContainer, lineGrow, buttonSpring, fadeUp } from "@/lib/motion";

const MotionButton = motion.create(Button);

const heroStats = [
  { icon: Users, value: "50,000+", label: "Coached Worldwide" },
  { icon: Building2, value: "30+", label: "Organizations Served" },
  { icon: Award, value: "30+", label: "Years Experience" },
];

interface Props {
  isFirstVisit: boolean;
  ctaButtons: { to: string; label: string; cls: string }[];
  heroBackground: string;
}

const HeroDesktop = ({ isFirstVisit, ctaButtons, heroBackground }: Props) => {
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
    <section ref={sectionRef} className="relative min-h-screen flex items-center justify-center overflow-hidden" aria-label="Hero – Focus. Systems. Impact.">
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
          <h1 className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold leading-tight text-dark-section-foreground">
            Focus. Systems. Legacy.
          </h1>
          <p className="font-body text-lg md:text-xl leading-relaxed text-dark-section-foreground/70">
            Most leaders lose $100K+ to one invisible fear. <span className="text-accent font-semibold">Here's how to find yours.</span>
          </p>

          {/* Social proof stats */}
          <motion.div variants={fadeUp} className="flex items-center justify-center gap-8 pt-2">
            {heroStats.map((stat) => (
              <div key={stat.label} className="flex items-center gap-2">
                <stat.icon className="w-4 h-4 text-accent" />
                <span className="font-heading text-lg font-bold text-dark-section-foreground">{stat.value}</span>
                <span className="text-xs text-dark-section-foreground/50 font-body">{stat.label}</span>
              </div>
            ))}
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 max-w-lg mx-auto">
            <Link to="/rejection-advantage/value-score">
              <MotionButton size="lg" {...buttonSpring} className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-sm px-4 py-5 w-full shadow-lg group">
                ⚡ What's Your Courage Score?
                <ArrowRight className="ml-2 w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </MotionButton>
            </Link>
            <Link to="/quizzes">
              <MotionButton size="lg" {...buttonSpring} variant="outline" className="border-dark-section-foreground/40 text-dark-section-foreground hover:bg-dark-section-foreground/10 border-2 font-semibold text-sm px-4 py-5 w-full shadow-lg group">
                Find Your Path
                <ArrowRight className="ml-2 w-4 h-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
              </MotionButton>
            </Link>
          </div>

          <motion.div variants={fadeUp} className="pt-8 max-w-xl mx-auto">
            <p className="font-body text-sm md:text-base text-dark-section-foreground/60 leading-relaxed text-center" style={{ textWrap: "pretty" as any }}>
              Most people don't fail because they lack effort — they fail because they're on the <strong className="text-dark-section-foreground/90">wrong path</strong>. This 2-minute assessment identifies exactly where you are, what's holding you back, and your next step.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroDesktop;
