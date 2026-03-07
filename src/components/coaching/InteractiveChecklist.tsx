import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CheckSquare, Square, ArrowRight, Calendar } from "lucide-react";
import { buttonSpring } from "@/lib/motion";
import ScrollReveal from "@/components/ScrollReveal";

const MotionButton = motion.create(Button);

const checklistItems = [
  "Life feels scattered and I need a reset",
  "I'm a high performer who wants to achieve more with less stress",
  "I want biblical, practical clarity — not just motivation",
  "I'm ready to take action once I know what to do next",
  "I've been stuck in the same patterns for too long",
  "I know I'm capable of more but can't seem to break through",
];

const getCTA = (count: number) => {
  if (count === 0) return null;
  if (count <= 2)
    return {
      message: "You're starting to feel the pull. A free clarity call could confirm your next step.",
      urgency: "low",
    };
  if (count <= 4)
    return {
      message: "You're in the growth zone. Coaching will accelerate what you're already sensing.",
      urgency: "medium",
    };
  return {
    message: "You checked almost everything — this coaching was built for someone exactly like you.",
    urgency: "high",
  };
};

const InteractiveChecklist = () => {
  const [checked, setChecked] = useState<Set<number>>(new Set());

  const toggle = (index: number) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const cta = getCTA(checked.size);

  return (
    <section className="py-20 relative overflow-hidden bg-gradient-to-br from-[#0d1321] via-[#131b2e] to-[#17203a]">
      <div className="absolute top-10 right-[10%] w-64 h-64 bg-accent/[0.06] rounded-full blur-3xl" />
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto">
          <ScrollReveal>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-center mb-3 text-dark-section-foreground">
              Is This For You?
            </h2>
            <p className="font-body text-center text-dark-section-foreground/60 mb-10 max-w-xl mx-auto">
              Check every statement that resonates. Be honest — this is for you, not us.
            </p>
          </ScrollReveal>

          <div className="space-y-3 mb-8">
            {checklistItems.map((item, i) => (
              <motion.button
                key={i}
                onClick={() => toggle(i)}
                className={`w-full flex items-start gap-4 rounded-xl border p-4 text-left transition-all duration-300 ${
                  checked.has(i)
                    ? "border-accent/40 bg-accent/10"
                    : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.05]"
                }`}
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                {checked.has(i) ? (
                  <CheckSquare className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-5 h-5 text-dark-section-foreground/30 flex-shrink-0 mt-0.5" />
                )}
                <span className={`font-body ${checked.has(i) ? "text-dark-section-foreground" : "text-dark-section-foreground/70"}`}>
                  {item}
                </span>
              </motion.button>
            ))}
          </div>

          {/* Dynamic result */}
          <AnimatePresence mode="wait">
            {cta && (
              <motion.div
                key={checked.size > 4 ? "high" : checked.size > 2 ? "med" : "low"}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="rounded-2xl border border-accent/20 bg-white/[0.05] backdrop-blur-sm p-6 text-center"
              >
                <div className="flex items-center justify-center gap-2 mb-3">
                  <span className="text-sm font-bold text-accent">
                    {checked.size} of {checklistItems.length} checked
                  </span>
                  <div className="flex gap-1">
                    {Array.from({ length: checklistItems.length }).map((_, i) => (
                      <div
                        key={i}
                        className={`w-2 h-2 rounded-full transition-all ${
                          i < checked.size ? "bg-accent" : "bg-white/20"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="font-body text-dark-section-foreground/80 mb-4">
                  {cta.message}
                </p>
                <a href="https://www.focusosapp.com" target="_blank" rel="noopener noreferrer">
                  <MotionButton
                    size="lg"
                    {...buttonSpring}
                    className={cta.urgency === "high" ? "btn-premium" : ""}
                    variant={cta.urgency === "high" ? "default" : "outline"}
                  >
                    <Calendar className="w-5 h-5 mr-2" />
                    {cta.urgency === "high" ? "Book Your Free Clarity Call Now" : "Schedule a Clarity Call"}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </MotionButton>
                </a>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default InteractiveChecklist;
