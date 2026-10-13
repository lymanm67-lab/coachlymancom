import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Globe, Palette, BookmarkPlus, Video, TrendingUp } from "lucide-react";
import ContentStudio from "../ContentStudio";
import TranslationHub from "../TranslationHub";
import AssetBriefBuilder from "../AssetBriefBuilder";
import PromptVault from "../PromptVault";
import OutlierInspector from "../OutlierInspector";
import AIAvatarStudio from "@/pages/AIAvatarStudio";

const CreationHub = () => {
  const [tab, setTab] = useState(useSearchParams()[0].get("tab") || "write");
  const [seed, setSeed] = useState<{ text: string; n: number } | null>(null);
  return (
    <div className="p-6 lg:p-8">
      <div className="mb-4">
        <h1 className="font-heading text-2xl font-bold text-foreground">Creation Studio</h1>
        <p className="text-sm text-muted-foreground mt-1">Write, translate, brief assets, save prompts, and produce avatar video</p>
      </div>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-4 flex-wrap h-auto">
          <TabsTrigger value="write" className="gap-2"><FileText className="w-4 h-4" /> Write</TabsTrigger>
          <TabsTrigger value="outliers" className="gap-2"><TrendingUp className="w-4 h-4" /> Outliers</TabsTrigger>
          <TabsTrigger value="avatar" className="gap-2"><Video className="w-4 h-4" /> AI Avatar</TabsTrigger>
          <TabsTrigger value="translate" className="gap-2"><Globe className="w-4 h-4" /> Translate</TabsTrigger>
          <TabsTrigger value="assets" className="gap-2"><Palette className="w-4 h-4" /> Asset Briefs</TabsTrigger>
          <TabsTrigger value="prompts" className="gap-2"><BookmarkPlus className="w-4 h-4" /> Prompt Vault</TabsTrigger>
        </TabsList>
        <TabsContent value="write" className="-mx-6 lg:-mx-8 -mt-6"><ContentStudio key={seed?.n ?? 0} initialTopic={seed?.text} /></TabsContent>
        <TabsContent value="outliers" className="-mx-6 lg:-mx-8 -mt-6">
          <OutlierInspector onUseHook={(text) => { setSeed((s) => ({ text, n: (s?.n ?? 0) + 1 })); setTab("write"); }} />
        </TabsContent>
        <TabsContent value="avatar" className="-mx-6 lg:-mx-8 -mt-6"><AIAvatarStudio /></TabsContent>
        <TabsContent value="translate" className="-mx-6 lg:-mx-8 -mt-6"><TranslationHub /></TabsContent>
        <TabsContent value="assets" className="-mx-6 lg:-mx-8 -mt-6"><AssetBriefBuilder /></TabsContent>
        <TabsContent value="prompts" className="-mx-6 lg:-mx-8 -mt-6"><PromptVault /></TabsContent>
      </Tabs>
    </div>
  );
};

export default CreationHub;
