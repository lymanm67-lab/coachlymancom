import { CheckCircle, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";

const benefits = [
  "Build clear policies and simple systems",
  "Prepare confidently for reviews and audits",
  "Close compliance gaps before they become problems",
  "Protect your license AND your people",
];

const whoIsFor = [
  "DODD agency owners facing reviews or plans of correction",
  "HR professionals carrying the weight of staff and regulators",
  "Leaders who want compliance without losing their mission",
  "Providers who need structure and peace of mind",
];

const ComplianceBenefits = () => (
  <section className="py-24 bg-muted/30">
    <div className="container mx-auto px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.div variants={fadeUp} className="text-center mb-14">
            <div className="w-12 h-1 bg-accent mb-6 rounded-full mx-auto" />
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">What You Will Achieve</h2>
            <p className="text-muted-foreground font-body max-w-xl mx-auto">
              Real outcomes for agency owners who take action.
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12 items-stretch">
            {/* Benefits */}
            <motion.div variants={staggerContainer(0.06)} className="flex flex-col justify-between space-y-3">
              {benefits.map((benefit) => (
                <motion.div
                  key={benefit}
                  variants={fadeUp}
                  className="flex items-start gap-3 rounded-xl border border-border/50 bg-card/80 p-5 hover:border-accent/30 transition-colors flex-1"
                >
                  <CheckCircle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span className="font-body text-foreground/80">{benefit}</span>
                </motion.div>
              ))}
            </motion.div>

            {/* Who Is This For */}
            <motion.div
              variants={fadeUp}
              className="rounded-2xl bg-gradient-to-br from-accent/10 to-secondary/5 border border-accent/20 p-8 flex flex-col justify-center"
            >
              <h3 className="font-heading text-2xl font-bold mb-5">This Is For You If:</h3>
              <ul className="space-y-5">
                {whoIsFor.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <ArrowRight className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                    <span className="font-body text-foreground/80">{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  </section>
);

export default ComplianceBenefits;
