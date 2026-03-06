import AnimatedCounter from "@/components/AnimatedCounter";
import ScrollReveal from "@/components/ScrollReveal";

const metrics = [
  { target: 50000, suffix: "+", label: "Coached & Trained Worldwide" },
  { target: 30, suffix: "+", label: "Organizations Served" },
  { target: 25, suffix: "+", label: "Years of Experience" },
  { target: 7, suffix: "", label: "Published Books" },
];

const ImpactMetrics = () => {
  return (
    <section className="py-16 md:py-20 bg-dark-section text-dark-section-foreground relative overflow-hidden">
      {/* Subtle accent glow */}
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-accent rounded-full blur-[120px]" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <ScrollReveal>
          <p className="text-center text-sm uppercase tracking-[0.2em] text-accent font-body font-semibold mb-3">
            Proven Results
          </p>
          <h2 className="text-center font-heading text-3xl md:text-4xl font-bold mb-12 text-dark-section-foreground">
            Impact by the Numbers
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 max-w-4xl mx-auto">
          {metrics.map((m) => (
            <AnimatedCounter
              key={m.label}
              target={m.target}
              suffix={m.suffix}
              label={m.label}
              duration={2}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ImpactMetrics;
