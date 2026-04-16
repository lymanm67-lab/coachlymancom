import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DocumentsOverview from "./DocumentsOverview";
import DocumentsVault from "./DocumentsVault";
import AgreementsTracker from "./AgreementsTracker";
import DocumentsAIInsights from "./DocumentsAIInsights";

const DocumentsModule = () => {
  const [tab, setTab] = useState("overview");

  return (
    <Tabs value={tab} onValueChange={setTab} className="space-y-4">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="vault">Document Vault</TabsTrigger>
        <TabsTrigger value="agreements">Agreements</TabsTrigger>
        <TabsTrigger value="ai">AI Advisor</TabsTrigger>
      </TabsList>
      <TabsContent value="overview"><DocumentsOverview /></TabsContent>
      <TabsContent value="vault"><DocumentsVault /></TabsContent>
      <TabsContent value="agreements"><AgreementsTracker /></TabsContent>
      <TabsContent value="ai"><DocumentsAIInsights /></TabsContent>
    </Tabs>
  );
};

export default DocumentsModule;
