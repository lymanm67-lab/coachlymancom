import { motion } from "framer-motion";
import { ShieldCheck, Clock } from "lucide-react";

const PrismGuarantee = () => {
  return (
    <section className="py-16 md:py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          className="max-w-2xl mx-auto text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="w-16 h-16 rounded-2xl bg-[hsl(170_50%_45%/0.1)] flex items-center justify-center mx-auto mb-6">
            <ShieldCheck className="w-8 h-8 text-[hsl(170_50%_45%)]" />
          </div>
          <h2 className="font-heading text-display-sm md:text-display text-foreground mb-4">
            Clarity in Minutes — Guaranteed
          </h2>
          <div className="flex items-center justify-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-[hsl(170_50%_45%)]" />
            <p className="text-lg text-foreground font-medium">
              See your full financial picture within 10 minutes or your money back.
            </p>
          </div>
          <p className="text-muted-foreground text-base leading-relaxed">
            Try it risk-free. If you don't see your financial picture clearly, you don't pay. No complicated setup. No hoops. Just clarity.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default PrismGuarantee;
