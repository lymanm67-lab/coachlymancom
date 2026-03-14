import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FunnelMobileCTAProps {
  label: string;
  onClick: () => void;
  price?: string;
}

const FunnelMobileCTA = ({ label, onClick, price }: FunnelMobileCTAProps) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden p-3 bg-background/90 backdrop-blur-md border-t border-border/50 safe-area-bottom">
      <Button
        onClick={onClick}
        className="w-full btn-premium font-semibold h-12 text-[15px] gap-2 shadow-lg"
      >
        {label}
        {price && <span className="ml-1 font-bold">{price}</span>}
        <ArrowRight className="w-4 h-4" />
      </Button>
    </div>
  );
};

export default FunnelMobileCTA;
