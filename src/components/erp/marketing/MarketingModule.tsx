import { useState, Suspense, lazy } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MarketingOverview from "./MarketingOverview";
import MarketingCampaigns from "./MarketingCampaigns";
import MarketingContacts from "./MarketingContacts";
import MarketingAIInsights from "./MarketingAIInsights";
import MarketingSocial from "./MarketingSocial";
import PageSkeleton from "@/components/PageSkeleton";

const OutlierInspector = lazy(() => import("@/components/marketing/OutlierInspector"));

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
        <TabsTrigger value="youtube">YouTube Growth</TabsTrigger>
      </TabsList>
      <TabsContent value="overview"><MarketingOverview /></TabsContent>
      <TabsContent value="social"><MarketingSocial /></TabsContent>
      <TabsContent value="campaigns"><MarketingCampaigns /></TabsContent>
      <TabsContent value="contacts"><MarketingContacts /></TabsContent>
      <TabsContent value="ai"><MarketingAIInsights /></TabsContent>
      <TabsContent value="youtube">
        <Suspense fallback={<PageSkeleton />}>
          <OutlierInspector />
        </Suspense>
      </TabsContent>
    </Tabs>
  );
};

export default MarketingModule;
