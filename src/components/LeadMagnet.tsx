import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Download, CheckCircle, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import bookCover from "@/assets/sacred-not-sinful-book.jpg";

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
        if (error.code === "23505") setIsSuccess(true);
        else throw error;
      } else {
        setIsSuccess(true);
      }
      toast({ title: "You're in!", description: "Check your inbox for the free guide." });
    } catch (err: any) {
      console.error("Subscription error:", err);
      toast({ title: "Something went wrong", description: "Please try again or email us at info@coachlyman.com", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="py-28 bg-dark-section relative overflow-hidden">
      {/* Ambient glows */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-accent/8 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/5 rounded-full blur-[80px] pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left: Visual + value proposition */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              <div className="flex items-start gap-6">
                {/* Book cover */}
                <div className="hidden sm:block relative flex-shrink-0">
                  <div className="absolute -inset-3 bg-accent/15 rounded-xl blur-xl" />
                  <img
                    src={bookCover}
                    alt="The Focused Leader's Starter Guide"
                    className="relative w-32 rounded-lg shadow-2xl border border-accent/20 transform -rotate-3 hover:rotate-0 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>
                <div>
                  <div className="inline-flex items-center gap-2 bg-accent/15 text-accent font-semibold px-4 py-2 rounded-full text-sm mb-4">
                    <Download className="w-4 h-4" />
                    Free Resource
                  </div>
                  <h2 className="text-dark-section-foreground mb-4">
                    The Focused Leader's{" "}
                    <span className="text-gradient">Starter Guide</span>
                  </h2>
                </div>
              </div>

              <p className="text-lg text-dark-section-foreground/70 leading-relaxed">
                5 actionable steps to align your faith, sharpen your leadership, and build systems that protect your mission.
              </p>

              <ul className="space-y-3">
                {[
                  "Clarify your calling in under 10 minutes",
                  "The #1 compliance mistake agency owners make",
                  "How to lead with conviction, not compromise",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                    <span className="text-dark-section-foreground/80">{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Right: Signup form — glassmorphism card */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="glass rounded-2xl p-8 md:p-10"
            >
              {isSuccess ? (
                <div className="text-center space-y-4 py-6">
                  <div className="w-16 h-16 rounded-full bg-accent/15 flex items-center justify-center mx-auto">
                    <CheckCircle className="w-8 h-8 text-accent" />
                  </div>
                  <h3 className="text-2xl font-heading text-dark-section-foreground">You're All Set!</h3>
                  <p className="text-dark-section-foreground/70">
                    Your free guide is on its way to{" "}
                    <span className="font-medium text-dark-section-foreground">{email}</span>.
                  </p>
                  <a href={GUIDE_URL} target="_blank" rel="noopener noreferrer">
                    <Button className="btn-premium mt-2">
                      <Download className="w-4 h-4 mr-2" />
                      Download Now
                    </Button>
                  </a>
                </div>
              ) : (
                <>
                  <h3 className="text-2xl font-heading text-dark-section-foreground mb-2">Get Your Free Guide</h3>
                  <p className="text-dark-section-foreground/60 mb-6">
                    Join 500+ leaders who've downloaded this guide. No spam, ever.
                  </p>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                      type="text"
                      placeholder="Your first name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={100}
                      className="h-12 bg-dark-section-foreground/5 border-dark-section-foreground/15 text-dark-section-foreground placeholder:text-dark-section-foreground/40"
                    />
                    <Input
                      type="email"
                      placeholder="Your best email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      maxLength={255}
                      className="h-12 bg-dark-section-foreground/5 border-dark-section-foreground/15 text-dark-section-foreground placeholder:text-dark-section-foreground/40"
                    />
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full h-12 btn-premium font-semibold text-base"
                    >
                      {isSubmitting ? "Sending..." : (
                        <>
                          Send Me the Guide
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </>
                      )}
                    </Button>
                    <p className="text-xs text-dark-section-foreground/40 text-center">
                      We respect your privacy. Unsubscribe anytime.
                    </p>
                  </form>
                </>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LeadMagnet;
