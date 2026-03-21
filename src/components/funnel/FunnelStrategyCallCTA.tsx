import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import { ArrowRight, Calendar, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const PILLAR_CTA: Record<string, { headline: string; subtext: string; applyLabel: string }> = {
  compliance: {
    headline: "Ready to Make Your Agency Audit-Proof?",
    subtext: "Schedule a free Compliance Power Day consultation with Dr. Montgomery. We'll audit your current systems, identify gaps, and build a custom compliance roadmap — in one session.",
    applyLabel: "Apply for Agency Consulting",
  },
  coaching: {
    headline: "Ready to Build a Business That Runs Without You?",
    subtext: "Book a free clarity call with Dr. Montgomery to identify your biggest growth opportunity and build a custom action plan for your next 90 days.",
    applyLabel: "Apply for Executive Coaching",
  },
  faith: {
    headline: "Ready to Lead the Faith & Fraternity Conversation?",
    subtext: "Schedule a free strategy session to explore how Dr. Montgomery can support your ministry, chapter, or university program with a customized engagement plan.",
    applyLabel: "Apply for Ministry Consulting",
  },
  finance: {
    headline: "Ready to Take Full Control of Your Finances?",
    subtext: "Book a free 15-minute financial review call. We'll identify hidden leaks in your personal and business finances and build a plan to plug them fast.",
    applyLabel: "Book My Free Financial Review",
  },
};

interface Props {
  calendlyUrl?: string;
  ctaText?: string;
  pillar?: string;
}

const FunnelStrategyCallCTA = ({ calendlyUrl, ctaText = "Book Your Strategy Call", pillar = "coaching" }: Props) => {
  const navigate = useNavigate();
  const normalizedPillar = pillar?.toLowerCase() === "sacred greeks" ? "faith" : (pillar?.toLowerCase() ?? "coaching");
  const ctaCopy = PILLAR_CTA[normalizedPillar] || PILLAR_CTA.coaching;

  return (
    <section className="py-16" style={{ background: "var(--gradient-dark)" }}>
      <div className="container mx-auto px-4">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/20 text-accent text-sm font-body font-semibold mb-6">
            <Phone className="w-4 h-4" />
            Limited Spots Available
          </div>
          <h2 className="font-heading text-3xl font-bold text-white mb-4">
            {ctaCopy.headline}
          </h2>
          <p className="text-white/70 font-body mb-8 max-w-lg mx-auto">
            {ctaCopy.subtext}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              size="lg"
              className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold h-14 px-8"
              onClick={() => {
                if (calendlyUrl) {
                  window.open(calendlyUrl, "_blank");
                } else {
                  navigate("/strategy-call");
                }
              }}
            >
              <Calendar className="w-5 h-5 mr-2" />
              {ctaText}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10 h-14 px-8"
              onClick={() => navigate("/apply")}
            >
              {ctaCopy.applyLabel}
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default FunnelStrategyCallCTA;
