import { Star, ExternalLink } from "lucide-react";

/**
 * Floating aggregate review badge — persistent trust signal
 * Shows on all public pages as a compact trust indicator
 */
export default function FloatingReviewBadge() {
  return (
    <div className="fixed bottom-4 left-4 z-40 hidden md:block" role="complementary" aria-label="Customer rating">
      <a
        href="/results"
        className="flex items-center gap-2 bg-card/95 backdrop-blur-sm border border-border/40 rounded-full px-3 py-2 shadow-lg hover:shadow-xl hover:border-accent/30 transition-all group"
      >
        <div className="flex gap-0.5">
          {[1, 2, 3, 4, 5].map((i) => (
            <Star key={i} className="w-3 h-3 fill-primary text-primary" />
          ))}
        </div>
        <span className="text-xs font-bold text-foreground">4.9</span>
        <span className="text-[10px] text-muted-foreground">/ 5</span>
        <span className="text-[10px] text-muted-foreground border-l border-border/40 pl-2 ml-1">
          500+ leaders
        </span>
        <ExternalLink className="w-2.5 h-2.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
      </a>
    </div>
  );
}
