import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import { Shield, HeartHandshake, BookOpen, Users, Clock, BadgeCheck } from "lucide-react";

const PILLAR_GUARANTEES: Record<string, { icon: any; title: string; description: string }[]> = {
  compliance: [
    {
      icon: Shield,
      title: "Audit-Ready or We'll Fix It Free",
      description: "If you implement the 5 Systems and still receive citations, we'll review your setup and provide corrective guidance at no cost.",
    },
    {
      icon: Clock,
      title: "60-Day Implementation Window",
      description: "You have a full 60 days to work through the material. If it's not right for your agency, reach out for a full refund.",
    },
    {
      icon: BadgeCheck,
      title: "Compliance Power Day Consultation",
      description: "Every agency purchase includes a complimentary strategy session to help you map the systems to your specific operations.",
    },
    {
      icon: Users,
      title: "Ongoing Community Support",
      description: "Join a private community of DODD agency owners sharing best practices, templates, and real-world audit strategies.",
    },
  ],
  coaching: [
    {
      icon: Shield,
      title: "30-Day Results Guarantee",
      description: "Use the frameworks for 30 days. If you don't see measurable progress toward your goals, we'll refund your investment — no questions asked.",
    },
    {
      icon: HeartHandshake,
      title: "Extended Coaching Support",
      description: "If you hit a wall, we'll extend your coaching access at no additional cost until you break through.",
    },
    {
      icon: BookOpen,
      title: "Full Resource Library Access",
      description: "Get lifetime access to frameworks, templates, planners, and guides — everything you need to build and grow.",
    },
    {
      icon: Users,
      title: "Community of Entrepreneurs",
      description: "You're not alone. Join a private community of founders, coaches, and business owners on the same growth path.",
    },
  ],
  faith: [
    {
      icon: Shield,
      title: "Scripture-Backed, Research-Verified",
      description: "Every framework is grounded in biblical scholarship. If you find it misaligned with Scripture, we'll discuss and make it right.",
    },
    {
      icon: HeartHandshake,
      title: "Ministry Support Included",
      description: "Need help adapting the material for your congregation or chapter? We'll provide guidance for your specific context.",
    },
    {
      icon: BookOpen,
      title: "Discussion Guide & Resources",
      description: "Receive a complete facilitator guide with discussion prompts, Scripture references, and group exercise plans.",
    },
    {
      icon: Users,
      title: "Sacred Greeks Community",
      description: "Connect with pastors, youth leaders, and chapter advisors who share your commitment to bridging faith and fraternity.",
    },
  ],
  finance: [
    {
      icon: Shield,
      title: "Clarity in 10 Minutes or Your Money Back",
      description: "See your full financial picture within 10 minutes of getting started. If Prism doesn't deliver instant clarity, we'll refund every penny.",
    },
    {
      icon: HeartHandshake,
      title: "Dedicated Financial Setup Support",
      description: "Need help connecting accounts or reading your dashboard? Our team will walk you through it at no extra cost.",
    },
    {
      icon: BookOpen,
      title: "Complete Financial Toolkit Included",
      description: "Get budgets, subscription audits, cash flow forecasts, and tax-ready reports — everything to control your money in one place.",
    },
    {
      icon: Users,
      title: "Prism Financial Control Community",
      description: "Join a private community of entrepreneurs sharing strategies for eliminating waste, growing savings, and making confident financial decisions.",
    },
  ],
};

interface Props {
  pillar?: string;
}

const FunnelRiskReversal = ({ pillar = "coaching" }: Props) => {
  const normalizedPillar = pillar?.toLowerCase() === "sacred greeks" ? "faith" : (pillar?.toLowerCase() ?? "coaching");
  const guarantees = PILLAR_GUARANTEES[normalizedPillar] || PILLAR_GUARANTEES.coaching;

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center mb-10"
        >
          <p className="text-accent font-semibold font-body text-sm uppercase tracking-wider mb-3">
            Your Success Is Guaranteed
          </p>
          <h2 className="font-heading text-3xl font-bold mb-2">
            We've Removed All The Risk
          </h2>
          <p className="text-muted-foreground font-body">
            {normalizedPillar === "compliance"
              ? "We stand behind every framework because we've seen it transform agencies just like yours."
              : normalizedPillar === "faith"
              ? "We believe in this work because it's rooted in truth. Your investment is protected."
              : normalizedPillar === "finance"
              ? "We're so confident Prism will transform your financial clarity that we back it with these guarantees."
              : "We're so confident in these frameworks that we back every purchase with these commitments."}
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto grid sm:grid-cols-2 gap-4">
          {guarantees.map((g, i) => (
            <motion.div
              key={i}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="p-5 rounded-xl border border-border bg-muted/20"
            >
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-3">
                <g.icon className="w-5 h-5 text-accent" />
              </div>
              <h3 className="font-heading font-bold text-sm mb-1">{g.title}</h3>
              <p className="text-xs text-muted-foreground font-body">{g.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FunnelRiskReversal;
