import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SectionProps } from "./SectionProps";
import { SimulatorPlatform } from "../types";
import { MetaSimulator } from "./simulator/MetaSimulator";
import { GoogleSimulator } from "./simulator/GoogleSimulator";
import { LinkedInSimulator } from "./simulator/LinkedInSimulator";
import { ScenarioSelector } from "./simulator/ScenarioSelector";
import { CampaignScorecard } from "./simulator/CampaignScorecard";
import { AdPreview } from "./simulator/AdPreview";
import { ExportBuildSheet } from "./simulator/ExportBuildSheet";
import { LiveSetupGuide } from "./simulator/LiveSetupGuide";
import { scoreCampaign } from "../scoring";
import { ScenarioTemplate } from "../scenarios";
import { Monitor, Gamepad2, Hammer, Search, Sparkles, Eye, Shield, Download, Rocket } from "lucide-react";
import { AdTermsGlossary } from "./simulator/AdTermsGlossary";

const PLATFORM_OPTIONS: { value: SimulatorPlatform; label: string; icon: string; color: string }[] = [
  { value: "meta", label: "Meta Ads", icon: "📘", color: "border-blue-500/30 hover:border-blue-500/60" },
  { value: "google", label: "Google Ads", icon: "🔍", color: "border-green-500/30 hover:border-green-500/60" },
  { value: "linkedin", label: "LinkedIn Ads", icon: "💼", color: "border-sky-500/30 hover:border-sky-500/60" },
];

