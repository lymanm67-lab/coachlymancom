import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle2, Info, Settings, Activity, BookOpen } from "lucide-react";
import { AutomationInfo } from "./automationData";

interface Props {
  automation: AutomationInfo | null;
  open: boolean;
  onClose: () => void;
}

export function AutomationConfigPanel({ automation, open, onClose }: Props) {
  const [configStates, setConfigStates] = useState<Record<string, boolean>>({});

  if (!automation) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            {automation.name} Settings
          </DialogTitle>
          <DialogDescription>
            Configure how {automation.name} works for your business
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="settings" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="settings" className="gap-1.5 text-xs">
              <Settings className="w-3.5 h-3.5" /> Settings
            </TabsTrigger>
            <TabsTrigger value="guide" className="gap-1.5 text-xs">
              <BookOpen className="w-3.5 h-3.5" /> Guide
            </TabsTrigger>
            <TabsTrigger value="activity" className="gap-1.5 text-xs">
              <Activity className="w-3.5 h-3.5" /> Activity
            </TabsTrigger>
          </TabsList>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-4 mt-4">
            {automation.configOptions.map((opt, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-border/50 last:border-0">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">{opt.label}</p>
                  <p className="text-xs text-muted-foreground">{opt.description}</p>
                </div>
                {opt.type === "toggle" && (
                  <Switch
                    checked={configStates[opt.label] ?? false}
                    onCheckedChange={(v) => setConfigStates(prev => ({ ...prev, [opt.label]: v }))}
                  />
                )}
                {opt.type === "select" && (
                  <Badge variant="outline" className="text-xs cursor-pointer">
                    Default ▾
                  </Badge>
                )}
                {opt.type === "text" && (
                  <Badge variant="outline" className="text-xs">
                    Not set
                  </Badge>
                )}
              </div>
            ))}
            <p className="text-xs text-muted-foreground italic pt-2">
              Configuration changes are saved automatically.
            </p>
          </TabsContent>

          {/* Guide Tab */}
          <TabsContent value="guide" className="space-y-4 mt-4">
            <div className="space-y-3">
              <div>
                <h4 className="text-sm font-semibold flex items-center gap-1.5 mb-1.5">
                  <Info className="w-4 h-4 text-primary" /> How It Works
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {automation.howItWorks}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-1.5">Prerequisites</h4>
                <ul className="space-y-1.5">
                  {automation.prerequisites.map((p, i) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-semibold mb-1.5">Setup Steps</h4>
                <div className="space-y-2">
                  {automation.setupSteps.map((step, i) => (
                    <div key={i} className="flex gap-2.5">
                      <div className="flex items-center justify-center w-5 h-5 rounded-full bg-primary/20 text-primary text-xs font-bold shrink-0 mt-0.5">
                        {i + 1}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{step.title}</p>
                        <p className="text-xs text-muted-foreground">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Activity Tab */}
          <TabsContent value="activity" className="space-y-3 mt-4">
            <div className="text-center py-8 space-y-2">
              <Activity className="w-8 h-8 mx-auto text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">No activity yet</p>
              <p className="text-xs text-muted-foreground">
                Activity logs will appear here once the automation starts running.
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
