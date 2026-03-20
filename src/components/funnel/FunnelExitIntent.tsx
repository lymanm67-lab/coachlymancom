import { useState, useEffect, useCallback } from "react";
import { X, Gift } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FunnelExitIntentProps {
  headline: string;
  offer: string;
  onClaim?: () => void;
}

const FunnelExitIntent = ({ headline, offer, onClaim }: FunnelExitIntentProps) => {
  const [show, setShow] = useState(false);

  const handleMouseLeave = useCallback((e: MouseEvent) => {
    if (e.clientY <= 5 && !sessionStorage.getItem("funnel_exit_shown") && !sessionStorage.getItem("funnel_exit_dismissed")) {
      setShow(true);
      sessionStorage.setItem("funnel_exit_shown", "true");
    }
  }, []);

  useEffect(() => {
    document.addEventListener("mouseleave", handleMouseLeave);
    return () => document.removeEventListener("mouseleave", handleMouseLeave);
  }, [handleMouseLeave]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-foreground/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="relative bg-card border border-border rounded-2xl shadow-xl max-w-md mx-4 p-8 text-center">
        <button
          onClick={() => { sessionStorage.setItem("funnel_exit_dismissed", "true"); setShow(false); }}
          className="absolute top-3 right-3 text-muted-foreground hover:text-foreground"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
          <Gift className="w-8 h-8 text-accent" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-accent mb-2">Wait — before you go</p>
        <h3 className="font-heading text-2xl font-bold mb-2">{headline}</h3>
        <p className="text-muted-foreground font-body mb-2">{offer}</p>
        <p className="text-xs text-muted-foreground font-body mb-6 italic">
          Most visitors who leave this page never come back. The ones who stay discover something unexpected. ↓
        </p>
        <Button
          onClick={() => { onClaim?.(); setShow(false); }}
          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold"
          size="lg"
        >
          Show Me What I'm Missing
        </Button>
        <button
          onClick={() => setShow(false)}
          className="mt-3 text-sm text-muted-foreground hover:underline font-body"
        >
          No thanks, I'll figure it out on my own
        </button>
      </div>
    </div>
  );
};

export default FunnelExitIntent;
