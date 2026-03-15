import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Gift, ArrowRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

const STORAGE_KEY = "cl_gift_popup_dismissed";

const GiftVaultExitIntent = () => {
  const [show, setShow] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Only show on /products page
    if (!location.pathname.startsWith("/products")) return;

    // Don't show if already unlocked the gift vault
    if (localStorage.getItem("cl_gift_vault_unlocked") === "true") return;

    // Don't show if dismissed recently (24 hours)
    const dismissed = localStorage.getItem(STORAGE_KEY);
    if (dismissed) {
      const dismissedAt = parseInt(dismissed, 10);
      if (Date.now() - dismissedAt < 24 * 60 * 60 * 1000) return;
    }

    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 5) {
        setShow(true);
      }
    };

    // Also trigger on mobile after 30 seconds of browsing
    const mobileTimer = setTimeout(() => {
      if (window.innerWidth < 768) {
        setShow(true);
      }
    }, 30000);

    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      document.removeEventListener("mouseleave", handleMouseLeave);
      clearTimeout(mobileTimer);
    };
  }, [location.pathname]);

  const handleDismiss = () => {
    setShow(false);
    localStorage.setItem(STORAGE_KEY, Date.now().toString());
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={handleDismiss}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25 }}
            className="relative max-w-sm w-full bg-card rounded-2xl shadow-2xl overflow-hidden border border-accent/30"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              onClick={handleDismiss}
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-background/80 flex items-center justify-center hover:bg-background transition-colors"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Gift ribbon header */}
            <div className="bg-gradient-to-r from-accent to-secondary p-6 text-center">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3">
                <Gift className="w-8 h-8 text-accent-foreground" />
              </div>
              <h3 className="font-heading text-2xl font-bold text-accent-foreground mb-1">
                Wait — Don't Leave Empty-Handed!
              </h3>
              <p className="text-accent-foreground/80 text-sm font-body">
                Dr. Montgomery has gifts for you
              </p>
            </div>

            {/* Content */}
            <div className="p-6 text-center">
              <p className="text-sm text-muted-foreground font-body mb-2">
                Before you browse our products, have you claimed your
              </p>
              <p className="font-heading text-lg font-bold mb-4">
                🎁 Welcome Gift Box?
              </p>
              <p className="text-xs text-muted-foreground font-body mb-6">
                4 free tools, checklists & guides — no credit card needed. Just say hello and they're yours.
              </p>

              <Link to="/gifts" onClick={handleDismiss}>
                <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold h-12 gap-2" size="lg">
                  <Gift className="w-5 h-5" />
                  Claim My Free Gifts
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>

              <button
                onClick={handleDismiss}
                className="mt-3 text-xs text-muted-foreground hover:text-foreground transition-colors font-body cursor-pointer"
              >
                No thanks, I'll keep browsing
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default GiftVaultExitIntent;
