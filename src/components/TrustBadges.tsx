import { Shield, Award, Lock, Star } from "lucide-react";

interface TrustBadgesProps {
  variant?: "horizontal" | "compact";
  className?: string;
}

const badges = [
  { icon: Shield, label: "100% Audit Pass Rate" },
  { icon: Award, label: "50,000+ Coached" },
  { icon: Lock, label: "Confidential & Secure" },
  { icon: Star, label: "5-Star Reviews" },
];

const TrustBadges = ({ variant = "horizontal", className = "" }: TrustBadgesProps) => {
  if (variant === "compact") {
    return (
      <div className={`flex flex-wrap items-center gap-3 ${className}`}>
        {badges.slice(0, 3).map((b) => (
          <span key={b.label} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
            <b.icon className="w-3.5 h-3.5 text-accent" />
            {b.label}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className={`flex flex-wrap items-center justify-center gap-6 ${className}`}>
      {badges.map((b) => (
        <div key={b.label} className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
            <b.icon className="w-4 h-4 text-accent" />
          </div>
          <span className="font-medium">{b.label}</span>
        </div>
      ))}
    </div>
  );
};

export default TrustBadges;
