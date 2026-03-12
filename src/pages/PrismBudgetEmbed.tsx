import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import { ExternalLink, BarChart3, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const PrismBudgetEmbed = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>Prism Budget App | Dr. Lyman Montgomery</title>
        <meta name="description" content="Access the Prism Budget App — smart budgeting and financial planning tools by Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://www.coachlyman.com/prism-budget" />
      </Helmet>
      <Header />
      <div className="pt-16 flex-1 flex flex-col">
        <div className="bg-muted/50 border-b px-4 py-2 flex items-center justify-between">
          <span className="text-sm text-muted-foreground font-medium">
            Viewing PrismBudget.com
          </span>
          <div className="flex items-center gap-2">
            <Link to="/financial-command-center">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                <BarChart3 className="w-3.5 h-3.5" />
                FocusOS Capital
              </Button>
            </Link>
            <Link to="/focusos-app">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                <Compass className="w-3.5 h-3.5" />
                FocusOS App
              </Button>
            </Link>
            <a href="https://www.prismbudget.com" target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" size="sm" className="gap-2 text-xs">
                Open in new tab
                <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </a>
          </div>
        </div>
        <iframe
          src="https://www.prismbudget.com"
          title="Prism Budget App"
          className="flex-1 w-full border-0"
          style={{ minHeight: "calc(100vh - 8rem)" }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
        />
      </div>
    </div>
  );
};

export default PrismBudgetEmbed;
