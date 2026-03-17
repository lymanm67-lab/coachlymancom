import { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, CheckCircle, Star } from "lucide-react";
import { toast } from "sonner";

const stats = [
  { target: 50000, suffix: "+", label: "Leaders Coached" },
  { target: 7, suffix: "", label: "Bestselling Books" },
  { target: 42, suffix: "+", label: "Organizations Transformed" },
  { target: 30, suffix: "+", label: "Years of Impact" },
];

const useCountUp = (target: number, duration: number = 2) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState(0);
  const isInView = useInView(ref, { once: true, amount: 0.5 });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const step = target / (duration * 60);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [isInView, target, duration]);

  return { ref, count };
};

const CountStat = ({ target, suffix, label }: { target: number; suffix: string; label: string }) => {
  const { ref, count } = useCountUp(target);
  
  const displayValue = target >= 1000 
    ? count.toLocaleString() 
    : count;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="flex items-center gap-2 sm:gap-0"
    >
      <div className="flex items-baseline gap-1.5 sm:px-6">
        <span ref={ref} className="font-heading text-xl sm:text-2xl font-bold text-white drop-shadow-md">
          {displayValue}{suffix}
        </span>
        <span className="text-white/80 text-sm font-body font-medium">
          {label}
        </span>
      </div>
    </motion.div>
  );
};

const SocialProofBar = () => {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleCapture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || submitting) return;
    setSubmitting(true);
    try {
      const { error } = await supabase
        .from("email_subscribers")
        .insert({ email: email.trim().toLowerCase(), source: "social_proof_bar" });
      if (error && error.code !== "23505") throw error;
      setSubmitted(true);
      toast.success("You're in! Check your inbox.");
    } catch {
      toast.error("Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="relative bg-gradient-to-r from-accent via-primary-glow to-secondary overflow-hidden" aria-label="Social proof statistics">
      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 opacity-10" style={{
        backgroundImage: `repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(255,255,255,0.1) 40px, rgba(255,255,255,0.1) 41px)`,
      }} />
      <div className="container mx-auto px-4 relative z-10">
        {/* Stats row */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-0 pt-6 sm:pt-5 pb-2">
          {stats.map((stat, i) => (
            <div key={stat.label} className="flex items-center gap-2 sm:gap-0">
              <CountStat target={stat.target} suffix={stat.suffix} label={stat.label} />
              {i < stats.length - 1 && (
                <span className="hidden sm:block text-white/30 text-lg font-light select-none">
                  |
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Star rating row */}
        <div className="flex items-center justify-center gap-1.5 sm:gap-2 pb-2 pt-1 flex-wrap">
          <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-yellow-400 text-yellow-400" />
            ))}
          </div>
          <span className="text-white/80 text-xs sm:text-sm font-body font-medium">4.9/5 · Rated by 500+ leaders</span>
        </div>

        {/* Inline email capture */}
        <div className="flex justify-center pb-5 pt-1">
          {submitted ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-2 text-white font-medium text-sm">
              <CheckCircle className="w-4 h-4" />
              You're on the list — check your inbox!
            </motion.div>
          ) : (
            <form onSubmit={handleCapture} className="flex items-center gap-2 w-full max-w-md">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Get your free Courage Score →"
                className="flex-1 h-9 px-3 rounded-lg bg-white/15 border border-white/25 text-white placeholder:text-white/60 text-sm font-body focus:outline-none focus:ring-2 focus:ring-white/40 backdrop-blur-sm"
                aria-label="Email for Courage Score"
                autoComplete="email"
              />
              <button
                type="submit"
                disabled={submitting}
                className="h-9 px-4 rounded-lg bg-white text-accent font-semibold text-sm hover:bg-white/90 transition-colors disabled:opacity-60 flex items-center gap-1 shrink-0"
              >
                {submitting ? "..." : <>Get it <ArrowRight className="w-3 h-3" /></>}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default SocialProofBar;
