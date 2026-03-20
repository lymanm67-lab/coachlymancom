import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { lazy, Suspense } from "react";
import heroBackground from "@/assets/hero-background.jpg";
import { useIsMobile } from "@/hooks/use-mobile";

// Lazy-load framer-motion only on desktop
const DesktopHero = lazy(() => import("@/components/HeroDesktop"));

const ctaButtons = [
  { to: "/focused-driven-compliance", label: "DODD Leaders", cls: "bg-accent hover:bg-accent/90 text-accent-foreground" },
  { to: "/sacred-greeks", label: "Faith Leaders", cls: "bg-secondary hover:bg-secondary/90 text-secondary-foreground" },
  { to: "/focus-driven-coaching", label: "Emerging Coaches", cls: "bg-primary hover:bg-primary/90 text-primary-foreground" },
];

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
        <DesktopHero isFirstVisit={false} ctaButtons={ctaButtons} heroBackground={heroBackground} />
      </Suspense>
    );
  }

  return (
    <section className="relative overflow-hidden pt-20 pb-8" aria-label="Hero – Focus. Systems. Impact.">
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
        <div className="max-w-3xl text-center space-y-3 mx-auto">
          <div className="w-12 h-1 bg-dark-section-foreground/30 rounded-full mx-auto" />
          <h1 className="font-heading text-3xl font-bold leading-[1.1] text-dark-section-foreground">
            Focus. Systems. Legacy.
          </h1>
          <p className="font-body text-sm leading-relaxed text-dark-section-foreground/60 max-w-xs mx-auto">
            Most people don't fail because they lack effort — they fail because they're on the <strong className="text-dark-section-foreground/90">wrong path</strong>. Take 2 minutes to find yours.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 text-dark-section-foreground/80 pt-1">
            <span className="text-xs font-bold">50,000+ Coached</span>
            <span className="w-1 h-1 rounded-full bg-dark-section-foreground/30" />
            <span className="text-xs font-bold">42+ Orgs</span>
            <span className="w-1 h-1 rounded-full bg-dark-section-foreground/30" />
            <span className="text-xs font-bold">7 Books</span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 pt-2 max-w-xs mx-auto">
            <Link to="/rejection-advantage/value-score">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-sm px-4 py-4 w-full shadow-lg">
                ⚡ What's Your Courage Score?
                <ArrowRight className="ml-2 w-4 h-4 shrink-0" />
              </Button>
            </Link>
            <Link to="/quizzes">
              <Button size="lg" variant="outline" className="border-dark-section-foreground/40 text-dark-section-foreground hover:bg-dark-section-foreground/10 border-2 font-semibold text-sm px-4 py-4 w-full shadow-lg">
                Find Your Path
                <ArrowRight className="ml-2 w-4 h-4 shrink-0" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
