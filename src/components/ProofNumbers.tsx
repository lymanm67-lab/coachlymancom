import { motion } from "framer-motion";
import AnimatedCounter from "@/components/AnimatedCounter";
import { staggerContainer, fadeUp } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type ProofStat = {
  target: number;
  prefix?: string;
  suffix?: string;
  label: string;
};

type Accent = "amber" | "teal" | "gold";
type Variant = "dark" | "light";

interface ProofNumbersProps {
  eyebrow?: string;
  heading?: string;
  stats: ProofStat[];
  variant?: Variant;
  accent?: Accent;
  className?: string;
}

const ACCENT_TEXT: Record<Accent, string> = {
  amber: "text-amber-400",
  teal: "text-teal-400",
  gold: "text-accent",
};

/**
 * Compact 3-4 stat band wrapping AnimatedCounter.
 *
 * @example
 * <ProofNumbers
 *   eyebrow="Real results"
 *   heading="Numbers that matter"
 *   stats={[
 *     { target: 312, suffix: "%", label: "Avg revenue lift" },
 *     { target: 47, label: "Hours saved per month" },
 *     { target: 12000, prefix: "$", label: "Recovered per client" },
 *   ]}
 *   variant="dark"
 *   accent="gold"
 * />
 */
const ProofNumbers = ({
  eyebrow,
  heading,
  stats,
  variant = "dark",
  accent = "gold",
  className,
}: ProofNumbersProps) => {
  const isDark = variant === "dark";
  const bg = isDark ? "bg-dark-section" : "bg-background";
  const headingColor = isDark ? "text-dark-section-foreground" : "text-foreground";
  const eyebrowMuted = isDark
    ? "text-dark-section-foreground/60"
    : "text-muted-foreground";
  const divider = isDark
    ? "md:divide-x md:divide-dark-section-foreground/10"
    : "md:divide-x md:divide-border";

  return (
    <section className={cn("py-14 md:py-20", bg, className)}>
      <div className="container mx-auto px-4">
        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="max-w-5xl mx-auto"
        >
          {(eyebrow || heading) && (
            <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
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
              {heading && (
                <motion.h2
                  variants={fadeUp}
                  className={cn(
                    "font-heading text-2xl md:text-3xl font-bold leading-tight",
                    headingColor,
                  )}
                >
                  {heading}
                </motion.h2>
              )}
            </div>
          )}

          <motion.div
            variants={fadeUp}
            className={cn(
              "grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-0",
              stats.length === 4 && "md:grid-cols-4",
              divider,
            )}
          >
            {stats.map((stat, i) => (
              <div key={`${stat.label}-${i}`} className="px-6">
                <AnimatedCounter
                  target={stat.target}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                  label={stat.label}
                />
              </div>
            ))}
          </motion.div>

          {!eyebrow && !heading && (
            <motion.p
              variants={fadeUp}
              className={cn(
                "text-center text-xs uppercase tracking-[0.2em] font-body mt-6",
                eyebrowMuted,
              )}
            >
              {""}
            </motion.p>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default ProofNumbers;
