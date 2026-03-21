import { Shield, Heart, Target, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import ScrollReveal from "@/components/ScrollReveal";

const segments = [
  {
    icon: Shield,
    title: "I lead a DODD agency and need compliance and structure",
    iconColor: "text-accent",
    iconBg: "bg-accent/10",
    borderAccent: "group-hover:border-accent/40",
  },
  {
    icon: Heart,
    title: "I'm navigating faith and Greek life",
    iconColor: "text-secondary",
    iconBg: "bg-secondary/10",
    borderAccent: "group-hover:border-secondary/40",
  },
  {
    icon: Target,
    title: "I'm seeking clarity, direction, and personal growth",
    iconColor: "text-primary",
    iconBg: "bg-primary/10",
    borderAccent: "group-hover:border-primary/40",
  },
];

const IdentitySegment = () => {
  return (
    <section className="py-16 md:py-20 bg-background" aria-label="Choose your path">
      <div className="container mx-auto px-4">
        <ScrollReveal>
          <div className="text-center mb-10 max-w-2xl mx-auto">
            <h2 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-3">
              Not sure where to start? You're in the right place.
            </h2>
            <p className="text-muted-foreground font-body text-base">
              Choose what best describes you, or take the assessment for a personalized path.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid md:grid-cols-3 gap-5 max-w-4xl mx-auto">
          {segments.map((seg) => {
            const Icon = seg.icon;
            return (
              <Link
                key={seg.title}
                to="/quizzes"
                className={`group block rounded-2xl border border-border/60 ${seg.borderAccent} bg-card p-6 text-center transition-all duration-300 hover:shadow-lg hover:-translate-y-1`}
              >
                <div className={`w-14 h-14 rounded-xl ${seg.iconBg} flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className={`w-7 h-7 ${seg.iconColor}`} />
                </div>
                <p className="font-body text-sm font-semibold text-foreground leading-snug mb-4">
                  {seg.title}
                </p>
                <span className={`inline-flex items-center gap-1 text-xs font-bold ${seg.iconColor} font-body`}>
                  Find Your Path
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-300" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default IdentitySegment;
