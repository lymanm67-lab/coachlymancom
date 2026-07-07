import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Rocket, Target, Calendar, Mail } from "lucide-react";
import CampaignsList from "../CampaignsList";
import LaunchCenter from "../LaunchCenter";
import MarketingWeekly from "../MarketingWeekly";
import BroadcastCampaignsTab from "./BroadcastCampaignsTab";

const CampaignsHub = () => {
  const [tab, setTab] = useState("list");
  return (
    <div className="p-6 lg:p-8">
      <div className="mb-4">
        <h1 className="font-heading text-2xl font-bold text-foreground">Campaigns</h1>
        <p className="text-sm text-muted-foreground mt-1">Plan, launch, and track every campaign in one place</p>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-4">
          <TabsTrigger value="list" className="gap-2"><Rocket className="w-4 h-4" /> All Campaigns</TabsTrigger>
          <TabsTrigger value="broadcasts" className="gap-2"><Mail className="w-4 h-4" /> Email Broadcasts</TabsTrigger>
          <TabsTrigger value="launch" className="gap-2"><Target className="w-4 h-4" /> Launch Center</TabsTrigger>
          <TabsTrigger value="weekly" className="gap-2"><Calendar className="w-4 h-4" /> Weekly Plan</TabsTrigger>
        </TabsList>
        <TabsContent value="list" className="-mx-6 lg:-mx-8 -mt-6"><CampaignsList /></TabsContent>
        <TabsContent value="broadcasts" className="-mx-6 lg:-mx-8 -mt-6"><BroadcastCampaignsTab /></TabsContent>
        <TabsContent value="launch" className="-mx-6 lg:-mx-8 -mt-6"><LaunchCenter /></TabsContent>
        <TabsContent value="weekly" className="-mx-6 lg:-mx-8 -mt-6"><MarketingWeekly /></TabsContent>
      </Tabs>
    </div>
  );
};

export default CampaignsHub;
