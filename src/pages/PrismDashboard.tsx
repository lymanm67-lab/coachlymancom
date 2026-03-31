import { Helmet } from "react-helmet-async";
import { ExternalLink, BarChart3, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import prismLogo from "@/assets/prism/prism-logo.png";

const PrismDashboard = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>Prism Money | Financial Control System</title>
        <meta name="description" content="Access your Prism Money dashboard — see, understand, and control your personal and business finances." />
      </Helmet>
      <div className="flex-1 flex flex-col">
        <div className="bg-[hsl(220_25%_8%)] border-b border-[hsl(220_20%_15%)] px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={prismLogo} alt="Prism" className="w-5 h-5" />
            <span className="text-sm text-[hsl(220_15%_60%)] font-medium">
              Viewing PrismBudget.com
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/financial-command-center">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs border-[hsl(220_20%_20%)] bg-transparent text-[hsl(220_15%_60%)] hover:bg-white/5 hover:text-white">
                <BarChart3 className="w-3.5 h-3.5" />
                FocusOS™ Capital
              </Button>
            </Link>
            <a href="https://prismbudget.com" target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" size="sm" className="gap-2 text-xs text-[hsl(220_15%_60%)] hover:bg-white/5 hover:text-white">
                Open in new tab
                <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </a>
          </div>
        </div>
        <iframe
          src="https://prismbudget.com"
          title="Prism Money Dashboard"
          className="flex-1 w-full border-0"
          style={{ minHeight: "calc(100vh - 8rem)" }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
        />
      </div>
    </div>
  );
};

export default PrismDashboard;
