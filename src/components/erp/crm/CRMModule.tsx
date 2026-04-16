import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Kanban, Activity, Sparkles } from "lucide-react";
import CRMContactsList from "./CRMContactsList";
import CRMPipeline from "./CRMPipeline";
import CRMActivityFeed from "./CRMActivityFeed";
import CRMAIInsights from "./CRMAIInsights";

const CRMModule = () => {
  const [tab, setTab] = useState("contacts");

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-heading font-bold text-foreground">CRM & Relationships</h2>
        <p className="text-sm text-muted-foreground">Manage leads, contacts, pipeline, and follow-ups</p>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="h-auto flex-wrap gap-1">
          <TabsTrigger value="contacts" className="gap-2 text-xs">
            <Users className="w-3.5 h-3.5" /> Contacts
          </TabsTrigger>
          <TabsTrigger value="pipeline" className="gap-2 text-xs">
            <Kanban className="w-3.5 h-3.5" /> Pipeline
          </TabsTrigger>
          <TabsTrigger value="activity" className="gap-2 text-xs">
            <Activity className="w-3.5 h-3.5" /> Activity Feed
          </TabsTrigger>
          <TabsTrigger value="ai" className="gap-2 text-xs">
            <Sparkles className="w-3.5 h-3.5" /> AI Insights
          </TabsTrigger>
        </TabsList>

        <TabsContent value="contacts"><CRMContactsList /></TabsContent>
        <TabsContent value="pipeline"><CRMPipeline /></TabsContent>
        <TabsContent value="activity"><CRMActivityFeed /></TabsContent>
        <TabsContent value="ai"><CRMAIInsights /></TabsContent>
      </Tabs>
    </div>
  );
};

export default CRMModule;
