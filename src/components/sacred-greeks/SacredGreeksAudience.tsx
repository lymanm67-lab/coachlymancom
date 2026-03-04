import { CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import drLymanPointing from "@/assets/dr-lyman-pointing.png";

const audiences = [
  "You feel torn between your walk with Christ and your organization",
  "You have been told you need to denounce but it does not feel right",
  "You want honest conversations about faith and Greek life",
  "You love Jesus AND your letters",
  "You're a pastor or ministry leader seeking to understand and support Greek members",
  "Dr. Lyman is a proud member of Phi Beta Sigma Fraternity, Incorporated — he's walked this journey himself",
];

const SacredGreeksAudience = () => (
  <section className="py-0 overflow-hidden">
    <div className="grid lg:grid-cols-2 min-h-[500px]">
      {/* Content side */}
      <div className="flex items-center bg-gradient-to-br from-accent/8 to-background px-8 lg:px-16 xl:px-24 py-16 order-2 lg:order-1">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-lg"
        >
          <div className="w-12 h-1 bg-accent mb-6 rounded-full" />
          <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4 leading-tight">You Are Not Alone</h2>
          <p className="text-muted-foreground font-body mb-8 leading-relaxed">
            If you have wrestled with guilt, confusion, or pressure to denounce, you are not alone.
            Sacred Greeks is where Christians in Black Greek life stop hiding and start healing.
          </p>

          <p className="text-sm font-bold uppercase tracking-[0.15em] text-accent mb-4 font-body">Sacred Greeks is for you if:</p>
          <ul className="space-y-3">
            {audiences.map((item, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: 0.2 + i * 0.06 }}
                className="flex items-start gap-3"
              >
                <CheckCircle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                <span className="font-body">{item}</span>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </div>

      {/* Image side */}
      <div className="relative h-72 lg:h-auto overflow-hidden order-1 lg:order-2 border-l-4 border-[hsl(220,60%,25%)]">
        <img
          src={drLymanPointing}
          alt="Dr. Lyman A. Montgomery"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ objectPosition: "70% top" }}
          loading="lazy"
          width={1200}
          height={1600}
        />
        <div className="absolute inset-0 bg-gradient-to-l from-transparent to-background/20 hidden lg:block" />
        <div className="absolute inset-0 bg-gradient-to-t from-[hsl(220,60%,25%)]/80 to-transparent" />
        <div className="absolute bottom-6 left-0 right-0 text-center">
          <p className="text-sm font-bold font-heading text-white">Dr. Lyman A. Montgomery, III</p>
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksAudience;
