import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, ShieldCheck, Zap, Lock, CheckCircle } from "lucide-react";
import prismLogo from "@/assets/prism/prism-logo.png";
import prismHeroBanner from "@/assets/prism/prism-hero-banner.png";

const PrismHero = () => {
  return (
    <section id="prism-hero" className="relative overflow-hidden bg-[hsl(220_25%_8%)] text-white">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full bg-[hsl(200_60%_40%/0.08)] blur-[120px]" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-[hsl(170_50%_45%/0.06)] blur-[100px]" />

      <div className="container mx-auto px-4 py-20 md:py-28 lg:py-32 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center justify-center gap-3 mb-6"
          >
            <img src={prismLogo} alt="Prism Budget" className="w-10 h-10" />
            <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase bg-[hsl(170_50%_45%/0.15)] text-[hsl(170_50%_65%)] border border-[hsl(170_50%_45%/0.2)]">
              Your Financial Control System
            </span>
          </motion.div>

          <motion.h1
            className="font-heading text-display-lg md:text-display-xl leading-tight mb-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
          >
            You're making money, but you still don't have a clear picture of{" "}
            <span className="bg-gradient-to-r from-[hsl(170_50%_55%)] to-[hsl(200_60%_55%)] bg-clip-text text-transparent">
              where it's going.
            </span>
          </motion.h1>

          <motion.p
            className="text-lg md:text-xl text-[hsl(220_15%_75%)] max-w-3xl mx-auto mb-4 leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
          >
            Prism gives you complete visibility and control over your personal and business finances so you can stop guessing, eliminate waste, and make confident decisions with your money.
          </motion.p>

          <motion.p
            className="text-base text-[hsl(170_50%_65%)] font-medium max-w-2xl mx-auto mb-10"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.35 }}
          >
            Most entrepreneurs don't have a money problem. They have a visibility problem. Prism solves it in minutes.
          </motion.p>

          <motion.div
            className="flex flex-col items-center gap-4 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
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
            <p className="text-sm text-[hsl(220_15%_60%)]">
              Already have an account?{" "}
              <a href="/login?redirect=/financial-command-center" className="text-[hsl(170_50%_45%)] hover:underline font-medium">Log in here</a>
            </p>
          </motion.div>

          <motion.p
            className="text-sm text-[hsl(220_15%_60%)] mb-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            In the next 2 minutes, you'll know exactly where your money is going.
          </motion.p>

          {/* Hero Banner Image */}
          <motion.div
            className="relative max-w-4xl mx-auto mb-16"
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            <div className="rounded-2xl overflow-hidden border border-[hsl(220_20%_20%)] shadow-2xl">
              <img
                src={prismHeroBanner}
                alt="Prism Financial Control System dashboard showing complete visibility of personal and business finances"
                className="w-full h-auto"
              />
            </div>
          </motion.div>
        </div>

        {/* Trust Line */}
        <motion.div
          className="max-w-3xl mx-auto text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="flex -space-x-1.5">
              {[...Array(5)].map((_, i) => (
                <CheckCircle key={i} className="w-4 h-4 text-[hsl(170_50%_55%)]" />
              ))}
            </div>
            <p className="text-sm text-[hsl(220_10%_70%)] font-medium">
              Trusted by 600+ entrepreneurs to eliminate financial guesswork and take control of their cash flow
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default PrismHero;
