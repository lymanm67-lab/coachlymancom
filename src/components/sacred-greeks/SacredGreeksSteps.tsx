import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const steps = [
  { number: "01", title: "Choose Your Path", description: "Student, alumni, pastor, or parent — we meet you where you are in your journey." },
  { number: "02", title: "Start Today's Devotional", description: "Daily Scripture and reflection tailored to the realities of Greek life." },
  { number: "03", title: "Track Your Growth", description: "See progress with the P.R.O.O.F. framework, achievements, and spiritual milestones." },
];

const SacredGreeksSteps = () => (
  <section className="py-24 relative overflow-hidden">
    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-secondary mb-4">
            Simple & Powerful
          </span>
          <h2 className="text-3xl md:text-5xl font-bold mb-4">How It Works</h2>
          <p className="text-lg text-muted-foreground">
            Your daily companion for navigating faith and Greek life — in 3 simple steps
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              className="relative text-center group"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.15 }}
            >
              {/* Big number background */}
              <div className="text-8xl font-black text-gradient opacity-20 leading-none mb-[-1rem] select-none">
                {step.number}
              </div>
              <div className="relative bg-card border-2 border-border rounded-2xl p-6 group-hover:border-primary/40 transition-all group-hover:shadow-[var(--shadow-elegant)]">
                <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{step.description}</p>
              </div>
              {index < steps.length - 1 && (
                <ArrowRight className="hidden md:block absolute top-1/2 -right-5 w-6 h-6 text-primary/40" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksSteps;
