import heroCoachImg from "@/assets/hero-coach.jpg";

const BridgeStatement = () => {
  return (
    <section className="py-20 bg-gradient-to-br from-muted/50 to-background overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-5 gap-12 items-center">
          {/* Image accent */}
          <div className="lg:col-span-2 hidden lg:block">
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-br from-secondary/20 to-accent/20 rounded-3xl blur-2xl" />
              <img
                src={heroCoachImg}
                alt="Dr. Lyman Montgomery coaching session"
                className="relative rounded-2xl shadow-xl object-cover w-full aspect-[4/5] border-2 border-accent/10"
                loading="lazy"
              />
            </div>
          </div>

          {/* Text content */}
          <div className="lg:col-span-3 text-center lg:text-left space-y-6">
            <div className="w-16 h-0.5 bg-accent mx-auto lg:mx-0 mb-8" />
            <h2 className="font-heading text-3xl md:text-4xl font-bold leading-snug">
              Two sides of the same mission
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground font-body leading-relaxed max-w-3xl">
              Sacred Greeks shapes the heart of the leader. FocusOS builds the structure that sustains the leader's mission. Together they form a complete leadership model that aligns faith, systems, and sustainable impact.
            </p>
            <div className="w-16 h-0.5 bg-accent mx-auto lg:mx-0 mt-8" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default BridgeStatement;