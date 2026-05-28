import { useState } from "react";
import { Bot, Sparkles, LayoutDashboard, Users, Briefcase, Compass, Workflow, BookOpen, ShieldCheck, ListChecks } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DashboardTab } from "./tabs/DashboardTab";
import { AgentsTab } from "./tabs/AgentsTab";
import { WorkspacesTab } from "./tabs/WorkspacesTab";
import { TaskRouterTab } from "./tabs/TaskRouterTab";
import { WorkflowsTab } from "./tabs/WorkflowsTab";
import { PromptsTab } from "./tabs/PromptsTab";
import { ApprovalsTab } from "./tabs/ApprovalsTab";
import { ReviewTab } from "./tabs/ReviewTab";

interface Props {
  onOpenAssistant: () => void;
}

const TABS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "agents", label: "Agents", icon: Users },
  { id: "workspaces", label: "Workspaces", icon: Briefcase },
  { id: "router", label: "Task Router", icon: Compass },
  { id: "workflows", label: "Workflows", icon: Workflow },
  { id: "prompts", label: "Prompts", icon: BookOpen },
  { id: "approvals", label: "Approvals", icon: ShieldCheck },
  { id: "review", label: "Review", icon: ListChecks },
];

const AICommandCenter = ({ onOpenAssistant }: Props) => {
  const [tab, setTab] = useState("dashboard");

  return (
    <div className="space-y-6">
      {/* Hero */}
      <Card className="bg-gradient-to-br from-amber-500/10 via-card to-card border-amber-400/30">
        <CardContent className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-11 h-11 rounded-xl bg-amber-400/20 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h2 className="text-xl font-heading font-bold text-foreground">AI Agent Command Center</h2>
                  <p className="text-sm text-muted-foreground">Route every task to the right AI. Approve with discipline.</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
                ChatGPT for strategy. Perplexity for current facts. Manus for execution. Claude for deep writing. Gamma for visuals.
                Use the Task Router when in doubt, and run the Review Checklist before anything ships.
              </p>
            </div>
            <Button onClick={onOpenAssistant} className="gap-2">
              <Sparkles className="w-4 h-4" /> Open AI Assistant
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={setTab} className="space-y-4">
        <TabsList className="flex flex-wrap h-auto justify-start bg-card/40 p-1">
          {TABS.map((t) => (
            <TabsTrigger key={t.id} value={t.id} className="text-xs gap-1.5 data-[state=active]:bg-amber-400/15 data-[state=active]:text-amber-200">
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="dashboard"><DashboardTab onNavigate={setTab} /></TabsContent>
        <TabsContent value="agents"><AgentsTab /></TabsContent>
        <TabsContent value="workspaces"><WorkspacesTab /></TabsContent>
        <TabsContent value="router"><TaskRouterTab /></TabsContent>
        <TabsContent value="workflows"><WorkflowsTab /></TabsContent>
        <TabsContent value="prompts"><PromptsTab /></TabsContent>
        <TabsContent value="approvals"><ApprovalsTab /></TabsContent>
        <TabsContent value="review"><ReviewTab /></TabsContent>
      </Tabs>
    </div>
  );
};

export default AICommandCenter;
