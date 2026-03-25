import { motion } from "framer-motion";
import { Rocket, Shield, TrendingUp, Settings, Award } from "lucide-react";

interface RoadmapPhase {
  label: string;
  title: string;
  days: string;
  icon: React.ReactNode;
  highlights: string[];
  color: string;
}

const phases: RoadmapPhase[] = [
  {
    label: "QUICK START",
    title: "Foundation",
    days: "Days 1–30",
    icon: <Rocket className="w-5 h-5" />,
    highlights: [
      "Focus OS onboarding & setup",
      "Compliance gap analysis",
      "Billing review & optimization",
      "Business structure clarity",
    ],
    color: "45 80% 50%",
  },
  {
    label: "MILESTONE 1",
    title: "Stabilization",
    days: "Days 31–90",
    icon: <Shield className="w-5 h-5" />,
    highlights: [
      "Priority compliance fixes",
      "Simulated DODD inspection",
      "Client acquisition strategy",
      "Remote management systems",
    ],
    color: "195 60% 45%",
  },
  {
    label: "MILESTONE 2",
    title: "Growth Activation",
    days: "Days 91–180",
    icon: <TrendingUp className="w-5 h-5" />,
    highlights: [
      "Pursue third client",
      "Hiring & onboarding workflows",
      "Second home planning",
      "Performance contract review",
    ],
    color: "160 50% 40%",
  },
  {
    label: "MILESTONE 3",
    title: "Scaling Systems",
    days: "Days 181–270",
    icon: <Settings className="w-5 h-5" />,
    highlights: [
      "Standard operating procedures",
      "Staff accountability systems",
      "Second home feasibility",
      "Mid-year compliance update",
    ],
    color: "270 40% 50%",
  },
  {
    label: "MILESTONE 4",
    title: "Legacy & Independence",
    days: "Days 271–365",
    icon: <Award className="w-5 h-5" />,
    highlights: [
      "Year-end compliance audit",
      "Succession planning",
      "Year 2 revenue targets",
      "Transition to advisory",
    ],
    color: "25 70% 50%",
  },
];

interface ProposalRoadmapProps {
  brandPrimary?: string;
  brandAccent?: string;
}

const ProposalRoadmap = ({ brandPrimary = "225 30% 18%", brandAccent = "45 80% 50%" }: ProposalRoadmapProps) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div
        className="px-8 py-6 relative overflow-hidden"
        style={{ backgroundColor: `hsl(${brandPrimary})` }}
      >
        <div className="absolute inset-0 opacity-[0.06]" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
          backgroundSize: "20px 20px",
        }} />
        <div className="relative">
          <div className="text-xs font-semibold tracking-[0.2em] uppercase mb-1" style={{ color: `hsl(${brandAccent})` }}>
            Your Journey
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            12-Month Roadmap
          </h2>
          <p className="text-white/60 text-sm mt-1">Quick Start → Sustainable Growth</p>
        </div>
      </div>

      {/* Timeline */}
      <div className="px-8 py-8">
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-[23px] top-4 bottom-4 w-[2px] bg-gradient-to-b from-slate-200 via-slate-300 to-slate-200" />

          <div className="space-y-0">
            {phases.map((phase, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1, duration: 0.4 }}
                className="relative flex gap-5 group"
              >
                {/* Node */}
                <div className="relative z-10 flex flex-col items-center pt-1">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg shrink-0 transition-transform group-hover:scale-110"
                    style={{
                      backgroundColor: `hsl(${phase.color})`,
                      boxShadow: `0 4px 14px -3px hsl(${phase.color} / 0.4)`,
                    }}
                  >
                    {phase.icon}
                  </div>
                </div>

                {/* Content card */}
                <div className="flex-1 pb-6">
                  <div
                    className="rounded-lg border border-slate-100 p-5 transition-all group-hover:border-slate-200 group-hover:shadow-sm"
                    style={{
                      background: `linear-gradient(135deg, hsl(${phase.color} / 0.03), transparent)`,
                    }}
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span
                        className="text-[10px] font-bold tracking-[0.15em] uppercase px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: `hsl(${phase.color} / 0.12)`,
                          color: `hsl(${phase.color})`,
                        }}
                      >
                        {phase.label}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">{phase.days}</span>
                    </div>
                    <h3 className="font-bold text-slate-800 text-base mb-2">{phase.title}</h3>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                      {phase.highlights.map((h, hIdx) => (
                        <div key={hIdx} className="flex items-start gap-2 text-sm text-slate-600">
                          <div
                            className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                            style={{ backgroundColor: `hsl(${phase.color})` }}
                          />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Monthly investment bar */}
        <div
          className="mt-4 rounded-lg p-4 flex items-center justify-between"
          style={{ backgroundColor: `hsl(${brandPrimary} / 0.04)`, border: `1px solid hsl(${brandPrimary} / 0.08)` }}
        >
          <div>
            <div className="text-xs text-slate-500 uppercase tracking-wide font-medium">Combined Monthly Investment</div>
            <div className="text-lg font-bold text-slate-800">$666.16<span className="text-sm font-normal text-slate-400">/month</span></div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500 uppercase tracking-wide font-medium">12-Month Total</div>
            <div className="text-lg font-bold" style={{ color: `hsl(${brandAccent})` }}>$7,993.92</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProposalRoadmap;
