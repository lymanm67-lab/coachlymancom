import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

const SacredGreeksEmbed = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>SacredGreekLife.com | Dr. Lyman Montgomery</title>
        <meta name="description" content="Explore SacredGreekLife.com — faith and Greek life integration resources by Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://coachlyman.com/sacredgreeks-site" />
      </Helmet>
      <Header />
      <div className="pt-16 flex-1 flex flex-col">
        <div className="bg-muted/50 border-b px-4 py-2 flex items-center justify-between">
          <span className="text-sm text-muted-foreground font-medium">
            Viewing SacredGreekLife.com
          </span>
          <a href="https://www.sacredgreeklife.com" target="_blank" rel="noopener noreferrer">
            <Button variant="ghost" size="sm" className="gap-2 text-xs">
              Open in new tab
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </a>
        </div>
        <iframe
          src="https://www.sacredgreeklife.com"
          title="SacredGreekLife.com"
          className="flex-1 w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
        />
      </div>
    </div>
  );
};

export default SacredGreeksEmbed;
