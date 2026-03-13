import { motion } from "framer-motion";
import { staggerContainer, fadeUp, textReveal, lineGrow } from "@/lib/motion";
import { UserPlus, Layers, Rocket, Trophy } from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    number: "01",
    title: "Sign Up & Set Up Your Practice",
    description: "Create your free account, customize your coach profile, and explore the 15+ frameworks available. Your coaching practice is live in minutes.",
    duration: "Day 1 · Free",
  },
  {
    icon: Layers,
    number: "02",
    title: "Master the Frameworks",
    description: "Dive into GROW, OSCAR, Wheel of Life, and our proprietary I WILL™ framework. The Clarity Guide™ AI helps you choose the right methodology for each client.",
    duration: "Week 1–2",
  },
  {
    icon: Rocket,
    number: "03",
    title: "Grow with Mentorship",
    description: "Apply for 1:1 mentorship with Dr. Montgomery. Get direct coaching on client acquisition, positioning strategy, framework mastery, and building your brand.",
    duration: "Ongoing",
  },
  {
    icon: Trophy,
    number: "04",
    title: "Scale Your Impact",
    description: "With systems in place and mentorship guiding you, scale to more clients, greater value, and deeper impact. Many coaches double their revenue within 6 months.",
    duration: "6+ Months",
  },
];

const CoachingJourney = () => (
  <section className="py-24 bg-gradient-to-b from-accent/[0.04] via-background to-secondary/[0.04]">
    <div className="container mx-auto px-4">
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        className="max-w-4xl mx-auto text-center mb-16"
      >
        <motion.div variants={lineGrow} className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mb-6 rounded-full mx-auto" />
        <motion.h2 variants={textReveal} className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
          Your Path to a{" "}
          <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">Thriving Practice</span>
        </motion.h2>
        <motion.p variants={fadeUp} className="font-body text-muted-foreground max-w-2xl mx-auto">
          Here&apos;s exactly how coaches go from getting started to building a scalable, impactful coaching business.
        </motion.p>
      </motion.div>

      <div className="max-w-4xl mx-auto relative">
        {/* Vertical connecting line */}
        <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-accent/30 via-secondary/20 to-accent/30 hidden sm:block" />

        <motion.div
          variants={staggerContainer(0.2)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="space-y-12 md:space-y-16"
        >
          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isEven = idx % 2 === 0;
            return (
              <motion.div
                key={step.number}
                variants={fadeUp}
                className={`relative flex flex-col sm:flex-row items-start gap-6 ${
                  isEven ? "md:flex-row" : "md:flex-row-reverse"
                }`}
              >
                {/* Timeline dot */}
                <div className="absolute left-8 md:left-1/2 -translate-x-1/2 hidden sm:flex">
                  <motion.div
                    className="w-4 h-4 rounded-full bg-gradient-to-br from-accent to-secondary border-4 border-background"
                    whileInView={{ scale: [0, 1.3, 1] }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: idx * 0.15 }}
                  />
                </div>

                {/* Content card */}
                <div className={`flex-1 ${isEven ? "md:pr-12 md:text-right" : "md:pl-12"} sm:pl-20 md:pl-0`}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    transition={{ type: "spring", stiffness: 300 }}
                    className="rounded-2xl border border-border/40 bg-card p-6 card-elevated"
                  >
                    <div className={`flex items-center gap-3 mb-3 ${isEven ? "md:justify-end" : ""}`}>
                      <div className="w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center">
                        <Icon className="w-5 h-5 text-accent" />
                      </div>
                      <span className="text-xs font-bold text-accent/60 uppercase tracking-widest">
                        Step {step.number}
                      </span>
                    </div>
                    <h3 className="font-heading text-lg md:text-xl font-bold mb-2">{step.title}</h3>
                    <p className="font-body text-muted-foreground text-sm leading-relaxed mb-3">
                      {step.description}
                    </p>
                    <span className="inline-block text-xs font-medium text-accent bg-accent/10 px-3 py-1 rounded-full">
                      {step.duration}
                    </span>
                  </motion.div>
                </div>

                {/* Spacer for opposite side */}
                <div className="flex-1 hidden md:block" />
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </div>
  </section>
);

export default CoachingJourney;
