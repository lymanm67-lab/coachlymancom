import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Download, CheckCircle, ArrowRight } from "lucide-react";
import bookCover from "@/assets/sacred-not-sinful-book-cover.jpg";

const GUIDE_URL = "/free-guide";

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
        .insert({ email: email.trim().toLowerCase(), name: name.trim() || null, source: "lead_magnet" });

      if (error) {
        if (error.code === "23505") {
          setIsSuccess(true);
        } else {
          throw error;
        }
      } else {
        setIsSuccess(true);
      }

      toast({
        title: "You're in!",
        description: "Check your inbox for the free guide.",
      });
    } catch (err: any) {
      console.error("Subscription error:", err);
      toast({
        title: "Something went wrong",
        description: "Please try again or email us at info@coachlyman.com",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="py-24 bg-muted/30 relative overflow-hidden" aria-label="Free guide download">
      {/* Decorative element */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-accent/5 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-secondary/5 rounded-full translate-y-1/2 -translate-x-1/2" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-5xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Left: Book/Guide Image */}
            <div className="lg:col-span-3 hidden lg:flex justify-center">
              <div className="relative">
                <div className="absolute -inset-3 bg-gradient-to-br from-accent/30 to-secondary/20 rounded-2xl blur-xl" />
                <img
                  src={bookCover}
                  alt="The Focused Leader's Starter Guide"
                  className="relative w-48 rounded-lg shadow-2xl border-2 border-accent/20 transform -rotate-3 hover:rotate-0 transition-transform duration-500"
                  loading="lazy"
                  width={192}
                  height={288}
                />
              </div>
            </div>

            {/* Middle: Value Proposition */}
            <div className="lg:col-span-4 space-y-6">
              <div className="inline-flex items-center gap-2 bg-accent/10 text-accent font-semibold px-4 py-2 rounded-full text-sm">
                <Download className="w-4 h-4" />
                Free Resource
              </div>
              <h2 className="text-3xl md:text-4xl font-bold leading-tight">
                The Focused Leader's Starter Guide
              </h2>
              <p className="text-lg text-muted-foreground">
                5 actionable steps to align your faith, sharpen your leadership, and build 
                systems that protect your mission — whether you lead an agency, a ministry, or a movement.
              </p>
              <ul className="space-y-3">
                {[
                  "Clarify your calling in under 10 minutes",
                  "The #1 compliance mistake agency owners make",
                  "How to lead with conviction, not compromise",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">{item}</span>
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
                    Your free guide is on its way. Check your inbox at{" "}
                    <span className="font-medium text-foreground">{email}</span>.
                  </p>
                  <a href={GUIDE_URL} target="_blank" rel="noopener noreferrer">
                    <Button className="bg-accent hover:bg-accent/90 text-accent-foreground mt-2">
                      <Download className="w-4 h-4 mr-2" />
                      Download Now
                    </Button>
                  </a>
                </div>
              ) : (
                <>
                  <h3 className="text-2xl font-bold mb-2">Get Your Free Guide</h3>
                  <p className="text-muted-foreground mb-6">
                    Join 500+ leaders who've downloaded this guide. No spam, ever.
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
                          Send Me the Guide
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