import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Search, DollarSign, AlertTriangle } from "lucide-react";
import prismCreditScan from "@/assets/prism/prism-credit-scan.png";
import prismSubsBills from "@/assets/prism/prism-subscriptions-bills.png";

const PrismBenefits = () => {
  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="font-heading text-display-sm md:text-display text-foreground mb-4">
            Recover Money You're Losing Right Now
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
            Find hidden subscriptions, understand what they are costing you annually, and generate cancellation requests in seconds. This is financial recovery, not just tracking.
          </p>
        </motion.div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 mb-14">
          <motion.div
            className="rounded-2xl overflow-hidden shadow-xl border border-border"
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <img
              src={prismSubsBills}
              alt="Prism subscription detection showing hidden recurring charges and cancellation tools"
              className="w-full h-auto"
            />
          </motion.div>
          <motion.div
            className="rounded-2xl overflow-hidden shadow-xl border border-border"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <img
              src={prismCreditScan}
              alt="Prism credit scan showing financial insights and spending clarity"
              className="w-full h-auto"
            />
          </motion.div>
        </div>

        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {[
            { icon: Search, title: "Detect Hidden Charges", desc: "Automatically find subscriptions and recurring expenses you've forgotten about." },
            { icon: DollarSign, title: "See the Annual Cost", desc: "Understand the true yearly impact of every recurring charge on your accounts." },
            { icon: AlertTriangle, title: "Cancel in Seconds", desc: "Generate cancellation letters instantly and eliminate waste without the hassle." },
          ].map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              className="group p-6 rounded-2xl bg-card border border-border hover:border-[hsl(170_50%_45%/0.3)] transition-all duration-300 hover:shadow-lg text-center"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <div className="w-12 h-12 rounded-xl bg-[hsl(170_50%_45%/0.1)] flex items-center justify-center mb-4 mx-auto group-hover:bg-[hsl(170_50%_45%/0.15)] transition-colors">
                <Icon className="w-6 h-6 text-[hsl(170_50%_45%)]" />
              </div>
              <h3 className="font-semibold text-foreground text-lg mb-2">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <a href="#prism-pricing">
            <Button size="lg" className="bg-[hsl(170_50%_45%)] hover:bg-[hsl(170_50%_40%)] text-white font-semibold text-base px-8 h-13 gap-2 shadow-lg shadow-[hsl(170_50%_45%/0.25)]">
              Start My Financial Control System
              <ArrowRight className="w-4 h-4" />
            </Button>
          </a>
          <p className="text-sm text-muted-foreground mt-3">Take control today and make confident financial decisions starting now.</p>
        </motion.div>
      </div>
    </section>
  );
};

export default PrismBenefits;
