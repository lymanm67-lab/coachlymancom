import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  ArrowDown, GripVertical, Plus, Trash2, Settings, Eye,
  ShoppingCart, Gift, ArrowDownRight, PartyPopper, X, Save,
  MousePointerClick, Timer, ChevronDown, ChevronUp
} from "lucide-react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import { toast } from "sonner";

type FunnelStepType = "landing" | "otm" | "downsell" | "thank-you" | "upsell" | "checkout";

interface FunnelStep {
  id: string;
  type: FunnelStepType;
  label: string;
  config: Record<string, any>;
  enabled: boolean;
}

const STEP_META: Record<FunnelStepType, { icon: typeof ShoppingCart; color: string; label: string }> = {
  landing: { icon: MousePointerClick, color: "bg-accent/15 border-accent/40 text-accent", label: "Landing Page" },
  otm: { icon: Timer, color: "bg-primary/15 border-primary/40 text-primary", label: "One-Time Offer" },
  upsell: { icon: Gift, color: "bg-purple-500/15 border-purple-500/40 text-purple-600", label: "Upsell" },
  downsell: { icon: ArrowDownRight, color: "bg-orange-500/15 border-orange-500/40 text-orange-600", label: "Downsell" },
  checkout: { icon: ShoppingCart, color: "bg-blue-500/15 border-blue-500/40 text-blue-600", label: "Checkout" },
  "thank-you": { icon: PartyPopper, color: "bg-green-500/15 border-green-500/40 text-green-600", label: "Thank You" },
};

const DEFAULT_STEPS: FunnelStep[] = [
  { id: "s1", type: "landing", label: "Landing Page", config: { headline: "", cta: "Get Started" }, enabled: true },
  { id: "s2", type: "otm", label: "One-Time Offer", config: { countdown_minutes: 30, price: "" }, enabled: true },
  { id: "s3", type: "downsell", label: "Downsell", config: { discount_pct: 50 }, enabled: true },
  { id: "s4", type: "thank-you", label: "Thank You", config: { message: "" }, enabled: true },
];

interface Props {
  funnelName?: string;
  initialSteps?: FunnelStep[];
  onSave?: (steps: FunnelStep[], name: string) => void;
}

