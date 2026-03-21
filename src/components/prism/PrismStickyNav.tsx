import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const PrismStickyNav = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 500);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-[hsl(220_25%_8%/0.97)] backdrop-blur-md border-b border-[hsl(220_20%_18%)] py-2 px-4 transition-all">
      <div className="container mx-auto flex items-center justify-between">
        <span className="text-sm font-semibold text-white hidden sm:block">
          Prism — Financial Control System
        </span>
        <div className="flex items-center gap-3 ml-auto">
          <span className="text-xs text-[hsl(45_90%_55%)] font-medium hidden md:block">
            ⚡ Limited launch pricing
          </span>
          <a href="#prism-pricing">
            <Button size="sm" className="bg-[hsl(170_50%_45%)] hover:bg-[hsl(170_50%_40%)] text-white text-xs gap-1.5 h-8 font-semibold">
              Start Now
              <ArrowRight className="w-3 h-3" />
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
};

export default PrismStickyNav;
