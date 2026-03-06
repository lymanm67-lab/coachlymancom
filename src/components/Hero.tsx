import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { lazy, Suspense } from "react";
import heroBackground from "@/assets/hero-background.jpg";
import { useIsMobile } from "@/hooks/use-mobile";

// Lazy-load framer-motion only on desktop
const DesktopHero = lazy(() => import("@/components/HeroDesktop"));

const ctaButtons = [
  { to: "/focused-driven-coaching", label: "Life & Business Coaching", cls: "bg-primary hover:bg-primary/90 text-primary-foreground" },
  { to: "/sacred-greeks", label: "Faith & Identity", cls: "bg-secondary hover:bg-secondary/90 text-secondary-foreground" },
  { to: "/focused-driven-compliance", label: "Compliance Solutions", cls: "bg-accent hover:bg-accent/90 text-accent-foreground" },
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
          <div className="absolute inset-0 bg-gradient-to-b from-foreground/90 via-foreground/75 to-foreground/85" />
        </section>
      }>
        <DesktopHero isFirstVisit={false} ctaButtons={ctaButtons} heroBackground={heroBackground} />
      </Suspense>
    );
  }

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20" aria-label="Hero – Focus. Systems. Impact.">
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
      <div className="absolute inset-0 bg-gradient-to-b from-foreground/90 via-foreground/75 to-foreground/85" />

      <div className="container mx-auto px-4 relative z-10 flex items-center justify-center min-h-screen">
        <div className="max-w-3xl text-center space-y-6 mx-auto">
          <div className="w-16 h-1 bg-accent rounded-full mx-auto" />
          <h1 className="font-heading text-4xl font-bold leading-tight text-dark-section-foreground">
            Focus. Systems. Impact.
          </h1>
          <p className="font-body text-lg leading-relaxed text-dark-section-foreground/70">
            Coaching & consulting for leaders who refuse to settle.
          </p>
          {/* Social proof stats - mobile */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-dark-section-foreground/80">
            <span className="text-sm font-bold">50,000+ Coached Worldwide</span>
            <span className="w-1 h-1 rounded-full bg-accent" />
            <span className="text-sm font-bold">30+ Orgs</span>
            <span className="w-1 h-1 rounded-full bg-accent" />
            <span className="text-sm font-bold">7 Books</span>
          </div>
          <div className="grid grid-cols-1 gap-3 pt-2 max-w-2xl mx-auto">
            {ctaButtons.map((btn) => (
              <Link key={btn.to} to={btn.to}>
                <Button size="lg" aria-label={btn.label} className={`${btn.cls} font-semibold text-xs px-3 py-5 w-full shadow-lg`}>
                  {btn.label}
                  <ArrowRight className="ml-1 w-4 h-4 shrink-0" />
                </Button>
              </Link>
            ))}
            {/* Always-visible quiz CTA */}
            <Link to="/quizzes">
              <Button size="lg" className="border-dark-section-foreground/40 text-dark-section-foreground hover:bg-dark-section-foreground/10 border-2 bg-transparent font-semibold text-xs px-3 py-5 w-full shadow-lg">
                Not Sure? Take the Quiz
                <ArrowRight className="ml-1 w-4 h-4 shrink-0" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
