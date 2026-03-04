import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { staggerContainer, fadeUp, textReveal, lineGrow } from "@/lib/motion";
import heroCoachImg from "@/assets/hero-coach.jpg";

const BridgeStatement = () => {
  const ref = useRef<HTMLDivElement>(null!);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.15, 1]);

  return (
    <section ref={ref} className="py-0 overflow-hidden" aria-label="Two sides of the same mission">
      <div className="grid lg:grid-cols-2 min-h-[400px]">
        <div className="relative h-64 lg:h-auto overflow-hidden">
          <motion.img
            src={heroCoachImg}
            alt="Dr. Lyman Montgomery coaching session"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ scale: imgScale }}
            loading="lazy"
            width={1200}
            height={800}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-background/20 hidden lg:block" />
          <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent lg:hidden" />
        </div>

        <div className="flex items-center bg-gradient-to-br from-secondary/8 via-accent/5 to-background px-8 lg:px-16 xl:px-24 py-16">
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="max-w-lg"
          >
            <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-8 rounded-full" />
            <motion.h2 variants={textReveal} className="font-heading text-3xl md:text-4xl font-bold leading-snug mb-6">
              Two sides of the same mission
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg md:text-xl text-muted-foreground font-body leading-relaxed">
              Sacred Greeks shapes the heart of the leader. FocusOS builds the structure that sustains the leader's mission. Together they form a complete leadership model that aligns faith, systems, and sustainable impact.
            </motion.p>
            <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mt-8 rounded-full" />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default BridgeStatement;
