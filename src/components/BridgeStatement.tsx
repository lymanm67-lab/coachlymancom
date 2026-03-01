import { motion } from "framer-motion";
import heroCoachImg from "@/assets/hero-coach.jpg";

const BridgeStatement = () => {
  return (
    <section className="relative py-32 overflow-hidden">
      {/* Full background image */}
      <div className="absolute inset-0">
        <img
          src={heroCoachImg}
          alt=""
          className="w-full h-full object-cover"
          loading="lazy"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-[hsl(220,25%,8%/0.88)]" />
      </div>

      {/* Diagonal accent */}
      <div className="absolute top-0 left-0 right-0 h-20 bg-background" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 0%, 0 100%)' }} />
      <div className="absolute bottom-0 left-0 right-0 h-20 bg-background" style={{ clipPath: 'polygon(0 100%, 100% 0%, 100% 100%, 0 100%)' }} />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="w-20 h-1 bg-gradient-to-r from-primary to-secondary mx-auto mb-10" />
            <h2 className="font-heading text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-black leading-tight text-[hsl(30,15%,95%)]">
              Two sides of the
              <span className="text-gradient"> same mission</span>
            </h2>
            <p className="text-lg md:text-xl text-[hsl(30,15%,95%/0.7)] font-body leading-relaxed max-w-3xl mx-auto mt-6">
              Sacred Greeks shapes the heart of the leader. FocusOS builds the structure that sustains the leader's mission. Together they form a complete leadership model that aligns faith, systems, and sustainable impact.
            </p>
            <div className="w-20 h-1 bg-gradient-to-r from-secondary to-primary mx-auto mt-10" />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default BridgeStatement;
