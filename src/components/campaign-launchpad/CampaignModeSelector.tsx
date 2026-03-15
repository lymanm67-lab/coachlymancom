import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, Brain, ArrowRight } from "lucide-react";
import { CampaignMode } from "./types";

interface Props {
  onSelect: (mode: CampaignMode) => void;
}

export function CampaignModeSelector({ onSelect }: Props) {
  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-display font-bold">🚀 AI Campaign Launch Pad</h2>
        <p className="text-muted-foreground max-w-lg mx-auto">
          Plan, build, and launch ad campaigns for Meta, Google, and LinkedIn with AI-powered strategic guidance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
        <Card className="border-primary/30 hover:border-primary/60 transition-colors cursor-pointer group" onClick={() => onSelect("quick")}>
          <CardContent className="pt-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto group-hover:bg-primary/20 transition-colors">
              <Zap className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h3 className="font-bold text-lg">⚡ Quick Start</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Fewer fields, faster launch. AI fills in smart defaults so you can go from idea to campaign draft in minutes.
              </p>
            </div>
            <ul className="text-xs text-muted-foreground space-y-1 text-left">
              <li>• Essential fields only</li>
              <li>• AI-recommended platform & audience</li>
              <li>• Basic launch checklist</li>
              <li>• ~10 minute setup</li>
            </ul>
            <Button className="w-full gap-2">
              Start Quick <ArrowRight className="w-4 h-4" />
            </Button>
          </CardContent>
        </Card>

        <Card className="border-accent/30 hover:border-accent/60 transition-colors cursor-pointer group" onClick={() => onSelect("advanced")}>
          <CardContent className="pt-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto group-hover:bg-accent/20 transition-colors">
              <Brain className="w-7 h-7 text-accent" />
            </div>
            <div>
              <h3 className="font-bold text-lg">🧠 Advanced Strategy</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Full campaign planning with deep targeting, creative strategy, budget modeling, and optimization setup.
              </p>
            </div>
            <ul className="text-xs text-muted-foreground space-y-1 text-left">
              <li>• All 13 planning sections</li>
              <li>• Psychographic profiling</li>
              <li>• Template library & placement matching</li>
              <li>• ~30 minute strategic build</li>
            </ul>
            <Button variant="outline" className="w-full gap-2 border-accent/40 text-accent hover:bg-accent/10">
              Build Strategy <ArrowRight className="w-4 h-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
