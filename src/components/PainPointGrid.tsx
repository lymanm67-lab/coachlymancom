import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { staggerContainer, fadeUp } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type PainPoint = {
  icon: LucideIcon;
  title: string;
  description: string;
};

type Accent = "amber" | "teal" | "gold";

interface PainPointGridProps {
  eyebrow?: string;
  heading: string;
  subheading?: string;
  pains: PainPoint[];
  accent?: Accent;
  className?: string;
}

const ACCENT_TEXT: Record<Accent, string> = {
  amber: "text-amber-400",
  teal: "text-teal-400",
  gold: "text-accent",
};

const ACCENT_BORDER: Record<Accent, string> = {
  amber: "hover:border-amber-400/40",
  teal: "hover:border-teal-400/40",
  gold: "hover:border-accent/40",
};

const ACCENT_BG: Record<Accent, string> = {
  amber: "bg-amber-400/10",
  teal: "bg-teal-400/10",
  gold: "bg-accent/10",
};

/**
 * Six-card pain-point grid. Drop into any funnel.
 *
 * @example
 * <PainPointGrid
 *   eyebrow="Sound familiar?"
 *   heading="Your day is buried in busywork"
 *   pains={[{ icon: Inbox, title: "Inbox chaos", description: "..." }, ...]}
 *   accent="gold"
 * />
 */
const PainPointGrid = ({
  eyebrow,
  heading,
  subheading,
  pains,
  accent = "gold",
  className,
}: PainPointGridProps) => (
  <section className={cn("py-16 md:py-24 bg-dark-section", className)}>
    <div className="container mx-auto px-4">
      <motion.div
        variants={staggerContainer(0.08)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="max-w-5xl mx-auto"
      >
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-12">
          {eyebrow && (
            <motion.p
              variants={fadeUp}
              className={cn(
                "text-xs font-bold uppercase tracking-[0.25em] font-body",
                ACCENT_TEXT[accent],
              )}
            >
              {eyebrow}
            </motion.p>
          )}
          <motion.h2
            variants={fadeUp}
            className="font-heading text-3xl md:text-4xl font-bold text-dark-section-foreground leading-tight"
          >
            {heading}
          </motion.h2>
          {subheading && (
            <motion.p
              variants={fadeUp}
              className="font-body text-dark-section-foreground/70 text-base md:text-lg"
            >
              {subheading}
            </motion.p>
          )}
        </div>

        <motion.div
          variants={fadeUp}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {pains.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className={cn(
                "p-6 rounded-2xl bg-dark-section-foreground/[0.03] border border-dark-section-foreground/10 transition-colors space-y-3",
                ACCENT_BORDER[accent],
              )}
            >
              <div
                className={cn(
                  "w-11 h-11 rounded-xl flex items-center justify-center",
                  ACCENT_BG[accent],
                )}
              >
                <Icon className={cn("w-5 h-5", ACCENT_TEXT[accent])} />
              </div>
              <h3 className="font-heading text-lg font-bold text-dark-section-foreground">
                {title}
              </h3>
              <p className="font-body text-sm text-dark-section-foreground/70 leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  </section>
);

export default PainPointGrid;