export function SimulatorSection({ draft, updateSection, setAiInsight, setAiLoading }: SectionProps) {
  const sim = draft.simulator;
  const simMode = draft.simulatorMode;
  const [showScenarios, setShowScenarios] = useState(true);
  const [activeTab, setActiveTab] = useState("setup");

  const score = useMemo(() => scoreCampaign(draft), [draft]);

  const updateSim = (field: string, value: any) => {
    updateSection("simulator", { ...sim, [field]: value });
  };

  const updatePlatformData = (platform: "meta" | "google" | "linkedin", field: string, value: string) => {
    updateSection("simulator", {
      ...sim,
      [platform]: { ...sim[platform], [field]: value },
    });
  };

  const selectPlatform = (p: SimulatorPlatform) => {
    updateSim("platform", p);
    setShowScenarios(true);
  };

  const handleSelectScenario = (scenario: ScenarioTemplate) => {
    // Apply prefill values
    const platform = scenario.platform as "meta" | "google" | "linkedin";
    const updatedPlatformData = { ...sim[platform] };
    
    for (const [key, value] of Object.entries(scenario.prefill)) {
      const parts = key.split(".");
      if (parts.length === 2 && parts[0] === platform) {
        (updatedPlatformData as any)[parts[1]] = value;
      }
    }

    updateSection("simulator", {
      ...sim,
      [platform]: updatedPlatformData,
    });
    setShowScenarios(false);
  };

  // If no platform selected, show platform picker
  if (!sim.platform) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Monitor className="w-5 h-5 text-primary" /> Ad Campaign Simulator
          </CardTitle>
          <CardDescription>
            {simMode === "practice"
              ? "🎮 Practice Mode — Learn how platform ad setups work with guided walkthroughs."
              : simMode === "audit"
              ? "🔍 Audit Mode — Review an existing campaign and identify weaknesses."
              : "🔨 Build Mode — Prepare a real campaign build sheet for your chosen platform."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="gap-1">
              {simMode === "practice" ? <Gamepad2 className="w-3 h-3" /> : simMode === "audit" ? <Search className="w-3 h-3" /> : <Hammer className="w-3 h-3" />}
              {simMode === "practice" ? "Practice" : simMode === "audit" ? "Audit" : "Build"} Mode
            </Badge>
          </div>

          <p className="text-sm font-medium">Choose your platform:</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {PLATFORM_OPTIONS.map(p => (
              <Card key={p.value} className={`cursor-pointer transition-colors ${p.color}`} onClick={() => selectPlatform(p.value)}>
                <CardContent className="pt-5 text-center space-y-2">
                  <span className="text-3xl">{p.icon}</span>
                  <p className="font-semibold text-sm">{p.label}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {p.value === "meta" ? "Facebook, Instagram, Messenger" : p.value === "google" ? "Search, Display, YouTube" : "Professional B2B targeting"}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-dashed cursor-pointer hover:border-primary/40 transition-colors" onClick={() => {
            const platform = draft.strategy.platformChoice;
            if (platform === "Meta Ads") selectPlatform("meta");
            else if (platform === "Google Ads") selectPlatform("google");
            else if (platform === "LinkedIn Ads") selectPlatform("linkedin");
            else selectPlatform("meta");
          }}>
            <CardContent className="py-4 text-center">
              <Sparkles className="w-5 h-5 mx-auto mb-1 text-primary" />
              <p className="text-sm font-medium">🤖 Recommend a Platform for Me</p>
              <p className="text-[10px] text-muted-foreground">AI will choose based on your campaign strategy</p>
            </CardContent>
          </Card>

          {simMode === "audit" && (
            <div className="space-y-2 pt-2">
              <Label className="text-xs font-medium">Describe your existing campaign setup</Label>
              <Textarea
                value={sim.audit.existingSetupNotes}
                onChange={e => updateSection("simulator", { ...sim, audit: { ...sim.audit, existingSetupNotes: e.target.value } })}
                placeholder="Paste or describe your current campaign setup: platform, objective, audience, budget, creatives, landing page, tracking..."
                rows={4}
              />
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  // Show scenario selector after platform pick (if in practice mode or first time)
  if (showScenarios && (simMode === "practice" || simMode === "build")) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <Badge variant="outline" className="gap-1">
            {sim.platform === "meta" ? "📘" : sim.platform === "google" ? "🔍" : "💼"}
            {sim.platform === "meta" ? "Meta" : sim.platform === "google" ? "Google" : "LinkedIn"}
          </Badge>
          <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => selectPlatform("")}>
            Change Platform
          </Button>
        </div>
        <ScenarioSelector
          platform={sim.platform}
          onSelectScenario={handleSelectScenario}
          onSkip={() => setShowScenarios(false)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Simulator header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            {sim.platform === "meta" ? "📘" : sim.platform === "google" ? "🔍" : "💼"}
            {sim.platform === "meta" ? "Meta" : sim.platform === "google" ? "Google" : "LinkedIn"} Simulator
          </Badge>
          <Badge variant="outline" className="gap-1">
            {simMode === "practice" ? <Gamepad2 className="w-3 h-3" /> : simMode === "audit" ? <Search className="w-3 h-3" /> : <Hammer className="w-3 h-3" />}
            {simMode === "practice" ? "Practice" : simMode === "audit" ? "Audit" : "Build"}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={score.overall >= 80 ? "bg-green-500/10 text-green-600" : score.overall >= 50 ? "bg-yellow-500/10 text-yellow-600" : "bg-destructive/10 text-destructive"}>
            {score.grade} — {score.overall}%
          </Badge>
          <AdTermsGlossary />
          <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => { setShowScenarios(true); }}>
            Scenarios
          </Button>
          <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => selectPlatform("")}>
            Change Platform
          </Button>
        </div>
      </div>

      {/* Tabbed interface: Setup | Preview | Score | Export */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-5 w-full">
          <TabsTrigger value="setup" className="text-xs gap-1">
            <Hammer className="w-3 h-3" /> Setup
          </TabsTrigger>
          <TabsTrigger value="preview" className="text-xs gap-1">
            <Eye className="w-3 h-3" /> Preview
          </TabsTrigger>
          <TabsTrigger value="score" className="text-xs gap-1">
            <Shield className="w-3 h-3" /> Score
          </TabsTrigger>
          <TabsTrigger value="export" className="text-xs gap-1">
            <Download className="w-3 h-3" /> Export
          </TabsTrigger>
          <TabsTrigger value="golive" className="text-xs gap-1">
            <Rocket className="w-3 h-3" /> Go Live
          </TabsTrigger>
        </TabsList>

        <TabsContent value="setup" className="mt-4">
          {sim.platform === "meta" && (
            <MetaSimulator data={sim.meta} mode={simMode} onChange={(f, v) => updatePlatformData("meta", f, v)} draft={draft} />
          )}
          {sim.platform === "google" && (
            <GoogleSimulator data={sim.google} mode={simMode} onChange={(f, v) => updatePlatformData("google", f, v)} draft={draft} />
          )}
          {sim.platform === "linkedin" && (
            <LinkedInSimulator data={sim.linkedin} mode={simMode} onChange={(f, v) => updatePlatformData("linkedin", f, v)} draft={draft} />
          )}
        </TabsContent>

        <TabsContent value="preview" className="mt-4">
          <AdPreview draft={draft} />
        </TabsContent>

        <TabsContent value="score" className="mt-4">
          <CampaignScorecard score={score} />
        </TabsContent>

        <TabsContent value="export" className="mt-4">
          <ExportBuildSheet draft={draft} score={score} />
        </TabsContent>

        <TabsContent value="golive" className="mt-4">
          <LiveSetupGuide draft={draft} score={score} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
