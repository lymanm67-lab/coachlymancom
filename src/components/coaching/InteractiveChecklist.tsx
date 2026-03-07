import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { CheckSquare, Square, ArrowRight, Target } from "lucide-react";
import { buttonSpring } from "@/lib/motion";
import ScrollReveal from "@/components/ScrollReveal";

const MotionButton = motion.create(Button);

const checklistItems = [
  "I'm juggling 3+ tools to manage my coaching practice",
  "I want proven frameworks I can use with clients immediately",
  "I need a mentor who has built what I'm trying to build",
  "I struggle with packaging, positioning, or communicating my value",
  "I know I could serve more clients if I had better systems",
  "I want to build a coaching business, not just have coaching clients",
];

const getCTA = (count: number) => {
  if (count === 0) return null;
  if (count <= 2)
    return {
      message: "You're feeling the gaps. A free platform account could be your first step forward.",
      urgency: "low",
    };
  if (count <= 4)
    return {
      message: "You're ready for a system. The Focused Driven platform was built to solve exactly this.",
      urgency: "medium",
    };
  return {
    message: "You checked almost everything — this platform and mentorship were built for coaches exactly like you.",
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
    <section className="py-20 bg-gradient-to-b from-accent/[0.04] via-background to-accent/[0.06]">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          <ScrollReveal>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-center mb-3">
              Sound Like You?
            </h2>
            <p className="font-body text-center text-muted-foreground mb-10 max-w-xl mx-auto">
              Check every statement that resonates. Be honest — your coaching business deserves better tools.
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
                    : "border-border/40 bg-card hover:border-accent/20 hover:bg-muted/50"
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
                  <Square className="w-5 h-5 text-muted-foreground/30 flex-shrink-0 mt-0.5" />
                )}
                <span className={`font-body ${checked.has(i) ? "text-foreground" : "text-muted-foreground"}`}>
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
                className="rounded-2xl border border-accent/20 bg-accent/[0.05] p-6 text-center"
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
                          i < checked.size ? "bg-accent" : "bg-muted"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="font-body text-muted-foreground mb-4">
                  {cta.message}
                </p>
                <a href="https://www.focuseddriven.com/account/signup" target="_blank" rel="noopener noreferrer">
                  <MotionButton
                    size="lg"
                    {...buttonSpring}
                    className={cta.urgency === "high" ? "btn-premium" : ""}
                    variant={cta.urgency === "high" ? "default" : "outline"}
                  >
                    <Target className="w-5 h-5 mr-2" />
                    {cta.urgency === "high" ? "Start Your Practice Free" : "Explore the Platform"}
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