export default function FunnelBuilderVisual({ funnelName = "", initialSteps, onSave }: Props) {
  const [steps, setSteps] = useState<FunnelStep[]>(initialSteps || DEFAULT_STEPS);
  const [name, setName] = useState(funnelName);
  const [editingStep, setEditingStep] = useState<string | null>(null);
  const [expandedStep, setExpandedStep] = useState<string | null>(null);

  const addStep = useCallback((type: FunnelStepType) => {
    const meta = STEP_META[type];
    const newStep: FunnelStep = {
      id: `s${Date.now()}`,
      type,
      label: meta.label,
      config: {},
      enabled: true,
    };
    // Insert before thank-you if it exists
    const tyIdx = steps.findIndex(s => s.type === "thank-you");
    if (tyIdx >= 0) {
      const next = [...steps];
      next.splice(tyIdx, 0, newStep);
      setSteps(next);
    } else {
      setSteps(prev => [...prev, newStep]);
    }
  }, [steps]);

  const removeStep = (id: string) => {
    setSteps(prev => prev.filter(s => s.id !== id));
  };

  const toggleStep = (id: string) => {
    setSteps(prev => prev.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s));
  };

  const updateStepConfig = (id: string, key: string, value: any) => {
    setSteps(prev => prev.map(s => s.id === id ? { ...s, config: { ...s.config, [key]: value } } : s));
  };

  const updateStepLabel = (id: string, label: string) => {
    setSteps(prev => prev.map(s => s.id === id ? { ...s, label } : s));
  };

  const handleSave = () => {
    if (!name.trim()) { toast.error("Funnel name is required"); return; }
    onSave?.(steps, name);
    toast.success("Funnel flow saved!");
  };

  const currentStep = steps.find(s => s.id === editingStep);

  return (
    <Card className="border-2 border-dashed border-muted-foreground/20">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-heading flex items-center gap-2">
            <Settings className="w-5 h-5 text-accent" />
            Visual Funnel Builder
          </CardTitle>
          <Button size="sm" onClick={handleSave} className="gap-1.5">
            <Save className="w-3.5 h-3.5" /> Save Flow
          </Button>
        </div>
        <Input
          placeholder="Funnel name…"
          value={name}
          onChange={e => setName(e.target.value)}
          className="mt-2 max-w-md"
        />
      </CardHeader>
      <CardContent>
        {/* Step Flow */}
        <Reorder.Group axis="y" values={steps} onReorder={setSteps} className="space-y-0">
          {steps.map((step, i) => {
            const meta = STEP_META[step.type];
            const Icon = meta.icon;
            const isExpanded = expandedStep === step.id;

            return (
              <Reorder.Item key={step.id} value={step} className="list-none">
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: step.enabled ? 1 : 0.5, y: 0 }}
                  className="relative"
                >
                  {/* Connector arrow */}
                  {i > 0 && (
                    <div className="flex justify-center py-1">
                      <ArrowDown className="w-4 h-4 text-muted-foreground/40" />
                    </div>
                  )}

                  <div className={`border rounded-lg p-3 ${meta.color} transition-all ${!step.enabled ? 'grayscale' : ''}`}>
                    <div className="flex items-center gap-3">
                      <GripVertical className="w-4 h-4 cursor-grab text-muted-foreground/50 shrink-0" />
                      <Icon className="w-5 h-5 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{step.label}</p>
                        <p className="text-xs opacity-70">Step {i + 1} · {meta.label}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Switch
                          checked={step.enabled}
                          onCheckedChange={() => toggleStep(step.id)}
                          className="scale-75"
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => setExpandedStep(isExpanded ? null : step.id)}
                        >
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => setEditingStep(step.id)}
                        >
                          <Settings className="w-3.5 h-3.5" />
                        </Button>
                        {steps.length > 2 && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive/60 hover:text-destructive"
                            onClick={() => removeStep(step.id)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Inline quick config */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="pt-3 mt-3 border-t border-current/10 space-y-2">
                            <div>
                              <Label className="text-xs">Step Label</Label>
                              <Input
                                value={step.label}
                                onChange={e => updateStepLabel(step.id, e.target.value)}
                                className="h-8 text-sm bg-background/50"
                              />
                            </div>
                            {step.type === "otm" && (
                              <div>
                                <Label className="text-xs">Countdown (minutes)</Label>
                                <Input
                                  type="number"
                                  value={step.config.countdown_minutes || 30}
                                  onChange={e => updateStepConfig(step.id, "countdown_minutes", +e.target.value)}
                                  className="h-8 text-sm bg-background/50"
                                />
                              </div>
                            )}
                            {step.type === "downsell" && (
                              <div>
                                <Label className="text-xs">Discount %</Label>
                                <Input
                                  type="number"
                                  value={step.config.discount_pct || 50}
                                  onChange={e => updateStepConfig(step.id, "discount_pct", +e.target.value)}
                                  className="h-8 text-sm bg-background/50"
                                />
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              </Reorder.Item>
            );
          })}
        </Reorder.Group>

        {/* Add Step */}
        <div className="mt-4 flex flex-wrap gap-2">
          {(["upsell", "downsell", "checkout"] as FunnelStepType[]).map(type => {
            const meta = STEP_META[type];
            const Icon = meta.icon;
            return (
              <Button
                key={type}
                variant="outline"
                size="sm"
                onClick={() => addStep(type)}
                className="gap-1.5 text-xs"
              >
                <Plus className="w-3 h-3" />
                <Icon className="w-3 h-3" />
                {meta.label}
              </Button>
            );
          })}
        </div>

        {/* Stats preview */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="text-center p-2 rounded-lg bg-muted/30">
            <p className="text-lg font-bold text-foreground">{steps.length}</p>
            <p className="text-xs text-muted-foreground">Total Steps</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-muted/30">
            <p className="text-lg font-bold text-foreground">{steps.filter(s => s.enabled).length}</p>
            <p className="text-xs text-muted-foreground">Active</p>
          </div>
          <div className="text-center p-2 rounded-lg bg-muted/30">
            <p className="text-lg font-bold text-accent">{steps.filter(s => s.type === "upsell" || s.type === "otm").length}</p>
            <p className="text-xs text-muted-foreground">Revenue Steps</p>
          </div>
        </div>
      </CardContent>

      {/* Detail Editor Dialog */}
      <Dialog open={!!editingStep} onOpenChange={() => setEditingStep(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {currentStep && (() => { const Icon = STEP_META[currentStep.type].icon; return <Icon className="w-4 h-4" />; })()}
              Edit Step: {currentStep?.label}
            </DialogTitle>
          </DialogHeader>
          {currentStep && (
            <div className="space-y-4">
              <div>
                <Label>Step Name</Label>
                <Input
                  value={currentStep.label}
                  onChange={e => updateStepLabel(currentStep.id, e.target.value)}
                />
              </div>
              <div>
                <Label>Step Type</Label>
                <Select
                  value={currentStep.type}
                  onValueChange={v => setSteps(prev => prev.map(s => s.id === currentStep.id ? { ...s, type: v as FunnelStepType } : s))}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(STEP_META).map(([key, meta]) => (
                      <SelectItem key={key} value={key}>{meta.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Custom Notes</Label>
                <Textarea
                  value={currentStep.config.notes || ""}
                  onChange={e => updateStepConfig(currentStep.id, "notes", e.target.value)}
                  placeholder="Internal notes about this step…"
                  rows={3}
                />
              </div>
              <Button onClick={() => setEditingStep(null)} className="w-full">Done</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
