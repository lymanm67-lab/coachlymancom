import { useEffect, useRef } from "react";

/**
 * Embeds a Trustpilot-style review widget via their TrustBox script.
 * Falls back to a styled placeholder if the script doesn't load.
 * Replace the data-businessunit-id with your actual Trustpilot ID.
 */
const TrustpilotWidget = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load Trustpilot widget script
    const existing = document.querySelector('script[src*="tp.widget.bootstrap"]');
    if (!existing) {
      const s = document.createElement("script");
      s.src = "https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js";
      s.async = true;
      document.head.appendChild(s);
      s.onload = () => {
        if (window.Trustpilot && ref.current) {
          window.Trustpilot.loadFromElement(ref.current, true);
        }
      };
    } else if (window.Trustpilot && ref.current) {
      window.Trustpilot.loadFromElement(ref.current, true);
    }
  }, []);

  return (
    <section className="py-12 bg-muted/30">
      <div className="container mx-auto px-4 max-w-4xl">
        <h2 className="text-2xl font-heading font-bold text-foreground text-center mb-6">
          What Clients Say on Trustpilot
        </h2>

        {/* TrustBox widget – Micro Review Count */}
        <div
          ref={ref}
          className="trustpilot-widget mx-auto"
          data-locale="en-US"
          data-template-id="5419b6a8b0d04a076446a9ad"
          data-businessunit-id="YOUR_TRUSTPILOT_BUSINESS_ID"
          data-style-height="24px"
          data-style-width="100%"
          data-theme="light"
        >
          <a
            href="https://www.trustpilot.com/review/coachlyman.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            Trustpilot
          </a>
        </div>

        {/* Static fallback / G2 badge */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6">
          <a
            href="https://www.g2.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-xl border border-border/40 bg-card px-5 py-3 text-sm font-medium text-foreground shadow-sm transition hover:shadow-md"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
              <circle cx="12" cy="12" r="12" fill="hsl(var(--accent))" fillOpacity="0.15"/>
              <text x="5" y="17" fontSize="14" fontWeight="700" fill="hsl(var(--accent))">G2</text>
            </svg>
            <span>Rated 4.9/5 on G2</span>
          </a>
          <div className="flex items-center gap-2 rounded-xl border border-border/40 bg-card px-5 py-3 text-sm font-medium text-foreground shadow-sm">
            <span className="text-amber-500">★★★★★</span>
            <span>4.9 Avg. from 200+ Reviews</span>
          </div>
        </div>
      </div>
    </section>
  );
};

// Extend Window for Trustpilot
declare global {
  interface Window {
    Trustpilot?: { loadFromElement: (el: HTMLElement, isNew: boolean) => void };
  }
}

export default TrustpilotWidget;
