import { motion } from "framer-motion";
import heroCoachImg from "@/assets/hero-coach.jpg";

const BridgeStatement = () => {
  return (
    <section className="py-28 relative overflow-hidden">
      {/* Full-bleed asymmetric layout */}
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto relative">
          {/* Background accent shape */}
          <div className="absolute -top-12 -right-12 w-72 h-72 bg-accent/5 rounded-full blur-3xl pointer-events-none" />

          <div className="grid lg:grid-cols-12 gap-0 items-stretch">
            {/* Image — offset & overlapping */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 80 }}
              className="lg:col-span-5 hidden lg:block relative"
            >
              <div className="relative h-full min-h-[500px]">
                <img
                  src={heroCoachImg}
                  alt="Dr. Lyman Montgomery coaching session"
                  className="absolute inset-0 w-full h-full object-cover rounded-l-2xl"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-background/20 rounded-l-2xl" />
              </div>
            </motion.div>

            {/* Text — editorial style with large quote marks */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15 }}
              className="lg:col-span-7 flex items-center"
            >
              <div className="bg-warm-100/50 rounded-r-2xl lg:rounded-r-2xl rounded-2xl lg:rounded-l-none p-10 md:p-16 relative">
                {/* Large decorative quote */}
                <span className="absolute top-6 left-8 text-8xl font-heading text-accent/10 select-none leading-none">
                  "
                </span>

                <div className="relative z-10 space-y-6">
                  <p className="text-sm uppercase tracking-[0.2em] text-accent font-semibold">
                    The Mission
                  </p>
                  <h2 className="text-3xl md:text-heading-lg leading-snug">
                    Two sides of the{" "}
                    <span className="text-gradient">same mission</span>
                  </h2>
                  <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
                    Sacred Greeks shapes the heart of the leader. FocusOS builds the structure that sustains the leader's mission. Together they form a complete leadership model that aligns faith, systems, and sustainable impact.
                  </p>
                  <div className="w-20 h-1 bg-gradient-to-r from-accent to-secondary rounded-full" />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BridgeStatement;
