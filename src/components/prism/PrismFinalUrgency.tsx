import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Lock, Zap, ShieldCheck } from "lucide-react";
import prismLogo from "@/assets/prism/prism-logo.png";

const PrismFinalUrgency = () => {
  return (
    <section className="py-20 md:py-28 bg-[hsl(220_25%_8%)] text-white relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full bg-[hsl(170_50%_45%/0.06)] blur-[120px]" />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          className="max-w-2xl mx-auto text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <img src={prismLogo} alt="Prism" className="w-14 h-14 mx-auto mb-6" />

          <h2 className="font-heading text-display-sm md:text-display mb-5">
            You can keep guessing where your money is going.
          </h2>

          <p className="text-lg text-[hsl(170_50%_60%)] font-medium mb-3">
            Or you can know in the next 10 minutes.
          </p>

          <p className="text-[hsl(220_15%_65%)] text-base mb-3 leading-relaxed">
            Stop losing money to things you've forgotten about. Start making confident decisions today.
          </p>

          <p className="text-sm text-[hsl(45_90%_55%)] font-semibold mb-8">
            ⚡ Once spots are filled, pricing increases. Lock in your rate now.
          </p>

          <div className="flex flex-col items-center gap-4 mb-6">
            <a href="#prism-pricing">
              <Button size="lg" className="bg-[hsl(170_50%_45%)] hover:bg-[hsl(170_50%_40%)] text-white font-bold text-base px-10 h-14 gap-2 shadow-lg shadow-[hsl(170_50%_45%/0.3)]">
                Start My Financial Control System
                <ArrowRight className="w-5 h-5" />
              </Button>
            </a>
            <p className="text-xs text-[hsl(220_15%_55%)]">Takes less than 2 minutes to get started</p>
            <div className="flex items-center gap-4 text-xs text-[hsl(220_15%_55%)]">
              <span className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> Secure checkout</span>
              <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5" /> Instant access</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> Money-back guarantee</span>
            </div>
          </div>

          <p className="text-xs text-[hsl(220_15%_45%)]">
            Try it risk-free. If you don't see your financial picture clearly in 10 minutes, you don't pay.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default PrismFinalUrgency;
