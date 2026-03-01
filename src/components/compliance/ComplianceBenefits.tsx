import { CheckCircle, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const benefits = [
  "Build clear policies and simple systems",
  "Prepare confidently for reviews and audits",
  "Close compliance gaps before they become problems",
  "Train staff who know what to do",
  "Respond wisely when something goes wrong",
  "Protect your license AND your people",
];

const whoIsFor = [
  "You are a DODD agency owner facing reviews or plans of correction",
  "You carry the weight of staff, clients, and regulators",
  "You want to stay compliant without losing your mission",
  "You need structure and peace of mind",
];

const ComplianceBenefits = () => (
  <>
    <section className="py-24">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-secondary mb-4">
              Results That Matter
            </span>
            <h2 className="text-3xl md:text-5xl font-bold">What You Will Achieve</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {benefits.map((benefit, index) => (
              <motion.div
                key={index}
                className="flex items-start gap-4 p-5 rounded-2xl border-2 border-border bg-card hover:border-primary/30 transition-all hover:shadow-[var(--shadow-elegant)]"
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-energy to-energy/70 flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-4 h-4 text-energy-foreground" />
                </div>
                <span className="font-medium">{benefit}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>

    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-energy/5" />
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto">
          <motion.div
            className="bg-card rounded-2xl p-10 border-2 border-primary/20 shadow-[var(--shadow-dramatic)]"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl md:text-3xl font-bold mb-6">This Is For You If:</h2>
            <ul className="space-y-4">
              {whoIsFor.map((item, i) => (
                <motion.li
                  key={i}
                  className="flex items-start gap-4"
                  initial={{ opacity: 0, x: -15 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-secondary to-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                    <ArrowRight className="w-3 h-3 text-primary-foreground" />
                  </div>
                  <span className="text-foreground/80">{item}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  </>
);

export default ComplianceBenefits;
