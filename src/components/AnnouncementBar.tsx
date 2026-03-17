import { useState, useEffect } from "react";
import { X, Gift } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const DISMISS_KEY = "cl_announcement_v2";

const AnnouncementBar = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const dismissed = localStorage.getItem(DISMISS_KEY);
    if (!dismissed) setVisible(true);
  }, []);

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
        >
          <div className="bg-dark-section text-dark-section-foreground sm:bg-accent sm:text-accent-foreground relative py-2 px-4 pr-10 flex items-center justify-center text-center min-h-[40px]">
            <Gift className="w-4 h-4 mr-2 shrink-0 hidden sm:block" />
            <p className="text-xs sm:text-sm font-semibold font-body leading-tight">
              <span className="hidden sm:inline">🔥 </span>
              Courage Cohort starts April 7 — 3 spots left.{" "}
              <Link to="/rejection-advantage/value-score" className="underline underline-offset-2 hover:no-underline font-bold">
                Find your fear →
              </Link>
            </p>
            <button
              onClick={dismiss}
              className="absolute right-3 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100 transition-opacity"
              aria-label="Dismiss announcement"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AnnouncementBar;
