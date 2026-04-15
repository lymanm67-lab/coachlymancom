import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, ChevronRight, ArrowLeft, Loader2, Info } from "lucide-react";
import { AutomationInfo } from "./automationData";

interface Props {
  automation: AutomationInfo | null;
  open: boolean;
  onClose: () => void;
  onComplete: (id: string) => void;
}

export function AutomationSetupWizard({ automation, open, onClose, onComplete }: Props) {
  const [currentStep, setCurrentStep] = useState(0);
  const [completing, setCompleting] = useState(false);

  if (!automation) return null;

  const steps = automation.setupSteps;
  const isLastStep = currentStep === steps.length - 1;

  const handleNext = () => {
    if (isLastStep) {
      setCompleting(true);
      setTimeout(() => {
        setCompleting(false);
        setCurrentStep(0);
        onComplete(automation.id);
      }, 1500);
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => setCurrentStep(prev => Math.max(0, prev - 1));

  const handleClose = () => {
    setCurrentStep(0);
    setCompleting(false);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Setup {automation.name}
          </DialogTitle>
          <DialogDescription>
            Step {currentStep + 1} of {steps.length}
          </DialogDescription>
        </DialogHeader>

        {/* Progress bar */}
        <div className="flex gap-1.5">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                i <= currentStep ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>

        {/* Prerequisites (only on step 0) */}
        {currentStep === 0 && automation.prerequisites.length > 0 && (
          <div className="rounded-lg border border-border bg-muted/30 p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-sm font-medium">
              <Info className="w-4 h-4 text-muted-foreground" />
              Prerequisites
            </div>
            <ul className="text-xs text-muted-foreground space-y-1">
              {automation.prerequisites.map((p, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-primary mt-0.5">•</span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Current Step */}
        <div className="space-y-3 py-2">
          <h4 className="font-semibold text-base">{steps[currentStep].title}</h4>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {steps[currentStep].description}
          </p>
          {steps[currentStep].action && (
            <Button variant="outline" size="sm" className="gap-1.5">
              <ChevronRight className="w-3.5 h-3.5" />
              {steps[currentStep].action}
            </Button>
          )}
        </div>

        {/* Completed steps summary */}
        {currentStep > 0 && (
          <div className="border-t border-border pt-3 space-y-1.5">
            <p className="text-xs text-muted-foreground font-medium">Completed</p>
            {steps.slice(0, currentStep).map((s, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                {s.title}
              </div>
            ))}
          </div>
        )}

        <DialogFooter className="flex gap-2 sm:gap-2">
          {currentStep > 0 && (
            <Button variant="ghost" size="sm" onClick={handleBack} className="gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </Button>
          )}
          <Button size="sm" onClick={handleNext} disabled={completing} className="gap-1.5">
            {completing ? (
              <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Activating...</>
            ) : isLastStep ? (
              <><CheckCircle2 className="w-3.5 h-3.5" /> Activate</>
            ) : (
              <>Next <ChevronRight className="w-3.5 h-3.5" /></>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
