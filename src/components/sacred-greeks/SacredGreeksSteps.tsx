import { motion } from "framer-motion";
import pathwayIdentity from "@/assets/pathway-identity.jpg";

const steps = [
  { number: "01", title: "Choose Your Path", description: "Student, alumni, pastor, or parent — we meet you where you are in your journey." },
  { number: "02", title: "Start Today's Devotional", description: "Daily Scripture and reflection tailored to the realities of Greek life." },
  { number: "03", title: "Track Your Growth", description: "See progress with the P.R.O.O.F. framework — Pledging, Rituals, Oaths, Obscurity, Founders — plus achievements and spiritual milestones." },
];

const SacredGreeksSteps = () => (
  <section className="py-0 overflow-hidden">
    <div className="grid lg:grid-cols-2 min-h-[500px]">
      {/* Full-bleed image */}
      <div className="relative h-64 lg:h-auto">
        <img src={pathwayIdentity} alt="Faith and Greek life integration" className="absolute inset-0 w-full h-full object-cover" loading="lazy" width={1200} height={800} />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-background/20 hidden lg:block" />
        <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent lg:hidden" />
      </div>

      {/* Steps content */}
      <div className="flex items-center bg-background px-8 lg:px-16 xl:px-24 py-16">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-lg w-full"
        >
          <div className="w-12 h-1 bg-accent mb-6 rounded-full" />
          <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4 leading-tight">How It Works</h2>
          <p className="text-muted-foreground font-body mb-10">
            Your daily companion for navigating faith and Greek life — in 3 simple steps
          </p>

          <div className="space-y-8">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: 15 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.2 + index * 0.1 }}
                className="flex gap-6 items-start"
              >
                <span className="text-4xl font-heading font-bold text-accent/20 leading-none flex-shrink-0 w-12">
                  {step.number}
                </span>
                <div className="border-l-2 border-accent/20 pl-6">
                  <h3 className="font-heading text-xl font-bold mb-2">{step.title}</h3>
                  <p className="text-muted-foreground font-body leading-relaxed">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  </section>
);

export default SacredGreeksSteps;
