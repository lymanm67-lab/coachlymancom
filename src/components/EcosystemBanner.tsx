import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

interface EcosystemBannerProps {
  currentPage: "sacred-greeks" | "coaching" | "compliance";
}

const pages = {
  "sacred-greeks": {
    label: "Sacred Greeks",
    description: "Identity and Faith Integration",
    link: "/sacred-greeks",
    external: false,
  },
  coaching: {
    label: "FocusOS App",
    description: "Personal Clarity and Leadership Alignment",
    link: "https://www.focusosapp.com",
    external: true,
  },
  compliance: {
    label: "FocusOS and Compliance",
    description: "Structure, Compliance, and Sustainable Wealth",
    link: "/focused-driven-compliance",
    external: false,
  },
};

const EcosystemBanner = ({ currentPage }: EcosystemBannerProps) => {
  const otherPages = Object.entries(pages).filter(([key]) => key !== currentPage);

  return (
    <div className="bg-dark-section border-b border-dark-section-foreground/10">
      <div className="container mx-auto px-4 py-3">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-sm font-body">
          <span className="text-dark-section-foreground/50">
            Part of the <strong className="text-dark-section-foreground">Focused Driven Leadership Ecosystem</strong>
          </span>
          <span className="hidden sm:inline text-dark-section-foreground/20">|</span>
          <div className="flex items-center gap-3">
            {otherPages.map(([key, page]) =>
              page.external ? (
                <a
                  key={key}
                  href={page.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-secondary hover:text-secondary/80 transition-colors flex items-center gap-1 font-semibold"
                >
                  {page.label}
                  <ArrowRight className="w-3 h-3" />
                </a>
              ) : (
                <Link
                  key={key}
                  to={page.link}
                  className="text-secondary hover:text-secondary/80 transition-colors flex items-center gap-1 font-semibold"
                >
                  {page.label}
                  <ArrowRight className="w-3 h-3" />
                </Link>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EcosystemBanner;
