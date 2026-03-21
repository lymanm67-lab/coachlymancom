import { Button } from "@/components/ui/button";
import { ArrowRight, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { lazy, Suspense } from "react";
import heroBackground from "@/assets/hero-background.jpg";
import { useIsMobile } from "@/hooks/use-mobile";

const DesktopHero = lazy(() => import("@/components/HeroDesktop"));

const Hero = () => {
  const isMobile = useIsMobile();

  if (!isMobile) {
    return (
      <Suspense fallback={
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0">
            <img src={heroBackground} alt="" className="w-full h-full object-cover" width={1920} height={1080} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-[hsl(225,30%,10%,0.92)] via-[hsl(225,30%,12%,0.88)] to-[hsl(225,30%,10%,0.94)]" />
        </section>
      }>
        <DesktopHero heroBackground={heroBackground} />
      </Suspense>
    );
  }

  return (
    <section className="relative overflow-hidden pt-20 pb-10" aria-label="Hero – Find Your Path">
      <div className="absolute inset-0">
        <img
          src={heroBackground}
          alt="Dr. Lyman Montgomery speaking at a leadership event"
          className="w-full h-full object-cover scale-110"
          fetchPriority="high"
          decoding="sync"
          width={1920}
          height={1080}
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-[hsl(225,30%,10%,0.92)] via-[hsl(225,30%,12%,0.88)] to-[hsl(225,30%,10%,0.94)]" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl text-center space-y-4 mx-auto">
          <div className="w-12 h-1 bg-accent rounded-full mx-auto" />
          <h1 className="font-heading text-3xl font-bold leading-[1.1] text-dark-section-foreground">
            You don't need more information.
            <br />
            <span className="text-accent">You need the right path.</span>
          </h1>
          <p className="font-body text-sm leading-relaxed text-dark-section-foreground/70 max-w-xs mx-auto">
            In less than 2 minutes, discover exactly where you are, what's holding you back, and the next step to move forward with clarity, compliance, and purpose.
          </p>

          {/* Primary CTA */}
          <div className="pt-2 max-w-xs mx-auto space-y-3">
            <Link to="/quizzes">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-base px-6 py-5 w-full shadow-xl">
                Find Your Path
                <ArrowRight className="ml-2 w-5 h-5 shrink-0" />
              </Button>
            </Link>
            <p className="text-[11px] text-dark-section-foreground/50 font-body leading-snug">
              Take the short assessment to get a personalized recommendation based on your current situation.
            </p>

            {/* Secondary CTA */}
            <button className="inline-flex items-center gap-2 text-dark-section-foreground/60 hover:text-dark-section-foreground/80 text-xs font-semibold font-body transition-colors mx-auto">
              <Play className="w-3.5 h-3.5 fill-current" />
              Watch the Training
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
