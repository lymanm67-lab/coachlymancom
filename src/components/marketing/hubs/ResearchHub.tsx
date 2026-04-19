import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, Flame, Brain } from "lucide-react";
import MarketResearch from "@/pages/MarketResearch";
import ContentOpportunityEngine from "@/pages/ContentOpportunityEngine";
import AIResearchHub from "@/pages/AIResearchHub";

const ResearchHub = () => {
  const [tab, setTab] = useState("market");
  return (
    <div className="p-6 lg:p-8">
      <div className="mb-4">
        <h1 className="font-heading text-2xl font-bold text-foreground">Research & Intelligence</h1>
        <p className="text-sm text-muted-foreground mt-1">Market data, content opportunities, and deep AI research in one hub</p>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="market" className="gap-2"><BarChart3 className="w-4 h-4" /> Market Intelligence</TabsTrigger>
          <TabsTrigger value="opportunity" className="gap-2"><Flame className="w-4 h-4" /> Opportunity Engine</TabsTrigger>
          <TabsTrigger value="ai" className="gap-2"><Brain className="w-4 h-4" /> AI Research</TabsTrigger>
        </TabsList>
        <TabsContent value="market" className="-mx-6 lg:-mx-8 -mt-6"><MarketResearch /></TabsContent>
        <TabsContent value="opportunity" className="-mx-6 lg:-mx-8 -mt-6"><ContentOpportunityEngine /></TabsContent>
        <TabsContent value="ai" className="-mx-6 lg:-mx-8 -mt-6"><AIResearchHub /></TabsContent>
      </Tabs>
    </div>
  );
};

export default ResearchHub;
