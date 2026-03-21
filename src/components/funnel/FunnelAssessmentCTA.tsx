import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import { ArrowRight, ClipboardCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const PILLAR_ASSESSMENTS: Record<string, { title: string; description: string; route: string }> = {
  compliance: {
    title: "DODD Compliance Risk Scorecard",
    description: "Assess your agency's compliance readiness in 5 minutes. Get your personalized risk score and action plan.",
    route: "/compliance-scorecard",
  },
  coaching: {
    title: "Leadership Clarity Assessment",
    description: "Discover your leadership strengths and blind spots. Get a personalized development roadmap.",
    route: "/leadership-assessment",
  },
  faith: {
    title: "Shattered Masks Archetype Assessment",
    description: "Discover which 'mask' you wear and begin the journey toward authentic leadership.",
    route: "/shattered-masks-assessment",
  },
  finance: {
    title: "Financial Blind Spot Assessment",
    description: "Discover where money is leaking from your personal and business finances. Get a personalized action plan in 2 minutes.",
    route: "/prism-budget",
  },
  general: {
    title: "Find Your Path Assessment",
    description: "Answer a few questions to discover which programs and resources fit your leadership journey.",
    route: "/gateway",
  },
};

interface Props {
  pillar?: string;
}

const FunnelAssessmentCTA = ({ pillar = "general" }: Props) => {
  const navigate = useNavigate();
  const assessment = PILLAR_ASSESSMENTS[pillar] || PILLAR_ASSESSMENTS.general;

  return (
    <section className="py-12 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-body font-semibold mb-4">
            <ClipboardCheck className="w-4 h-4" />
            Free Assessment
          </div>
          <h3 className="font-heading text-2xl font-bold mb-3">{assessment.title}</h3>
          <p className="text-muted-foreground font-body mb-6">{assessment.description}</p>
          <Button
            size="lg"
            className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold"
            onClick={() => navigate(assessment.route)}
          >
            Take the Free Assessment
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </motion.div>
      </div>
    </section>
  );
};

export default FunnelAssessmentCTA;
