import { Helmet } from "react-helmet-async";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

const FocusOSHREmbed = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Helmet>
        <title>FocusOS HR — Compliance & HR App | Dr. Lyman Montgomery</title>
        <meta name="description" content="Access the FocusOS HR compliance and human resources app — streamline HR audits, policies, and compliance workflows for your organization." />
        <link rel="canonical" href="https://www.coachlyman.com/focusos-hr" />
        <meta property="og:title" content="FocusOS HR — Compliance & HR App" />
        <meta property="og:description" content="Streamline HR audits, policies, and compliance workflows for your organization with FocusOS HR." />
        <meta property="og:url" content="https://www.coachlyman.com/focusos-hr" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="FocusOS HR — Compliance & HR App" />
        <meta name="twitter:description" content="Streamline HR audits, policies, and compliance workflows with FocusOS HR." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
      </Helmet>
      <div className="flex-1 flex flex-col">
        <div className="bg-muted/50 border-b px-4 py-2 flex items-center justify-between">
          <span className="text-sm text-muted-foreground font-medium">
            Viewing FocusOSHR.com
          </span>
          <a href="https://www.focusoshr.com" target="_blank" rel="noopener noreferrer">
            <Button variant="ghost" size="sm" className="gap-2 text-xs">
              Open in new tab
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </a>
        </div>
        <iframe
          src="https://www.focusoshr.com"
          title="FocusOS HR — Compliance & HR App"
          className="flex-1 w-full border-0"
          style={{ minHeight: "calc(100vh - 8rem)" }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
        />
      </div>
    </div>
  );
};

export default FocusOSHREmbed;
