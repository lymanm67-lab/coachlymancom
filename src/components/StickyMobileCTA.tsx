import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const StickyMobileCTA = () => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden p-3 bg-background/90 backdrop-blur-md border-t border-border/50 safe-area-bottom">
      <Link to="/quizzes" className="block">
        <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90 font-bold h-12 text-[15px] gap-2 shadow-lg">
          Find Your Path
          <ArrowRight className="w-4 h-4" />
        </Button>
      </Link>
    </div>
  );
};

export default StickyMobileCTA;
