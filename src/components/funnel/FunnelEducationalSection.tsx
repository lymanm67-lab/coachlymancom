import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { AlertTriangle, Lightbulb, Target, TrendingUp } from "lucide-react";

const PILLAR_CONTENT: Record<string, { problem: string; mistake: string; framework: string; outcome: string; videoUrl?: string }> = {
  compliance: {
    problem: "DODD provider agencies face escalating compliance demands — citations can cost tens of thousands of dollars and put your license, your staff, and your clients at risk.",
    mistake: "Most agency owners react to audits instead of building proactive systems. They scramble before reviews, patch problems after citations, and stay stuck in crisis mode — never scaling because they're always surviving.",
    framework: "Dr. Montgomery's 5 Systems Framework (Structure, Systems, Strategies, Simplicity, Sustainability) gives DODD owners a step-by-step path from reactive to audit-ready — with documentation, staff training, and operational clarity built in.",
    outcome: "Agencies using this framework achieve zero-citation audits, reduce compliance costs by up to 60%, and finally have the operational confidence to scale without fear.",
  },
  coaching: {
    problem: "Entrepreneurs and founders hit invisible ceilings — revenue plateaus, burnout from wearing every hat, and no clear system for what to do next.",
    mistake: "Working harder without working smarter leads to exhaustion, not growth. Most founders invest in random tactics instead of building the operational systems that create sustainable scale.",
    framework: "The Focused Driven methodology combines Six Sigma operational excellence with transformational coaching — giving entrepreneurs a proven framework to systemize, delegate, and grow profitably.",
    outcome: "Clients consistently achieve 2-3x revenue growth, reduce operational chaos, and finally step into the CEO role — leading their business instead of being trapped inside it.",
  },
  faith: {
    problem: "Pastors, youth leaders, and chapter advisors face an impossible tension — how do you lead authentically when your faith community questions your Greek-letter affiliation?",
    mistake: "Avoiding the conversation doesn't make it go away. Silence creates shame, and shame drives young people away from both the church and their organizations.",
    framework: "The Sacred, Not Sinful™ framework provides a biblically-grounded, scholarly approach that transforms the faith-versus-fraternity conflict into a powerful ministry opportunity.",
    outcome: "Church leaders who embrace this framework see engagement triple as young men and women finally find a space where their faith AND their Greek experience are honored.",
  },
  general: {
    problem: "Without clear systems and frameworks, entrepreneurs and leaders hit invisible ceilings that limit their growth, income, and impact.",
    mistake: "Most people invest in random courses and tactics rather than building the foundational systems that create sustainable, compounding success.",
    framework: "Dr. Montgomery's integrated approach combines operational excellence, leadership development, and purpose-driven strategy — whether you're building an agency, coaching practice, or ministry.",
    outcome: "Participants build sustainable systems that create lasting transformation in their businesses, organizations, and communities — with measurable results in 90 days or less.",
  },
  finance: {
    problem: "Entrepreneurs are earning more than ever — but most have no real visibility into where their money goes. Scattered accounts, hidden subscriptions, and guesswork create stress that compounds over time.",
    mistake: "Checking your bank balance isn't financial management. Without a unified view of personal and business finances, you're making decisions based on incomplete information — and losing money you don't even realize.",
    framework: "Prism's Financial Control System brings all your accounts, subscriptions, and cash flow into one place — giving you a real-time picture of your money, a safe-to-spend number, and the tools to eliminate waste instantly.",
    outcome: "Users discover an average of $1,200+ in hidden waste, gain complete financial clarity within 10 minutes, and make confident spending decisions every day — with zero financial anxiety.",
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
  const normalizedPillar = pillar?.toLowerCase() === "sacred greeks" ? "faith" : (pillar?.toLowerCase() ?? "general");
  const rawContent = PILLAR_CONTENT[normalizedPillar] || PILLAR_CONTENT.general;
  const content = { ...rawContent, videoUrl: videoUrl || rawContent.videoUrl };

  const sectionHeadline = normalizedPillar === "compliance"
    ? "Why Most DODD Agencies Stay Stuck"
    : normalizedPillar === "faith"
    ? "The Conversation No One Wants to Have"
    : normalizedPillar === "finance"
    ? "Why Entrepreneurs Lose Money They Never See"
    : "The Problem Most Entrepreneurs Ignore";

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
              {sectionHeadline}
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
