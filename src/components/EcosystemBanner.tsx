import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

interface EcosystemBannerProps {
  currentPage: "sacred-greeks" | "coaching" | "compliance";
}

const pages = {
  "sacred-greeks": {
    label: "Sacred Greeks",
    description: "Identity and Faith Integration",
  },
  coaching: {
    label: "Focused Driven Coaching",
    description: "Personal Clarity and Leadership Alignment",
  },
  compliance: {
    label: "FocusOS and Compliance",
    description: "Structure, Compliance, and Sustainable Wealth",
  },
};

const links: Record<string, string> = {
  "sacred-greeks": "/sacred-greeks",
  coaching: "/focus-driven-coaching",
  compliance: "/focused-driven-compliance",
};

const EcosystemBanner = ({ currentPage }: EcosystemBannerProps) => {
  const otherPages = Object.entries(pages).filter(([key]) => key !== currentPage);

  return (
    <div className="bg-muted/50 border-b border-border">
      <div className="container mx-auto px-4 py-3">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-sm font-body">
          <span className="text-muted-foreground">
            Part of the <strong className="text-foreground">Focused Driven Leadership Ecosystem</strong> by Dr. Lyman Montgomery
          </span>
          <span className="hidden sm:inline text-muted-foreground/50">|</span>
          <div className="flex items-center gap-3">
            {otherPages.map(([key, page]) => (
              <Link
                key={key}
                to={links[key]}
                className="text-accent hover:text-accent/80 transition-colors flex items-center gap-1"
              >
                {page.label}
                <ArrowRight className="w-3 h-3" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EcosystemBanner;
