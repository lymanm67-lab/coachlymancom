import { Helmet } from "react-helmet-async";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

const FocusOSEmbed = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>FocusOS App | Dr. Lyman Montgomery</title>
        <meta name="description" content="Access the FocusOS coaching app — leadership coaching and lifestyle strategy tools by Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://www.coachlyman.com/focusos-app" />
      </Helmet>
      <div className="flex-1 flex flex-col">
        <div className="bg-muted/50 border-b px-4 py-2 flex items-center justify-between">
          <span className="text-sm text-muted-foreground font-medium">
            Viewing FocusOSApp.com
          </span>
          <a href="https://www.focusosapp.com" target="_blank" rel="noopener noreferrer">
            <Button variant="ghost" size="sm" className="gap-2 text-xs">
              Open in new tab
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </a>
        </div>
        <iframe
          src="https://www.focusosapp.com"
          title="FocusOS App"
          className="flex-1 w-full border-0"
          style={{ minHeight: "calc(100vh - 8rem)" }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
        />
      </div>
    </div>
  );
};

export default FocusOSEmbed;
