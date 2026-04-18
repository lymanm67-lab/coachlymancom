import { ExternalLink, BarChart3 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const FinanceBudgetApp = () => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-sm">Prism Budget</h3>
          <p className="text-xs text-muted-foreground">See, understand, and control your finances</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/financial-command-center">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
              <BarChart3 className="w-3.5 h-3.5" /> FocusOS™ Capital
            </Button>
          </Link>
          <a href="https://prismbudget.com" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs">
              <ExternalLink className="w-3.5 h-3.5" /> Open Full App
            </Button>
          </a>
        </div>
      </div>
      <div className="rounded-lg overflow-hidden border border-border/40">
        <iframe
          src="https://prismbudget.com"
          title="Prism Budget"
          className="w-full border-0"
          style={{ minHeight: "calc(100vh - 16rem)" }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
        />
      </div>
    </div>
  );
};

export default FinanceBudgetApp;
