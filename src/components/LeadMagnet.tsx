import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Download, CheckCircle, ArrowRight, Zap } from "lucide-react";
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
    <section className="py-28 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-dark-section" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary/8 rounded-full blur-[100px] pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Book image */}
            <motion.div
              initial={{ opacity: 0, rotate: -5, scale: 0.9 }}
              whileInView={{ opacity: 1, rotate: -3, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-3 hidden lg:flex justify-center"
            >
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-br from-primary/30 to-secondary/20 rounded-2xl blur-xl" />
                <img
                  src={bookCover}
                  alt="The Focused Leader's Starter Guide"
                  className="relative w-52 rounded-lg shadow-[var(--shadow-dramatic)] border-2 border-primary/20 hover:rotate-0 transition-transform duration-500"
                  loading="lazy"
                />
              </div>
            </motion.div>

            {/* Value prop */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-4 space-y-6"
            >
              <div className="inline-flex items-center gap-2 bg-primary/15 text-primary font-bold px-4 py-2 rounded-full text-sm border border-primary/25">
                <Zap className="w-4 h-4" />
                Free Resource
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black leading-tight text-dark-section-foreground font-heading">
                The Focused Leader's
                <span className="block text-gradient">Starter Guide</span>
              </h2>
              <p className="text-lg text-dark-section-foreground/60 font-body">
                5 actionable steps to align your faith, sharpen your leadership, and build 
                systems that protect your mission.
              </p>
              <ul className="space-y-3">
                {[
                  "Clarify your calling in under 10 minutes",
                  "The #1 compliance mistake agency owners make",
                  "How to lead with conviction, not compromise",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-dark-section-foreground/70 font-body">{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Form */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="lg:col-span-5"
            >
              <div className="bg-card border-2 border-primary/20 rounded-2xl p-8 shadow-[var(--shadow-dramatic)]">
                {isSuccess ? (
                  <div className="text-center space-y-4 py-6">
                    <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                      <CheckCircle className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-2xl font-black font-heading">You're All Set!</h3>
                    <p className="text-muted-foreground font-body">
                      Your free guide is on its way to{" "}
                      <span className="font-medium text-foreground">{email}</span>.
                    </p>
                    <a href={GUIDE_URL} target="_blank" rel="noopener noreferrer">
                      <Button className="bg-primary hover:bg-primary/90 text-primary-foreground mt-2 font-bold">
                        <Download className="w-4 h-4 mr-2" />
                        Download Now
                      </Button>
                    </a>
                  </div>
                ) : (
                  <>
                    <h3 className="text-2xl font-black mb-2 font-heading">Get Your Free Guide</h3>
                    <p className="text-muted-foreground mb-6 font-body">
                      Join 500+ leaders. No spam, ever.
                    </p>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <Input
                        type="text"
                        placeholder="Your first name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={100}
                        className="h-13 border-2 focus:border-primary"
                      />
                      <Input
                        type="email"
                        placeholder="Your best email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        maxLength={255}
                        className="h-13 border-2 focus:border-primary"
                      />
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full h-13 bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold text-base hover:shadow-[0_20px_40px_-12px_hsl(18,85%,52%/0.3)] transition-all duration-300"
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
                      <p className="text-xs text-muted-foreground text-center font-body">
                        We respect your privacy. Unsubscribe anytime.
                      </p>
                    </form>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LeadMagnet;
