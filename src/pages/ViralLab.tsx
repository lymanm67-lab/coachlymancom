import { Helmet } from "react-helmet-async";
import { useState } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Library, Sparkles } from "lucide-react";
import TemplateLibrary from "@/components/viral/TemplateLibrary";
import ViralCoach from "@/components/viral/ViralCoach";

const ViralLab = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const [tab, setTab] = useState("library");

  if (checking || !isAdmin) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <Helmet>
        <title>Viral Lab | Coach Lyman</title>
        <meta name="description" content="Swipe-ready viral templates and AI critique for short-form content." />
      </Helmet>

      <div className="max-w-7xl mx-auto">
        <header className="mb-6">
          <h1 className="font-heading text-2xl md:text-3xl font-bold flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-primary" /> Viral Lab
          </h1>
          <p className="text-sm text-muted-foreground">Curated hook templates and an AI coach that critiques your draft reel.</p>
        </header>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="library" className="gap-2"><Library className="w-4 h-4" /> Template Library</TabsTrigger>
            <TabsTrigger value="coach" className="gap-2"><Sparkles className="w-4 h-4" /> AI Coach</TabsTrigger>
          </TabsList>
          <TabsContent value="library" className="mt-4"><TemplateLibrary /></TabsContent>
          <TabsContent value="coach" className="mt-4"><ViralCoach /></TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ViralLab;
