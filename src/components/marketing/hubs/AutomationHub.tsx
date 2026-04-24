import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Zap, Share2, Inbox } from "lucide-react";
import MarketingAutomation from "../MarketingAutomation";
import SocialWorkflows from "@/pages/SocialWorkflows";
import SocialInbox from "@/pages/SocialInbox";

const AutomationHub = () => {
  const [tab, setTab] = useState("inbox");
  return (
    <div className="p-6 lg:p-8">
      <div className="mb-4">
        <h1 className="font-heading text-2xl font-bold text-foreground">Automation</h1>
        <p className="text-sm text-muted-foreground mt-1">Omni-inbox, AI agent pipelines, and visual social workflow builder</p>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="inbox" className="gap-2"><Inbox className="w-4 h-4" /> Social Inbox</TabsTrigger>
          <TabsTrigger value="automation" className="gap-2"><Zap className="w-4 h-4" /> Agent Pipelines</TabsTrigger>
          <TabsTrigger value="social" className="gap-2"><Share2 className="w-4 h-4" /> Social Workflows</TabsTrigger>
        </TabsList>
        <TabsContent value="inbox" className="-mx-6 lg:-mx-8 -mt-6"><SocialInbox /></TabsContent>
        <TabsContent value="automation" className="-mx-6 lg:-mx-8 -mt-6"><MarketingAutomation /></TabsContent>
        <TabsContent value="social" className="-mx-6 lg:-mx-8 -mt-6"><SocialWorkflows /></TabsContent>
      </Tabs>
    </div>
  );
};

export default AutomationHub;
