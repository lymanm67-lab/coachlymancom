import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Search, DollarSign, AlertTriangle } from "lucide-react";
import prismSubsBills from "@/assets/prism/prism-subscriptions-bills.png";

const PrismBenefits = () => {
  return (
    <section className="py-16 md:py-22 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="font-heading text-display-sm md:text-display text-foreground mb-3">
            Recover Money You're Losing Right Now
          </h2>
          <p className="text-muted-foreground text-base max-w-2xl mx-auto">
            Find hidden subscriptions, see their annual cost, and generate cancellation requests in seconds.
          </p>
        </motion.div>

        <motion.div
          className="max-w-3xl mx-auto mb-10 rounded-2xl overflow-hidden shadow-xl border border-border"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <img
            src={prismSubsBills}
            alt="Prism subscription detection showing hidden recurring charges and cancellation tools"
            className="w-full h-auto"
          />
        </motion.div>

        <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {[
            { icon: Search, title: "Detect Hidden Charges", desc: "Find subscriptions and recurring expenses you've forgotten." },
            { icon: DollarSign, title: "See Annual Cost", desc: "Understand the true yearly impact of every charge." },
            { icon: AlertTriangle, title: "Cancel in Seconds", desc: "Generate cancellation letters instantly." },
          ].map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              className="p-5 rounded-xl bg-card border border-border text-center"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <div className="w-10 h-10 rounded-lg bg-[hsl(170_50%_45%/0.1)] flex items-center justify-center mb-3 mx-auto">
                <Icon className="w-5 h-5 text-[hsl(170_50%_45%)]" />
              </div>
              <h3 className="font-semibold text-foreground text-sm mb-1">{title}</h3>
              <p className="text-xs text-muted-foreground">{desc}</p>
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
            <Button size="lg" className="bg-[hsl(170_50%_45%)] hover:bg-[hsl(170_50%_40%)] text-white font-semibold px-8 h-12 gap-2 shadow-lg shadow-[hsl(170_50%_45%/0.25)]">
              Start My Financial Control System
              <ArrowRight className="w-4 h-4" />
            </Button>
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default PrismBenefits;
