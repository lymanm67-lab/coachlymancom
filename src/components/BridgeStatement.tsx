import { motion } from "framer-motion";
import heroCoachImg from "@/assets/hero-coach.jpg";

const BridgeStatement = () => {
  return (
    <section className="py-0 overflow-hidden">
      <div className="grid lg:grid-cols-2 min-h-[400px]">
        {/* Full-bleed image */}
        <div className="relative h-64 lg:h-auto">
          <img
            src={heroCoachImg}
            alt="Dr. Lyman Montgomery coaching session"
            className="absolute inset-0 w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-background/20 hidden lg:block" />
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent lg:hidden" />
        </div>

        {/* Editorial text */}
        <div className="flex items-center bg-gradient-to-br from-muted/50 to-background px-8 lg:px-16 xl:px-24 py-16">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="max-w-lg"
          >
            <div className="w-12 h-1 bg-accent mb-8 rounded-full" />
            <h2 className="font-heading text-3xl md:text-4xl font-bold leading-snug mb-6">
              Two sides of the same mission
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground font-body leading-relaxed">
              Sacred Greeks shapes the heart of the leader. FocusOS builds the structure that sustains the leader's mission. Together they form a complete leadership model that aligns faith, systems, and sustainable impact.
            </p>
            <div className="w-12 h-1 bg-accent mt-8 rounded-full" />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default BridgeStatement;
