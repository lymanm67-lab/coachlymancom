import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const PrismFinalCTA = () => {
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
          <h2 className="font-heading text-display-sm md:text-display mb-5">
            Your money needs more than another tracker
          </h2>
          <p className="text-[hsl(220_15%_65%)] text-lg mb-10 leading-relaxed">
            Get the clarity, control, and confidence to manage your finances in one place with Prism.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" className="bg-[hsl(170_50%_45%)] hover:bg-[hsl(170_50%_40%)] text-white font-semibold text-base px-8 h-13 gap-2 shadow-lg shadow-[hsl(170_50%_45%/0.25)]">
              Start Your Free Trial
              <ArrowRight className="w-4 h-4" />
            </Button>
            <a href="#prism-pricing">
              <Button size="lg" variant="outline" className="border-[hsl(220_15%_40%)] text-white hover:bg-[hsl(220_20%_15%)] font-medium text-base px-8 h-13">
                Choose Your Plan
              </Button>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default PrismFinalCTA;
