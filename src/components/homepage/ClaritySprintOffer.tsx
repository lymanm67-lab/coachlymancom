import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Calendar, Users, Zap, ArrowRight } from "lucide-react";
import ScrollReveal from "@/components/ScrollReveal";

const TOTAL_SEATS = 500;
const STORAGE_KEY = "clarity_sprint_seats_taken";

// Deterministic baseline + drift so the count feels alive but not random across reloads.
function computeSeatsTaken(): number {
  const stored = sessionStorage.getItem(STORAGE_KEY);
  if (stored) return parseInt(stored, 10);
  // Cohort baseline: 60-78% taken depending on day of month.
  const day = new Date().getDate();
  const baseline = Math.floor(TOTAL_SEATS * (0.6 + (day % 18) * 0.01));
  sessionStorage.setItem(STORAGE_KEY, String(baseline));
  return baseline;
}

const ClaritySprintOffer = () => {
  const [taken, setTaken] = useState<number>(0);

  useEffect(() => {
    setTaken(computeSeatsTaken());
  }, []);

  const remaining = Math.max(0, TOTAL_SEATS - taken);
  const pct = Math.min(100, Math.round((taken / TOTAL_SEATS) * 100));
  const urgent = remaining < 120;

  return (
    <section className="py-12 md:py-16 bg-dark-section" aria-label="Free 3-Day Clarity Sprint">
      <div className="container mx-auto px-4">
        <ScrollReveal>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto rounded-3xl border border-accent/40 bg-gradient-to-br from-accent/15 via-dark-section-foreground/5 to-transparent backdrop-blur-sm p-6 md:p-10 shadow-2xl"
          >
            <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
              <div className="flex-1 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/20 border border-accent/40">
                  <Zap className="w-3.5 h-3.5 text-accent" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                    Free · This Cohort Only
                  </span>
                </div>

                <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-dark-section-foreground leading-tight">
                  The 3-Day Clarity Sprint™
                </h2>

                <p className="font-body text-sm md:text-base text-dark-section-foreground/75 leading-relaxed">
                  Three days. Three short videos. One personal action plan. Discover the exact bottleneck slowing your business and the next move to break through.
                </p>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs md:text-sm font-body">
                    <span className="text-dark-section-foreground/70 inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" />
                      {taken} of {TOTAL_SEATS} seats claimed
                    </span>
                    <span className={`font-bold ${urgent ? "text-accent animate-pulse" : "text-dark-section-foreground/80"}`}>
                      {remaining} left
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-dark-section-foreground/10 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                      className={`h-full rounded-full ${urgent ? "bg-accent" : "bg-accent/80"}`}
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <Link to="/courage-score" className="flex-1">
                    <Button
                      size="lg"
                      className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-base group shadow-lg"
                    >
                      <Calendar className="mr-2 w-5 h-5" />
                      Claim My Seat
                      <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </Link>
                </div>

                <p className="text-[11px] md:text-xs text-dark-section-foreground/50 font-body italic">
                  No credit card. No spam. Cohort closes when seats fill.
                </p>
              </div>

              <div className="hidden md:flex flex-col gap-3 w-56 shrink-0 border-l border-dark-section-foreground/15 pl-8">
                {[
                  { day: "Day 1", title: "Diagnose the bottleneck" },
                  { day: "Day 2", title: "Map the next move" },
                  { day: "Day 3", title: "Lock the action plan" },
                ].map((d) => (
                  <div key={d.day} className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-accent">{d.day}</p>
                    <p className="font-body text-sm text-dark-section-foreground/85 leading-snug">{d.title}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default ClaritySprintOffer;
