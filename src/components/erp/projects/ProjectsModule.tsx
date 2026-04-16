import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ProjectsOverview from "./ProjectsOverview";
import ProjectsList from "./ProjectsList";
import ProjectTasks from "./ProjectTasks";
import ProjectsAIInsights from "./ProjectsAIInsights";

const ProjectsModule = () => {
  const [tab, setTab] = useState("overview");

  return (
    <Tabs value={tab} onValueChange={setTab} className="space-y-4">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="projects">Projects</TabsTrigger>
        <TabsTrigger value="tasks">All Tasks</TabsTrigger>
        <TabsTrigger value="ai">AI Advisor</TabsTrigger>
      </TabsList>
      <TabsContent value="overview"><ProjectsOverview /></TabsContent>
      <TabsContent value="projects"><ProjectsList /></TabsContent>
      <TabsContent value="tasks"><ProjectTasks /></TabsContent>
      <TabsContent value="ai"><ProjectsAIInsights /></TabsContent>
    </Tabs>
  );
};

export default ProjectsModule;
