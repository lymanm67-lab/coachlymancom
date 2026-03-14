import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { AlertTriangle, Lightbulb, Target, TrendingUp } from "lucide-react";

const PILLAR_CONTENT: Record<string, { problem: string; mistake: string; framework: string; outcome: string; videoUrl?: string }> = {
  compliance: {
    problem: "Provider agencies face escalating compliance demands, with citations costing thousands and threatening operational licenses.",
    mistake: "Most agencies react to audits instead of building proactive compliance systems — creating a cycle of crisis management.",
    framework: "The FocusOS Five Systems Framework (Structure, Systems, Strategies, Simplicity, Sustainability) transforms reactive agencies into audit-ready organizations.",
    outcome: "Agencies using this framework achieve zero-citation audits and reduce compliance-related costs by up to 60%.",
    videoUrl: undefined, // Set per-funnel if available
  },
  coaching: {
    problem: "Leaders and entrepreneurs hit growth ceilings when they lack operational systems and strategic frameworks.",
    mistake: "Working harder without working smarter leads to burnout, stagnation, and missed opportunities for scale.",
    framework: "The Focused Driven methodology combines Six Sigma operational excellence with transformative leadership coaching.",
    outcome: "Clients consistently achieve 2-3x revenue growth while reducing operational complexity and leadership stress.",
    videoUrl: undefined,
  },
  faith: {
    problem: "Faith-based leaders struggle to integrate authentic spiritual values with practical organizational leadership.",
    mistake: "Separating faith from leadership creates internal conflict and limits the transformative impact leaders can have.",
    framework: "The 'From I CAN'T to I WILL' framework bridges faith principles with actionable leadership strategies.",
    outcome: "Leaders discover renewed purpose and build organizations that reflect their deepest values while achieving excellence.",
    videoUrl: undefined,
  },
  general: {
    problem: "Without clear systems and frameworks, professionals hit invisible ceilings that limit their growth and impact.",
    mistake: "Most people invest in random tactics rather than building foundational systems for sustainable success.",
    framework: "Dr. Montgomery's integrated approach combines operational excellence, leadership development, and purpose-driven strategy.",
    outcome: "Participants build sustainable systems that create lasting transformation in their careers, organizations, and communities.",
    videoUrl: undefined,
  },
};

const steps = [
  { icon: AlertTriangle, label: "The Crisis", key: "problem" as const, color: "text-destructive" },
  { icon: Lightbulb, label: "The Mistake", key: "mistake" as const, color: "text-amber-500" },
  { icon: Target, label: "The Framework", key: "framework" as const, color: "text-accent" },
  { icon: TrendingUp, label: "The Outcome", key: "outcome" as const, color: "text-green-500" },
];

interface Props {
  pillar?: string;
  videoUrl?: string;
}

const FunnelEducationalSection = ({ pillar = "general", videoUrl }: Props) => {
  const rawContent = PILLAR_CONTENT[pillar] || PILLAR_CONTENT.general;
  const content = { ...rawContent, videoUrl: videoUrl || rawContent.videoUrl };

  return (
    <section className="py-16" style={{ background: "var(--gradient-dark)" }}>
      <div className="container mx-auto px-4">
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-3xl mx-auto"
        >
          <motion.div variants={fadeUp} className="text-center mb-12">
            <p className="text-accent font-semibold font-body text-sm uppercase tracking-wider mb-3">
              Why This Matters
            </p>
            <h2 className="font-heading text-3xl font-bold text-white mb-2">
              The Problem Most People Ignore
            </h2>
          </motion.div>

          {/* Video Training Embed */}
          {content.videoUrl && (
            <motion.div variants={fadeUp} className="mb-12 rounded-xl overflow-hidden border border-white/10 aspect-video bg-black">
              {content.videoUrl.includes("youtube.com") || content.videoUrl.includes("youtu.be") ? (
                <iframe
                  src={content.videoUrl.replace("watch?v=", "embed/").replace("youtu.be/", "youtube.com/embed/")}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title="Training video"
                />
              ) : (
                <video src={content.videoUrl} controls className="w-full h-full object-cover" preload="metadata" />
              )}
            </motion.div>
          )}

          <div className="space-y-6">
            {steps.map((step, i) => (
              <motion.div
                key={step.key}
                variants={fadeUp}
                className="flex gap-5 items-start"
              >
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                    <step.icon className={`w-5 h-5 ${step.color}`} />
                  </div>
                  {i < steps.length - 1 && <div className="w-px h-8 bg-white/10 mt-2" />}
                </div>
                <div className="pt-1">
                  <p className={`text-xs font-semibold uppercase tracking-wider mb-1 ${step.color}`}>
                    {step.label}
                  </p>
                  <p className="text-white/80 font-body text-sm leading-relaxed">
                    {content[step.key]}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default FunnelEducationalSection;
