import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, Flame, Brain } from "lucide-react";
import MarketResearch from "@/pages/MarketResearch";
import ContentOpportunityEngine from "@/pages/ContentOpportunityEngine";
import AIResearchHub from "@/pages/AIResearchHub";
import { TabIntroNarration } from "@/components/marketing/research/TabIntroNarration";

const TAB_OVERVIEWS: Record<string, { title: string; overview: string; accent: string }> = {
  market: {
    title: "Market Intelligence — what this tab does",
    accent: "text-cyan-400",
    overview:
      "Market Intelligence ranks twenty ideal customer segments across the three pillars: Coaching, Compliance, and Faith. You'll see fit, pain, income, reach, and urgency scores, an affordability map, and the live search queries your buyers type into Google every month. Use the Pain by Product heatmap to spot gaps where no offer covers a high-pain query — those are your next product ideas. Start by filtering to your strongest pillar, export the top five Tier A segments, and turn the highest-volume transactional queries into ad campaigns this week.",
  },
  opportunity: {
    title: "YT Opportunity Engine — what this tab does",
    accent: "text-fuchsia-400",
    overview:
      "The Opportunity Engine searches YouTube for stories your audience is talking about right now, then scores each video on emotional shift, audience value, and response opportunity. Sacred Greeks pulls Black Greek-Letter denouncement and Christian fraternity testimony content. DODD pulls Ohio compliance and audit content. Use the Override Query field with the AI suggestion dropdown to chase a specific angle. Save winners to your library, generate a response brief, and turn the top five into your next week of videos and shorts.",
  },
  ai: {
    title: "AI Research Hub — what this tab does",
    accent: "text-emerald-400",
    overview:
      "The AI Research Hub runs the same question through ChatGPT for analysis and Perplexity for live web research with citations, side by side. Use Perplexity for anything time-sensitive or anything that needs real sources. Use ChatGPT for analysis, copy generation, and structured output. Tap the AI suggestions dropdown to get eight ready-made research prompts based on your niche or trending topics, then refine the winning answer into a blog post, ad hook, or sales script.",
  },
};

const ResearchHub = () => {
  const [tab, setTab] = useState("market");
  const current = TAB_OVERVIEWS[tab];
  return (
    <div className="p-6 lg:p-8">
      <div className="mb-4">
        <h1 className="font-heading text-2xl font-bold text-foreground">Research & Intelligence</h1>
        <p className="text-sm text-muted-foreground mt-1">Market data, content opportunities, and deep AI research in one hub</p>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="market" className="gap-2"><BarChart3 className="w-4 h-4" /> Market Intelligence</TabsTrigger>
          <TabsTrigger value="opportunity" className="gap-2"><Flame className="w-4 h-4" /> YT Opportunity Engine</TabsTrigger>
          <TabsTrigger value="ai" className="gap-2"><Brain className="w-4 h-4" /> AI Research</TabsTrigger>
        </TabsList>

        {current && (
          <TabIntroNarration
            title={current.title}
            overview={current.overview}
            accentClass={current.accent}
          />
        )}

        <TabsContent value="market" className="-mx-6 lg:-mx-8 -mt-6"><MarketResearch /></TabsContent>
        <TabsContent value="opportunity" className="-mx-6 lg:-mx-8 -mt-6"><ContentOpportunityEngine /></TabsContent>
        <TabsContent value="ai" className="-mx-6 lg:-mx-8 -mt-6"><AIResearchHub /></TabsContent>
      </Tabs>
    </div>
  );
};

export default ResearchHub;
