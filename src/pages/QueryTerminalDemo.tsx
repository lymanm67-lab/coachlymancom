import { Helmet } from "react-helmet-async";
import { MapPin, Briefcase, Target, User, Code, DollarSign, Users, Search } from "lucide-react";
import { QueryTerminal, type QueryBlock, type QueryTemplate, type QueryValueMap } from "@/components/marketing/research/QueryTerminal";
import { useState } from "react";
import { Card } from "@/components/ui/card";

const blocks: QueryBlock[] = [
  { key: "location", label: "Location", icon: MapPin, pillar: "compliance", placeholder: "e.g. Ohio, USA" },
  { key: "industry", label: "Industry", icon: Briefcase, pillar: "neutral", options: [
    { value: "DODD Agency" }, { value: "Faith / Ministry" }, { value: "Coaching" }, { value: "Education" }, { value: "Healthcare" },
  ]},
  { key: "intent", label: "Intent Signal", icon: Target, pillar: "faith", options: [
    { value: "Hiring compliance officer" }, { value: "Posting about burnout" }, { value: "Searching for coach" }, { value: "Scaling team" },
  ]},
  { key: "title", label: "Job Title", icon: User, pillar: "neutral", placeholder: "e.g. Executive Director" },
  { key: "tech", label: "Technology", icon: Code, pillar: "compliance", options: [
    { value: "Therap" }, { value: "QuickBooks" }, { value: "Salesforce" }, { value: "HubSpot" },
  ]},
  { key: "revenue", label: "Revenue", icon: DollarSign, pillar: "coaching", options: [
    { value: "<$500k" }, { value: "$500k - $2M" }, { value: "$2M - $10M" }, { value: "$10M+" },
  ]},
  { key: "headcount", label: "Headcount", icon: Users, pillar: "neutral", options: [
    { value: "1-10" }, { value: "11-50" }, { value: "51-200" }, { value: "200+" },
  ]},
];

const templates: QueryTemplate[] = [
  { label: "DODD Agency Owners (Ohio)", values: { location: "Ohio, USA", industry: "DODD Agency", title: "Executive Director" } },
  { label: "High-Intent Coaching Buyers", values: { industry: "Coaching", intent: "Searching for coach", revenue: "$500k - $2M" } },
  { label: "Faith Leaders Scaling", values: { industry: "Faith / Ministry", intent: "Scaling team", headcount: "11-50" } },
];

export default function QueryTerminalDemo() {
  const [lastQuery, setLastQuery] = useState<{ values: QueryValueMap; q: string } | null>(null);

  return (
    <div className="container mx-auto py-8 max-w-4xl space-y-6">
      <Helmet>
        <title>Query Terminal Demo | Market Intelligence</title>
        <meta name="description" content="Block-style query builder preview for Market Intelligence research tools" />
      </Helmet>

      <header className="space-y-2">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <Search className="w-3 h-3" /> Phase A1 · Component preview
        </div>
        <h1 className="text-3xl font-bold">Block Query Terminal</h1>
        <p className="text-sm text-muted-foreground max-w-2xl">
          Reusable filter-block UI for persona, YouTube opportunity, and SEO research tools.
          Pillar-aware accents (Faith / Compliance / Coaching). No backend yet — this preview
          just echoes the assembled query.
        </p>
      </header>

      <QueryTerminal
        blocks={blocks}
        templates={templates}
        onSearch={(values, q) => setLastQuery({ values, q })}
      />

      {lastQuery && (
        <Card className="p-4 border-primary/30 bg-primary/5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Search fired</p>
          <code className="text-xs font-mono break-all text-foreground">{lastQuery.q}</code>
          <pre className="mt-3 text-[11px] font-mono text-muted-foreground bg-background/60 rounded p-2 overflow-x-auto">
{JSON.stringify(lastQuery.values, null, 2)}
          </pre>
        </Card>
      )}
    </div>
  );
}
