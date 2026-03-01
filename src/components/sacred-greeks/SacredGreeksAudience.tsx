import { CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import drLymanHeadshot from "@/assets/dr-lyman-headshot.png";

const audiences = [
  "You feel torn between your walk with Christ and your organization",
  "You have been told you need to denounce but it does not feel right",
  "You want honest conversations about faith and Greek life",
  "You love Jesus AND your letters",
  "You're a pastor or ministry leader seeking to understand and support Greek members",
];

const SacredGreeksAudience = () => (
  <section className="py-24 relative overflow-hidden">
    <div className="container mx-auto px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-secondary mb-4">
            You Belong Here
          </span>
          <h2 className="text-3xl md:text-5xl font-bold mb-4">You Are Not Alone</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
            If you have wrestled with guilt, confusion, or pressure to denounce, you are not alone.
            Sacred Greeks is where Christians in Black Greek life stop hiding and start healing.
          </p>
        </div>

        <div className="grid lg:grid-cols-5 gap-8 items-start">
          <motion.div
            className="lg:col-span-3 bg-gradient-to-br from-primary/10 via-secondary/5 to-transparent rounded-2xl p-8 border border-primary/20"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <p className="text-lg font-bold mb-6">Sacred Greeks is for you if:</p>
            <ul className="space-y-4">
              {audiences.map((item, i) => (
                <motion.li
                  key={i}
                  className="flex items-start gap-3"
                  initial={{ opacity: 0, x: -15 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <CheckCircle className="w-5 h-5 text-energy flex-shrink-0 mt-0.5" />
                  <span className="text-foreground/80">{item}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            className="hidden lg:block lg:col-span-2"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <div className="rounded-2xl overflow-hidden border-2 border-primary/20 shadow-[var(--shadow-dramatic)] border-gradient">
              <img
                src={drLymanHeadshot}
                alt="Dr. Lyman A. Montgomery"
                className="w-full h-auto object-cover"
                loading="lazy"
              />
            </div>
            <p className="text-center text-sm text-muted-foreground mt-4 font-semibold">
              Dr. Lyman A. Montgomery, III
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksAudience;
