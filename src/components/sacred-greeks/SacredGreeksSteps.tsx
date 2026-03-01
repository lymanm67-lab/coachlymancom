import { ArrowRight } from "lucide-react";
import pathwayIdentity from "@/assets/pathway-identity.jpg";

const steps = [
  { number: "01", title: "Choose Your Path", description: "Student, alumni, pastor, or parent — we meet you where you are in your journey." },
  { number: "02", title: "Start Today's Devotional", description: "Daily Scripture and reflection tailored to the realities of Greek life." },
  { number: "03", title: "Track Your Growth", description: "See progress with the P.R.O.O.F. framework, achievements, and spiritual milestones." },
];

const SacredGreeksSteps = () => (
  <section className="py-20 relative overflow-hidden">
    {/* Subtle background image */}
    <div className="absolute inset-0 opacity-[0.04]">
      <img src={pathwayIdentity} alt="" className="w-full h-full object-cover" loading="lazy" />
    </div>
    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
          <p className="text-lg text-muted-foreground">
            Your daily companion for navigating faith and Greek life — in 3 simple steps
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="text-center relative">
              <div className="text-5xl font-black text-accent/15 mb-2">{step.number}</div>
              <h3 className="text-xl font-bold mb-3">{step.title}</h3>
              <p className="text-muted-foreground">{step.description}</p>
              {index < steps.length - 1 && (
                <ArrowRight className="hidden md:block absolute top-8 -right-4 w-6 h-6 text-accent/30" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksSteps;
