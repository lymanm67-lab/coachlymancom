import { useState, useEffect, useCallback } from "react";
import { X, ArrowRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";

const ExitIntentPopup = () => {
  const [show, setShow] = useState(false);
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const handleMouseLeave = useCallback((e: MouseEvent) => {
    if (e.clientY <= 0 && !sessionStorage.getItem("exit_popup_shown")) {
      setShow(true);
      sessionStorage.setItem("exit_popup_shown", "true");
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!sessionStorage.getItem("exit_popup_shown")) {
        setShow(true);
        sessionStorage.setItem("exit_popup_shown", "true");
      }
    }, 45000);

    document.addEventListener("mouseleave", handleMouseLeave);
    return () => {
      document.removeEventListener("mouseleave", handleMouseLeave);
      clearTimeout(timer);
    };
  }, [handleMouseLeave]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from("email_subscribers").upsert(
        { email: email.trim().toLowerCase(), source: "exit_intent_courage_score" },
        { onConflict: "email" }
      );
      if (error && error.code !== "23505") throw error;
      setSubmitted(true);
      toast({ title: "You're in!", description: "Your Courage Score is ready." });
    } catch {
      toast({ title: "Error", description: "Please try again.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-foreground/60 backdrop-blur-sm" onClick={() => setShow(false)} />
      <div className="relative bg-card border border-border rounded-2xl shadow-2xl max-w-md w-full p-8 animate-in fade-in zoom-in-95 duration-300">
        <button
          onClick={() => setShow(false)}
          className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Close popup"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
              <Zap className="w-8 h-8 text-accent" />
            </div>
            <h3 className="font-heading text-2xl font-bold">You're All Set!</h3>
            <p className="text-muted-foreground font-body">Your personalized Courage Score is ready.</p>
            <Link to="/rejection-advantage/value-score" onClick={() => setShow(false)}>
              <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
                See My Courage Score
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-accent" />
              </div>
              <h3 className="font-heading text-2xl font-bold mb-2">Wait — What's Your Invisible Fear?</h3>
              <p className="text-muted-foreground font-body">
                The leaders who break through aren't braver — they just <strong>name the fear first</strong>. Take the 2-minute Courage Score and see what's really holding you back.
              </p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <Input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-12"
              />
              <Button
                type="submit"
                className="w-full h-12 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Sending..." : "Reveal What's Costing Me"}
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </form>
            <div className="flex items-center gap-4 justify-center pt-2">
              <Link
                to="/rejection-advantage/value-score"
                onClick={() => setShow(false)}
                className="text-sm text-accent hover:underline font-semibold font-body"
              >
                Or jump straight to the Courage Score →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExitIntentPopup;