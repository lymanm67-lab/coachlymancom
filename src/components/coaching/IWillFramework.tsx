import { motion } from "framer-motion";
import { staggerContainer, fadeUp, textReveal, lineGrow } from "@/lib/motion";
import ScrollReveal from "@/components/ScrollReveal";
import { XCircle, CheckCircle2 } from "lucide-react";

const iCantTraits = [
  { keyword: "Inaction", quote: "I will wait and see" },
  { keyword: "Cost", quote: "It costs too much" },
  { keyword: "Authority", quote: "I need permission first" },
  { keyword: "Need", quote: "I do not really need it" },
  { keyword: "Trust", quote: "I cannot change" },
];

const iWillTraits = [
  { keyword: "Intention", quote: "I choose my direction" },
  { keyword: "Worthiness", quote: "I deserve to grow and heal" },
  { keyword: "Integrity", quote: "My actions match my beliefs" },
  { keyword: "Learning", quote: "I stay open to feedback" },
  { keyword: "Leverage", quote: "I use my strengths wisely" },
];

const IWillFramework = () => (
  <section className="py-24 relative overflow-hidden bg-gradient-to-br from-[hsl(225,30%,12%)] via-[hsl(225,25%,16%)] to-[hsl(225,20%,14%)]" aria-label="From I CAN'T to I WILL Framework">
    {/* Background accents */}
    <div className="absolute top-10 left-[5%] w-80 h-80 bg-destructive/[0.06] rounded-full blur-3xl" />
    <div className="absolute bottom-10 right-[5%] w-80 h-80 bg-accent/[0.08] rounded-full blur-3xl" />

    <div className="container mx-auto px-4 relative z-10">
      {/* Header */}
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        className="max-w-4xl mx-auto text-center mb-16"
      >
        <motion.div variants={lineGrow} className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mb-6 rounded-full mx-auto" />
        <motion.h2 variants={textReveal} className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-dark-section-foreground">
          From{" "}
          <span className="text-destructive">&quot;I CAN&apos;T&quot;</span>
          {" "}to{" "}
          <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">&quot;I WILL&quot;</span>
        </motion.h2>
        <motion.p variants={fadeUp} className="font-heading text-lg md:text-xl text-accent font-medium mb-3">
          Focus creates freedom. Alignment sustains it.
        </motion.p>
        <motion.p variants={fadeUp} className="font-body text-dark-section-foreground/60 max-w-2xl mx-auto">
          A transformative framework that bridges the worlds of faith, people, and performance to help leaders move from excuses to empowered action.
        </motion.p>
      </motion.div>

      {/* Side-by-side comparison */}
      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6 lg:gap-8">
        {/* I CAN'T Cycle */}
        <ScrollReveal>
          <div className="rounded-2xl border-2 border-destructive/30 bg-white/[0.05] backdrop-blur-sm p-6 lg:p-8 h-full">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-full bg-destructive/15 flex items-center justify-center">
                <XCircle className="w-5 h-5 text-destructive" />
              </div>
              <h3 className="font-heading text-xl md:text-2xl font-bold text-dark-section-foreground">The I CAN&apos;T Cycle</h3>
            </div>
            <p className="font-body text-dark-section-foreground/60 text-sm mb-6 leading-relaxed">
              &quot;In the I CAN&apos;T cycle, you hesitate through <strong className="text-dark-section-foreground">inaction</strong> and tell yourself, I will wait and see. You focus on <strong className="text-dark-section-foreground">cost</strong> and loss. You look to others for <strong className="text-dark-section-foreground">authority</strong> and permission. You insist you do not <strong className="text-dark-section-foreground">need</strong> support. You struggle with <strong className="text-dark-section-foreground">trust</strong>, telling yourself you cannot change.&quot;
            </p>
            <div className="space-y-3">
              {iCantTraits.map((trait) => (
                <div key={trait.keyword} className="flex items-center gap-3 rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3">
                  <span className="font-heading font-bold text-destructive text-sm">{trait.keyword}:</span>
                  <span className="font-body text-dark-section-foreground/70 text-sm">&quot;{trait.quote}&quot;</span>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* I WILL Framework */}
        <ScrollReveal delay={0.15}>
          <div className="rounded-2xl border-2 border-accent/30 bg-white/[0.05] backdrop-blur-sm p-6 lg:p-8 h-full">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-full bg-accent/15 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-accent" />
              </div>
              <h3 className="font-heading text-xl md:text-2xl font-bold text-dark-section-foreground">The I WILL Framework</h3>
            </div>
            <p className="font-body text-dark-section-foreground/60 text-sm mb-6 leading-relaxed">
              &quot;In the I WILL framework, you start with <strong className="text-dark-section-foreground">intention</strong> and say, I choose my direction. You embrace <strong className="text-dark-section-foreground">worthiness</strong> and believe you are allowed to grow. You walk in <strong className="text-dark-section-foreground">integrity</strong>. You stay in a <strong className="text-dark-section-foreground">learning</strong> posture. You practice <strong className="text-dark-section-foreground">leverage</strong>, using your strengths wisely.&quot;
            </p>
            <div className="space-y-3">
              {iWillTraits.map((trait) => (
                <div key={trait.keyword} className="flex items-center gap-3 rounded-xl bg-accent/10 border border-accent/20 px-4 py-3">
                  <span className="font-heading font-bold text-accent text-sm">{trait.keyword}:</span>
                  <span className="font-body text-dark-section-foreground/70 text-sm">&quot;{trait.quote}&quot;</span>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Attribution */}
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.4 }}
        className="text-center text-xs text-dark-section-foreground/40 mt-8"
      >
        Focused Driven Lifestyle® Framework • © Focused Driven Lifestyle Coaching, LLC
      </motion.p>
    </div>
  </section>
);

export default IWillFramework;
