import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

const SacredGreeksEmbed = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>SacredGreeksLife.com | Dr. Lyman Montgomery</title>
        <meta name="description" content="Explore SacredGreeksLife.com — faith and Greek life integration resources by Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://www.coachlyman.com/sacredgreeks-site" />
      </Helmet>
      <Header />
      <div className="pt-16 flex-1 flex flex-col">
        <div className="bg-muted/50 border-b px-4 py-2 flex items-center justify-between">
          <span className="text-sm text-muted-foreground font-medium">
            Viewing SacredGreeksLife.com
          </span>
          <a href="https://www.sacredgreekslife.com" target="_blank" rel="noopener noreferrer">
            <Button variant="ghost" size="sm" className="gap-2 text-xs">
              Open in new tab
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </a>
        </div>
        <iframe
          src="https://www.sacredgreekslife.com"
          title="SacredGreeksLife.com"
          className="flex-1 w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
        />
      </div>
    </div>
  );
};

export default SacredGreeksEmbed;
