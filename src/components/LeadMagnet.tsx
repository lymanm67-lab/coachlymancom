import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, CheckCircle, Zap, Shield, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";

const LeadMagnet = () => {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from("email_subscribers")
        .upsert(
          { email: email.trim().toLowerCase(), name: name.trim() || null, source: "homepage_courage_calculator" },
          { onConflict: "email" }
        );

      if (error) throw error;

      setIsSuccess(true);
      toast({
        title: "You're in!",
        description: "Redirecting you to the Courage Calculator...",
      });
    } catch (err: any) {
      console.error("Subscription error:", err);
      toast({
        title: "Something went wrong",
        description: "Please try again or email us at info@focuseddriven.com",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="py-24 bg-muted/30 relative overflow-hidden" aria-label="Free courage calculator">
      <div className="absolute top-0 right-0 w-72 h-72 bg-accent/5 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-secondary/5 rounded-full translate-y-1/2 -translate-x-1/2" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-5xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Left: Visual */}
            <div className="lg:col-span-3 hidden lg:flex justify-center">
              <div className="relative">
                <div className="absolute -inset-3 bg-gradient-to-br from-accent/30 to-secondary/20 rounded-2xl blur-xl" />
                <div className="relative w-48 h-64 rounded-lg shadow-2xl border-2 border-accent/20 bg-gradient-to-br from-accent/10 to-secondary/10 flex flex-col items-center justify-center gap-4 p-6">
                  <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center">
                    <Zap className="w-8 h-8 text-accent" />
                  </div>
                  <p className="text-center font-bold text-lg leading-tight">Your Courage Score</p>
                  <div className="text-4xl font-black text-accent">?/100</div>
                  <p className="text-xs text-muted-foreground text-center">Takes 2 minutes</p>
                </div>
              </div>
            </div>

            {/* Middle: Value Proposition */}
            <div className="lg:col-span-4 space-y-6">
              <div className="inline-flex items-center gap-2 bg-accent/10 text-accent font-semibold px-4 py-2 rounded-full text-sm">
                <Zap className="w-4 h-4" />
                Free Diagnostic Tool
              </div>
              <h2 className="text-3xl md:text-4xl font-bold leading-tight">
                What's Your Courage Value Score?
              </h2>
              <p className="text-lg text-muted-foreground">
                Discover your hidden rejection barriers in 2 minutes. Get a personalized score 
                and a detailed breakdown of what's holding you back from bold leadership.
              </p>
              <ul className="space-y-3">
                {[
                  { icon: Shield, text: "Identify your #1 CAN'T barrier" },
                  { icon: TrendingUp, text: "See what bold decisions are really worth" },
                  { icon: Zap, text: "Get a personalized courage action plan" },
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <item.icon className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">{item.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Signup Form */}
            <div className="lg:col-span-5 bg-card border-2 border-accent/20 rounded-2xl p-8 shadow-lg">
              {isSuccess ? (
                <div className="text-center space-y-4 py-6">
                  <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
                    <CheckCircle className="w-8 h-8 text-accent" />
                  </div>
                  <h3 className="text-2xl font-bold">You're All Set!</h3>
                  <p className="text-muted-foreground">
                    Your personalized Courage Calculator is ready.
                  </p>
                  <Link to="/rejection-advantage/value-score">
                    <Button className="bg-accent hover:bg-accent/90 text-accent-foreground mt-2">
                      Take the Calculator Now
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              ) : (
                <>
                  <h3 className="text-2xl font-bold mb-2">Get Your Free Score</h3>
                  <p className="text-muted-foreground mb-6">
                    Join 500+ leaders who've discovered their courage blind spots. Takes 2 minutes.
                  </p>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                      type="text"
                      placeholder="Your first name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={100}
                      className="h-12"
                      aria-label="Your first name"
                      autoComplete="given-name"
                    />
                    <Input
                      type="email"
                      placeholder="Your best email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      maxLength={255}
                      className="h-12"
                      aria-label="Your email address"
                      autoComplete="email"
                    />
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full h-12 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-base"
                    >
                      {isSubmitting ? (
                        "Sending..."
                      ) : (
                        <>
                          Discover My Score
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </>
                      )}
                    </Button>
                    <p className="text-xs text-muted-foreground text-center">
                      We respect your privacy. Unsubscribe anytime.
                    </p>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LeadMagnet;