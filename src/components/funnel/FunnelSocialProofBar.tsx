import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import { Users, TrendingUp, ShieldCheck, Star } from "lucide-react";

const PILLAR_STATS: Record<string, { icon: any; value: string; label: string }[]> = {
  compliance: [
    { icon: ShieldCheck, value: "100+", label: "DODD Agencies Trained" },
    { icon: TrendingUp, value: "0", label: "Avg. Citations Post-Program" },
    { icon: Users, value: "500+", label: "Staff Members Certified" },
    { icon: Star, value: "4.9/5", label: "Provider Satisfaction" },
  ],
  coaching: [
    { icon: Users, value: "600+", label: "Entrepreneurs Coached" },
    { icon: TrendingUp, value: "2-3x", label: "Avg. Revenue Growth" },
    { icon: ShieldCheck, value: "90%", label: "Client Retention Rate" },
    { icon: Star, value: "4.9/5", label: "Client Satisfaction" },
  ],
  faith: [
    { icon: Users, value: "50+", label: "Churches & Chapters" },
    { icon: TrendingUp, value: "3x", label: "Engagement Growth" },
    { icon: ShieldCheck, value: "2", label: "Published Books" },
    { icon: Star, value: "4.9/5", label: "Reader Rating" },
  ],
  finance: [
    { icon: Users, value: "600+", label: "Entrepreneurs Gaining Clarity" },
    { icon: TrendingUp, value: "$2,600", label: "Avg. Annual Waste Eliminated" },
    { icon: ShieldCheck, value: "10 min", label: "Time to Full Financial Picture" },
    { icon: Star, value: "4.9/5", label: "User Satisfaction" },
  ],
};

interface Props {
  pillar?: string;
}

const FunnelSocialProofBar = ({ pillar = "coaching" }: Props) => {
  const normalizedPillar = pillar?.toLowerCase() === "sacred greeks" ? "faith" : (pillar?.toLowerCase() ?? "coaching");
  const stats = PILLAR_STATS[normalizedPillar] || PILLAR_STATS.coaching;

  return (
    <section className="py-8 bg-muted/50 border-y border-border">
      <div className="container mx-auto px-4">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6"
        >
          {stats.map(({ icon: Icon, value, label }) => (
            <div key={label} className="text-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Icon className="w-4 h-4 text-accent" />
                <span className="font-heading text-2xl font-bold">{value}</span>
              </div>
              <p className="text-xs text-muted-foreground font-body">{label}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default FunnelSocialProofBar;
