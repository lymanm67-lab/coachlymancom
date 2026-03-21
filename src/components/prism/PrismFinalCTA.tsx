import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Lock, Zap } from "lucide-react";
import prismLogo from "@/assets/prism/prism-logo.png";
import prismHands from "@/assets/prism/prism-screenshots-hands.png";

const PrismFinalCTA = () => {
  return (
    <section className="py-20 md:py-28 bg-[hsl(220_25%_8%)] text-white relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full bg-[hsl(170_50%_45%/0.06)] blur-[120px]" />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          className="max-w-3xl mx-auto text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <img src={prismLogo} alt="Prism" className="w-16 h-16 mx-auto mb-6" />
          <h2 className="font-heading text-display-sm md:text-display mb-5">
            Stop guessing. Start controlling your money.
          </h2>
          <p className="text-[hsl(220_15%_65%)] text-lg mb-8 leading-relaxed">
            Take control today and make confident financial decisions starting now.
          </p>

          {/* App preview */}
          <motion.div
            className="rounded-2xl overflow-hidden shadow-xl mb-10 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
          >
            <img
              src={prismHands}
              alt="Prism Financial Control System in action showing personal and business finance clarity"
              className="w-full h-auto"
            />
          </motion.div>

          <div className="flex flex-col items-center gap-4">
            <a href="#prism-pricing">
              <Button size="lg" className="bg-[hsl(170_50%_45%)] hover:bg-[hsl(170_50%_40%)] text-white font-semibold text-base px-8 h-13 gap-2 shadow-lg shadow-[hsl(170_50%_45%/0.25)]">
                Start My Financial Control System
                <ArrowRight className="w-4 h-4" />
              </Button>
            </a>
            <div className="flex items-center gap-4 text-xs text-[hsl(220_15%_55%)]">
              <span className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> Secure checkout</span>
              <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5" /> Instant access</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default PrismFinalCTA;
