import { useEffect, useState } from "react";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

const HIDE_ON_PATHS = ["/sigma-nashville-giveaway", "/sigma"];

const StickyMobileCTA = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const location = useLocation();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setIsLoggedIn(!!data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      setIsLoggedIn(!!session);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  // Hide when MobileBottomNav is showing (logged-in mobile users) to avoid double bottom bars.
  // Also hide on pages where an unrelated bottom CTA would compete with the page's primary action.
  if (isLoggedIn) return null;
  if (HIDE_ON_PATHS.some((p) => location.pathname === p || location.pathname.startsWith(`${p}/`))) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden p-3 bg-background/90 backdrop-blur-md border-t border-border/50 safe-area-bottom">
      <Link to="/booking" className="block">
        <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90 font-bold h-12 text-[15px] gap-2 shadow-lg">
          <Calendar className="w-4 h-4" />
          Book a Consultation
        </Button>
      </Link>
    </div>
  );
};

export default StickyMobileCTA;
