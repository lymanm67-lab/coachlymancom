import { Link } from "react-router-dom";
import { BookOpen, Shield, Compass } from "lucide-react";

const pillars = [
  {
    icon: BookOpen,
    title: "Leadership Coaching Guide",
    description: "Complete guide to leadership coaching, methods, and ROI",
    href: "/leadership-coaching",
    color: "hsl(var(--primary))",
  },
  {
    icon: Shield,
    title: "Compliance Training Guide",
    description: "DODD compliance essentials, common gaps, and solutions",
    href: "/compliance-training",
    color: "hsl(var(--accent))",
  },
  {
    icon: Compass,
    title: "Rejection Resilience Guide",
    description: "Science-backed strategies to turn rejection into fuel",
    href: "/rejection-resilience",
    color: "hsl(var(--secondary))",
  },
];

interface PillarPageLinksProps {
  exclude?: string;
  className?: string;
}

const PillarPageLinks = ({ exclude, className = "" }: PillarPageLinksProps) => {
  const filtered = pillars.filter((p) => p.href !== exclude);

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-${filtered.length} gap-4 ${className}`}>
      {filtered.map((p) => (
        <Link
          key={p.href}
          to={p.href}
          className="flex items-start gap-3 p-4 rounded-xl border border-border/50 bg-card hover:border-primary/30 hover:shadow-md transition-all group"
        >
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: `${p.color}15` }}
          >
            <p.icon className="w-5 h-5" style={{ color: p.color }} />
          </div>
          <div>
            <h4 className="font-heading font-bold text-foreground group-hover:text-accent transition-colors text-sm">
              {p.title}
            </h4>
            <p className="text-xs text-muted-foreground font-body mt-0.5">{p.description}</p>
          </div>
        </Link>
      ))}
    </div>
  );
};

export default PillarPageLinks;
