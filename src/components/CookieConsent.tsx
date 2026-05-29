import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const CONSENT_KEY = "cl_cookie_consent";

const CookieConsent = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const val = localStorage.getItem(CONSENT_KEY);
    if (!val) {
      // Slight delay so it doesn't flash on first render
      const t = setTimeout(() => setVisible(true), 2000);
      return () => clearTimeout(t);
    }
  }, []);

  const accept = () => {
    localStorage.setItem(CONSENT_KEY, "accepted");
    setVisible(false);
  };

  const decline = () => {
    localStorage.setItem(CONSENT_KEY, "declined");
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed bottom-24 lg:bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-md z-[60]"
        >
          <div className="bg-dark-section border border-border rounded-xl shadow-2xl p-5 text-dark-section-foreground">
            <div className="flex items-start gap-3 mb-4">
              <Cookie className="w-5 h-5 text-accent shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold font-body mb-1">We use cookies</p>
                <p className="text-xs text-dark-section-foreground/60 font-body leading-relaxed">
                  We use cookies to improve your experience and analyze site traffic. By clicking "Accept," you agree to our{" "}
                  <Link to="/privacy-policy" className="underline hover:no-underline text-accent">
                    Privacy Policy
                  </Link>.
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={accept} className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                Accept All
              </Button>
              <Button size="sm" variant="ghost" onClick={decline} className="flex-1 text-dark-section-foreground/60 hover:text-dark-section-foreground hover:bg-dark-section-foreground/10">
                Decline
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieConsent;
