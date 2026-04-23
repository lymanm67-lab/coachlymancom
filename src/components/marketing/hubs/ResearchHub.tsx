import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, Flame, Brain, Users, Send } from "lucide-react";
import MarketResearch from "@/pages/MarketResearch";
import ContentOpportunityEngine from "@/pages/ContentOpportunityEngine";
import AIResearchHub from "@/pages/AIResearchHub";
import ProspectFinder from "@/pages/ProspectFinder";
import { OutreachSequencer } from "@/components/marketing/research/OutreachSequencer";
import { TabIntroNarration } from "@/components/marketing/research/TabIntroNarration";
import { LibraryPersistenceTest } from "@/components/marketing/research/LibraryPersistenceTest";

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
  prospects: {
    title: "Prospect Finder — what this tab does",
    accent: "text-amber-400",
    overview:
      "Prospect Finder is a hybrid lookup that combines Apollo (75 free people searches per month) with Hunter.io (25 free email verifications per month). Use the quick templates to load proven filter sets like DODD Agency Owners in Ohio or Church Youth Pastors in the Midwest, then refine titles, seniority, company size, industries, and location. Apollo finds the contacts and surfaces verified emails when available. For anyone missing a verified email, click Find via Hunter to enrich one prospect at a time. The credit meter at the top right tells you exactly how many free lookups remain so you never blow the cap. Export to CSV when you have a clean list ready for outreach.",
  },
  sequencer: {
    title: "Outreach Sequencer — what this tab does",
    accent: "text-rose-400",
    overview:
      "The Sequencer turns prospects into multi-touch email cadences. Build a sequence with Day 0, 3, 7, 14 touchpoints, write subject lines and bodies with merge tokens like {{first_name}} and {{company}}, then enroll prospects from Prospect Finder with one click. Sequences pause automatically when a prospect replies, and you can flip a sequence between Live and Paused at any time. Start with the 4-Touch Coach Outreach template to see the structure.",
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
        <TabsList className="mb-4 flex-wrap h-auto">
          <TabsTrigger value="market" className="gap-2"><BarChart3 className="w-4 h-4" /> Market Intelligence</TabsTrigger>
          <TabsTrigger value="opportunity" className="gap-2"><Flame className="w-4 h-4" /> YT Opportunity Engine</TabsTrigger>
          <TabsTrigger value="ai" className="gap-2"><Brain className="w-4 h-4" /> AI Research</TabsTrigger>
          <TabsTrigger value="prospects" className="gap-2"><Users className="w-4 h-4 text-amber-400" /> Prospect Finder</TabsTrigger>
          <TabsTrigger value="sequencer" className="gap-2"><Send className="w-4 h-4 text-rose-400" /> Sequencer</TabsTrigger>
        </TabsList>

        {current && (
          <TabIntroNarration
            title={current.title}
            overview={current.overview}
            accentClass={current.accent}
          />
        )}

        <TabsContent value="market" className="-mx-6 lg:-mx-8 -mt-6"><MarketResearch /></TabsContent>
        <TabsContent value="opportunity" className="-mx-6 lg:-mx-8 -mt-6">
          <div className="px-6 lg:px-8 pt-4"><LibraryPersistenceTest /></div>
          <ContentOpportunityEngine />
        </TabsContent>
        <TabsContent value="ai" className="-mx-6 lg:-mx-8 -mt-6"><AIResearchHub /></TabsContent>
        <TabsContent value="prospects" className="-mx-6 lg:-mx-8 -mt-6"><ProspectFinder /></TabsContent>
        <TabsContent value="sequencer" className="-mx-6 lg:-mx-8 -mt-6"><OutreachSequencer /></TabsContent>
      </Tabs>
    </div>
  );
};

export default ResearchHub;
