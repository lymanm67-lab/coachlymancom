import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { fadeUp, staggerContainer } from "@/lib/motion";
import ScrollReveal from "@/components/ScrollReveal";
import { ArrowRight, Sparkles, BookOpen, Rocket, Award, Crown } from "lucide-react";

const rungs = [
  {
    icon: Sparkles,
    label: "Start Free",
    price: "FREE",
    title: "Courage Score Quiz",
    desc: "Discover where you're stuck in 3 minutes.",
    cta: "Take the quiz",
    href: "/courage-score",
    accent: "text-accent",
    border: "border-accent/40",
  },
  {
    icon: BookOpen,
    label: "Starter",
    price: "$27",
    title: "7-Minute Success Journal",
    desc: "Daily ritual to lock in clarity and momentum.",
    cta: "Get the journal",
    href: "/funnel/7-minute-success-journal",
    accent: "text-amber-400",
    border: "border-amber-400/40",
  },
  {
    icon: Rocket,
    label: "Core Program",
    price: "$497+",
    title: "Focused & Driven Agency™",
    desc: "Build a compliant, scalable agency in 90 days.",
    cta: "See the program",
    href: "/funnel/focused-driven-agency",
    accent: "text-teal-400",
    border: "border-teal-400/40",
    featured: true,
  },
  {
    icon: Award,
    label: "Advanced",
    price: "$2,500+",
    title: "FocusOS HR + Certification",
    desc: "Full operating system plus credentialed certification.",
    cta: "Apply now",
    href: "/certification",
    accent: "text-yellow-400",
    border: "border-yellow-400/40",
  },
  {
    icon: Crown,
    label: "1-on-1",
    price: "$10K+",
    title: "Private Coaching with Dr. Lyman",
    desc: "Direct access. Custom strategy. Quarterly results.",
    cta: "Book a strategy call",
    href: "/strategy-call",
    accent: "text-accent",
    border: "border-accent/60",
  },
];

const ValueLadder = () => {
  return (
    <section className="py-16 md:py-24 bg-dark-section" aria-label="Value ladder">
      <div className="container mx-auto px-4">
        <ScrollReveal>
          <div className="text-center max-w-2xl mx-auto mb-10 md:mb-14">
            <p className="text-accent font-bold uppercase tracking-[0.2em] text-xs md:text-sm font-body mb-3">
              Your Path Forward
            </p>
            <h2 className="font-heading text-3xl md:text-5xl font-bold text-dark-section-foreground leading-tight">
              Start where you are. Grow at your pace.
            </h2>
            <p className="font-body text-sm md:text-base text-dark-section-foreground/65 mt-4">
              Five clear steps from first click to private coaching. No guesswork.
            </p>
          </div>
        </ScrollReveal>

        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="grid gap-4 md:gap-5 grid-cols-1 md:grid-cols-2 lg:grid-cols-5 max-w-7xl mx-auto"
        >
          {rungs.map((r, i) => {
            const Icon = r.icon;
            return (
              <motion.div key={r.title} variants={fadeUp} className="h-full">
                <Link
                  to={r.href}
                  className={`group relative h-full flex flex-col p-5 md:p-6 rounded-2xl border ${r.border} bg-dark-section-foreground/5 hover:bg-dark-section-foreground/10 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${r.featured ? "ring-2 ring-teal-400/40" : ""}`}
                >
                  {r.featured && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-teal-400 text-dark-section">
                      Most Popular
                    </span>
                  )}
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center bg-dark-section-foreground/10 ${r.accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-dark-section-foreground/50">
                      Step {i + 1}
                    </span>
                  </div>
                  <p className={`text-xs font-bold uppercase tracking-wider ${r.accent} mb-1`}>{r.label}</p>
                  <p className="font-heading text-2xl font-bold text-dark-section-foreground mb-1">{r.price}</p>
                  <h3 className="font-heading text-base font-bold text-dark-section-foreground mb-2">{r.title}</h3>
                  <p className="font-body text-xs text-dark-section-foreground/65 mb-4 flex-1">{r.desc}</p>
                  <div className={`flex items-center gap-1 text-xs font-semibold ${r.accent} group-hover:gap-2 transition-all`}>
                    {r.cta} <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>

        <ScrollReveal>
          <p className="text-center text-xs md:text-sm text-dark-section-foreground/50 font-body italic mt-8 max-w-xl mx-auto">
            Most clients start at Step 1 or 2. The ladder exists so you never feel pushed past where you're ready.
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default ValueLadder;
