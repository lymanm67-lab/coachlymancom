import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, Brain, ArrowRight, Gamepad2, Hammer, Search } from "lucide-react";
import { CampaignMode, SimulatorMode } from "./types";
import { useState } from "react";

interface Props {
  onSelect: (mode: CampaignMode, simMode: SimulatorMode) => void;
}

export function CampaignModeSelector({ onSelect }: Props) {
  const [workflowMode, setWorkflowMode] = useState<CampaignMode | null>(null);

  if (!workflowMode) {
    return (
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-display font-bold">🚀 AI Campaign Launch Pad</h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Plan, build, simulate, and launch ad campaigns for Meta, Google, and LinkedIn — built for entrepreneurs, founders, and small business owners.
          </p>
        </div>

        <p className="text-center text-sm font-semibold text-muted-foreground uppercase tracking-wide">Choose Your Workflow Mode</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
          <Card className="border-primary/30 hover:border-primary/60 transition-colors cursor-pointer group" onClick={() => setWorkflowMode("quick")}>
            <CardContent className="pt-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto group-hover:bg-primary/20 transition-colors">
                <Zap className="w-7 h-7 text-primary" />
              </div>
              <div>
                <h3 className="font-bold text-lg">⚡ Quick Start</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Fewer fields, faster launch. AI fills in smart defaults so you can go from idea to campaign draft in minutes — perfect for busy founders.
                </p>
              </div>
              <ul className="text-xs text-muted-foreground space-y-1 text-left">
                <li>• Essential fields only</li>
                <li>• AI-recommended platform & audience</li>
                <li>• Built-in campaign simulator</li>
                <li>• ~10 minute setup</li>
              </ul>
              <Button className="w-full gap-2">
                Select Quick Start <ArrowRight className="w-4 h-4" />
              </Button>
            </CardContent>
          </Card>

          <Card className="border-accent/30 hover:border-accent/60 transition-colors cursor-pointer group" onClick={() => setWorkflowMode("advanced")}>
            <CardContent className="pt-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto group-hover:bg-accent/20 transition-colors">
                <Brain className="w-7 h-7 text-accent" />
              </div>
              <div>
                <h3 className="font-bold text-lg">🧠 Advanced Strategy</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Full campaign planning with deep targeting, creative strategy, platform simulator, budget modeling, and optimization — for founders ready to scale.
                </p>
              </div>
              <ul className="text-xs text-muted-foreground space-y-1 text-left">
                <li>• All 14 planning sections</li>
                <li>• Psychographic profiling</li>
                <li>• Full platform simulator</li>
                <li>• ~30 minute strategic build</li>
              </ul>
              <Button variant="outline" className="w-full gap-2 border-accent/40 text-accent hover:bg-accent/10">
                Select Advanced <ArrowRight className="w-4 h-4" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-2">
          {workflowMode === "quick" ? "⚡ Quick Start" : "🧠 Advanced Strategy"} selected
        </div>
        <h2 className="text-2xl font-display font-bold">Choose Your Simulator Mode</h2>
        <p className="text-muted-foreground max-w-lg mx-auto">
          The simulator helps you practice and prepare campaign setups for Meta, Google, and LinkedIn.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
        <Card className="border-primary/30 hover:border-primary/60 transition-colors cursor-pointer group" onClick={() => onSelect(workflowMode, "practice")}>
          <CardContent className="pt-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto group-hover:bg-primary/20 transition-colors">
              <Gamepad2 className="w-6 h-6 text-primary" />
            </div>
            <h3 className="font-bold">🎮 Practice</h3>
            <p className="text-xs text-muted-foreground">
              Learn how platform ad setups work before spending money. Guided walkthrough with real-world examples for entrepreneurs.
            </p>
            <Button size="sm" className="w-full gap-1">
              Practice Mode <ArrowRight className="w-3 h-3" />
            </Button>
          </CardContent>
        </Card>

        <Card className="border-accent/30 hover:border-accent/60 transition-colors cursor-pointer group" onClick={() => onSelect(workflowMode, "build")}>
          <CardContent className="pt-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto group-hover:bg-accent/20 transition-colors">
              <Hammer className="w-6 h-6 text-accent" />
            </div>
            <h3 className="font-bold">🔨 Build</h3>
            <p className="text-xs text-muted-foreground">
              Prepare a real campaign build sheet. Enter all required inputs and generate an exportable plan for your business.
            </p>
            <Button size="sm" variant="outline" className="w-full gap-1 border-accent/40 text-accent hover:bg-accent/10">
              Build Mode <ArrowRight className="w-3 h-3" />
            </Button>
          </CardContent>
        </Card>

        <Card className="border-muted-foreground/20 hover:border-muted-foreground/40 transition-colors cursor-pointer group" onClick={() => onSelect(workflowMode, "audit")}>
          <CardContent className="pt-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center mx-auto group-hover:bg-muted/80 transition-colors">
              <Search className="w-6 h-6 text-muted-foreground" />
            </div>
            <h3 className="font-bold">🔍 Audit</h3>
            <p className="text-xs text-muted-foreground">
              Review an existing campaign. Identify weak spots, missing steps, and get AI fix recommendations.
            </p>
            <Button size="sm" variant="outline" className="w-full gap-1">
              Audit Mode <ArrowRight className="w-3 h-3" />
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="text-center">
        <Button variant="ghost" size="sm" className="text-xs" onClick={() => setWorkflowMode(null)}>
          ← Back to workflow selection
        </Button>
      </div>
    </div>
  );
}
