import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const PREFETCH_ROUTES = [
  "/focus-driven-coaching",
  "/sacred-greeks",
  "/focused-driven-compliance",
  "/rejection-advantage",
  "/pricing",
  "/blog",
  "/products",
];

/**
 * Prefetches likely next routes after initial page load + idle time.
 * Uses requestIdleCallback to avoid impacting initial render performance.
 */
const useRoutePrefetch = () => {
  const location = useLocation();

  useEffect(() => {
    // Only prefetch from homepage
    if (location.pathname !== "/") return;

    const prefetch = () => {
      PREFETCH_ROUTES.forEach((route) => {
        const link = document.createElement("link");
        link.rel = "prefetch";
        link.href = route;
        link.as = "document";
        document.head.appendChild(link);
      });
    };

    // Wait until window load + 3s so prefetching never competes with LCP
    const schedule = () => {
      const delay = 3000;
      if ("requestIdleCallback" in window) {
        setTimeout(() => (window as any).requestIdleCallback(prefetch, { timeout: 2000 }), delay);
      } else {
        setTimeout(prefetch, delay);
      }
    };

    if (document.readyState === "complete") {
      schedule();
    } else {
      window.addEventListener("load", schedule, { once: true });
      return () => window.removeEventListener("load", schedule);
    }
  }, [location.pathname]);
};

export default useRoutePrefetch;
