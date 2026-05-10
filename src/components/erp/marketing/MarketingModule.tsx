import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MarketingOverview from "./MarketingOverview";
import MarketingCampaigns from "./MarketingCampaigns";
import MarketingContacts from "./MarketingContacts";
import MarketingAIInsights from "./MarketingAIInsights";
import MarketingSocial from "./MarketingSocial";

const MarketingModule = () => {
  const [tab, setTab] = useState("overview");

  return (
    <Tabs value={tab} onValueChange={setTab} className="space-y-4">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="social">Social</TabsTrigger>
        <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
        <TabsTrigger value="contacts">Contacts</TabsTrigger>
        <TabsTrigger value="ai">AI Advisor</TabsTrigger>
      </TabsList>
      <TabsContent value="overview"><MarketingOverview /></TabsContent>
      <TabsContent value="social"><MarketingSocial /></TabsContent>
      <TabsContent value="campaigns"><MarketingCampaigns /></TabsContent>
      <TabsContent value="contacts"><MarketingContacts /></TabsContent>
      <TabsContent value="ai"><MarketingAIInsights /></TabsContent>
    </Tabs>
  );
};

export default MarketingModule;
