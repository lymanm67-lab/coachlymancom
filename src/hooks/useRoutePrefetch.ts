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

    if ("requestIdleCallback" in window) {
      (window as any).requestIdleCallback(prefetch, { timeout: 3000 });
    } else {
      setTimeout(prefetch, 2000);
    }
  }, [location.pathname]);
};

export default useRoutePrefetch;
