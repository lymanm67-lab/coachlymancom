import { useEffect, useState, useCallback } from "react";
import { useLocation } from "react-router-dom";
import { X, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ExitIntentReviewPopupProps {
  reviews?: { name: string; text: string; rating: number; role?: string }[];
  ctaText?: string;
  ctaUrl?: string;
  delay?: number;
}

const DEFAULT_REVIEWS = [
  { name: "Sarah M.", role: "Agency Owner", text: "Coach Lyman's compliance framework saved our agency from a critical audit finding.", rating: 5 },
  { name: "Marcus J.", role: "DODD Provider", text: "The Sacred Greeks leadership model completely transformed how I run my organization.", rating: 5 },
  { name: "Patricia W.", role: "Home Care Director", text: "Went from surviving to thriving in 90 days. The coaching is unmatched.", rating: 5 },
];

const FINANCIAL_REVIEWS = [
  { name: "David R.", role: "Business Owner", text: "Prism helped me find $1,200/year in subscriptions I forgot about. I finally know where my money goes.", rating: 5 },
  { name: "Angela T.", role: "Entrepreneur", text: "I separated my personal and business finances in minutes. The clarity was instant.", rating: 5 },
  { name: "James K.", role: "Freelance Consultant", text: "The safe-to-spend feature eliminated my financial anxiety. I make confident spending decisions now.", rating: 5 },
];

const STORAGE_KEY = "cl_exit_intent_dismissed";

export const ExitIntentReviewPopup = ({
  reviews,
  ctaText,
  ctaUrl = "https://calendly.com/coachlyman",
  delay = 0,
}: ExitIntentReviewPopupProps) => {
  const location = useLocation();
  const [show, setShow] = useState(false);
  const [currentReview, setCurrentReview] = useState(0);

  const isFinancialPage = location.pathname.includes("prism") || location.pathname.includes("budget") || location.pathname.includes("financial");
  const isExcluded = location.pathname === "/" || location.pathname.startsWith("/admin");

  const activeReviews = reviews || (isFinancialPage ? FINANCIAL_REVIEWS : DEFAULT_REVIEWS);
  const activeCtaText = ctaText || (isFinancialPage ? "Book a Free Financial Review" : "Book a Free Clarity Call");
  const activeHeadline = isFinancialPage ? "See what entrepreneurs are saving" : "See what leaders are saying";
  const activeSubtext = isFinancialPage
    ? "Join 600+ entrepreneurs who've taken control of their finances."
    : "Join 50,000+ leaders who've transformed their organizations.";

  const handleDismiss = useCallback(() => {
    setShow(false);
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {}
  }, []);

  useEffect(() => {
    if (isExcluded) return;
    // Don't show if already dismissed this session
    try {
      if (sessionStorage.getItem(STORAGE_KEY)) return;
    } catch {}

    let triggered = false;

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 5 && !triggered) {
        triggered = true;
        setTimeout(() => setShow(true), delay);
      }
    };

    // Mobile: show after 30s of inactivity or scroll-up
    let scrollTimer: ReturnType<typeof setTimeout>;
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      if (triggered) return;
      const currentY = window.scrollY;
      // User scrolling back up significantly
      if (currentY < lastScrollY - 200 && currentY > 300) {
        triggered = true;
        setTimeout(() => setShow(true), delay);
      }
      lastScrollY = currentY;
    };

    document.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("scroll", handleScroll, { passive: true });

    // Fallback: show after 45 seconds
    const fallbackTimer = setTimeout(() => {
      if (!triggered) {
        triggered = true;
        setShow(true);
      }
    }, 45000);

    return () => {
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(fallbackTimer);
      clearTimeout(scrollTimer);
    };
  }, [delay, isExcluded]);

  // Cycle reviews
  useEffect(() => {
    if (!show || activeReviews.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentReview(prev => (prev + 1) % activeReviews.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [show, activeReviews.length]);

  if (!show) return null;

  const review = activeReviews[currentReview];

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-[9998] bg-black/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={handleDismiss} />

      {/* Popup */}
      <div className="fixed z-[9999] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-md animate-in zoom-in-95 fade-in duration-300">
        <div className="relative rounded-2xl border bg-card shadow-2xl overflow-hidden">
          {/* Close */}
          <button onClick={handleDismiss} className="absolute top-3 right-3 p-1 rounded-full hover:bg-muted/80 transition-colors z-10" aria-label="Close">
            <X className="w-4 h-4 text-muted-foreground" />
          </button>

          {/* Header accent */}
          <div className="h-1.5 w-full bg-gradient-to-r from-primary via-accent to-primary" />

          <div className="p-6 space-y-5">
            <div>
              <p className="text-xs font-bold tracking-[0.15em] uppercase text-primary mb-1">Before You Go</p>
              <h3 className="text-xl font-bold font-display">See what leaders are saying</h3>
              <p className="text-sm text-muted-foreground mt-1">Join 50,000+ leaders who've transformed their organizations.</p>
            </div>

            {/* Review card */}
            <div className="p-4 rounded-xl border bg-muted/30 transition-all duration-500">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold">
                  {review.name[0]}
                </div>
                <div>
                  <p className="font-semibold text-sm">{review.name}</p>
                  {review.role && <p className="text-xs text-muted-foreground">{review.role}</p>}
                </div>
              </div>
              <div className="flex text-amber-400 text-xs mb-2 gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={cn("w-3.5 h-3.5", i < review.rating ? "fill-amber-400" : "fill-muted-foreground/20 text-muted-foreground/20")} />
                ))}
              </div>
              <p className="text-sm italic text-foreground/80 leading-relaxed">"{review.text}"</p>
            </div>

            {/* Dots */}
            {reviews.length > 1 && (
              <div className="flex justify-center gap-1.5">
                {reviews.map((_, i) => (
                  <button key={i} onClick={() => setCurrentReview(i)}
                    className={cn("w-2 h-2 rounded-full transition-all", i === currentReview ? "bg-primary w-5" : "bg-muted-foreground/30")} />
                ))}
              </div>
            )}

            {/* CTA */}
            <a href={ctaUrl} target="_blank" rel="noopener noreferrer" className="block">
              <Button className="w-full btn-premium font-semibold h-11">{ctaText}</Button>
            </a>
            <button onClick={handleDismiss} className="block w-full text-center text-xs text-muted-foreground hover:text-foreground transition-colors">
              Not now
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
