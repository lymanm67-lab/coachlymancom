import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";

const CALENDLY_URL = "https://calendly.com/coachlyman";

const StickyMobileCTA = () => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden p-3 bg-background/90 backdrop-blur-md border-t border-border/50 safe-area-bottom">
      <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer" className="block">
        <Button className="w-full bg-dark-section text-dark-section-foreground hover:bg-dark-section/90 font-semibold h-12 text-[15px] gap-2 shadow-lg">
          <Calendar className="w-4 h-4" />
          Book a Clarity Call
        </Button>
      </a>
    </div>
  );
};

export default StickyMobileCTA;
