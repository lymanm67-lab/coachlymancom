import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ScenarioTemplate, getScenariosByPlatform, SCENARIO_TEMPLATES } from "../../scenarios";
import { SimulatorPlatform } from "../../types";
import { BookOpen, Clock, DollarSign, Target, Zap, Trophy, Star } from "lucide-react";
import { useState } from "react";

interface Props {
  platform: SimulatorPlatform;
  onSelectScenario: (scenario: ScenarioTemplate) => void;
  onSkip: () => void;
}

const DIFFICULTY_CONFIG = {
  beginner: { color: "bg-green-500/10 text-green-600 border-green-500/30", icon: BookOpen, label: "Beginner" },
  intermediate: { color: "bg-yellow-500/10 text-yellow-600 border-yellow-500/30", icon: Star, label: "Intermediate" },
  advanced: { color: "bg-red-500/10 text-red-600 border-red-500/30", icon: Trophy, label: "Advanced" },
};

export function ScenarioSelector({ platform, onSelectScenario, onSkip }: Props) {
  const [filter, setFilter] = useState<"all" | "beginner" | "intermediate" | "advanced">("all");
  
  const scenarios = platform
    ? getScenariosByPlatform(platform)
    : SCENARIO_TEMPLATES;

  const filtered = filter === "all" ? scenarios : scenarios.filter(s => s.difficulty === filter);

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <Zap className="w-5 h-5 text-primary" />
          Choose a Practice Scenario
        </CardTitle>
        <CardDescription className="text-xs">
          Start with a pre-built scenario or build from scratch. Scenarios pre-fill realistic campaign settings so you can focus on learning.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Difficulty filter */}
        <div className="flex gap-2 flex-wrap">
          {(["all", "beginner", "intermediate", "advanced"] as const).map(level => (
            <Button
              key={level}
              variant={filter === level ? "default" : "outline"}
              size="sm"
              className="text-xs h-7"
              onClick={() => setFilter(level)}
            >
              {level === "all" ? "All Levels" : level.charAt(0).toUpperCase() + level.slice(1)}
            </Button>
          ))}
        </div>

        <ScrollArea className="max-h-[400px]">
          <div className="grid grid-cols-1 gap-3">
            {filtered.map(scenario => {
              const diff = DIFFICULTY_CONFIG[scenario.difficulty];
              const DiffIcon = diff.icon;
              return (
                <Card
                  key={scenario.id}
                  className="cursor-pointer hover:border-primary/40 transition-all hover:shadow-md"
                  onClick={() => onSelectScenario(scenario)}
                >
                  <CardContent className="pt-4 pb-3 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-semibold">{scenario.name}</h4>
                          <Badge variant="outline" className={`text-[9px] ${diff.color}`}>
                            <DiffIcon className="w-2.5 h-2.5 mr-1" />
                            {diff.label}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">
                          {scenario.description}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1">
                        <Target className="w-3 h-3" /> {scenario.objective}
                      </span>
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-3 h-3" /> {scenario.dailyBudget}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {scenario.timeToComplete}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px]">
                      <span className="text-muted-foreground">Est. CPL: <span className="font-medium text-foreground">{scenario.estimatedCPL}</span></span>
                      <span className="text-muted-foreground">Reach: <span className="font-medium text-foreground">{scenario.estimatedReach}</span></span>
                    </div>
                    <div className="flex gap-1 flex-wrap">
                      {scenario.tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-[9px] h-4">{tag}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </ScrollArea>

        <Button variant="ghost" size="sm" className="w-full text-xs" onClick={onSkip}>
          Skip — Start from Scratch
        </Button>
      </CardContent>
    </Card>
  );
}
