import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type FunnelStep = "landing" | "suite" | "offer" | "vip" | "thank-you";

interface FunnelStepIndicatorProps {
  currentStep: FunnelStep;
  /** Include the suite step in the indicator (only for engagement funnels) */
  includeSuite?: boolean;
}

const BASE_STEPS: { key: FunnelStep; label: string }[] = [
  { key: "landing", label: "Order" },
  { key: "offer", label: "Upgrade" },
  { key: "vip", label: "VIP" },
  { key: "thank-you", label: "Complete" },
];

const SUITE_STEP = { key: "suite" as FunnelStep, label: "Diagnostic" };

const FunnelStepIndicator = ({ currentStep, includeSuite = false }: FunnelStepIndicatorProps) => {
  const STEPS = includeSuite
    ? [BASE_STEPS[0], SUITE_STEP, ...BASE_STEPS.slice(1)]
    : BASE_STEPS;
  const currentIndex = STEPS.findIndex((s) => s.key === currentStep);

  return (
    <div className="w-full max-w-md mx-auto py-4 px-2">
      <div className="flex items-center justify-between">
        {STEPS.map((step, i) => {
          const isComplete = i < currentIndex;
          const isCurrent = i === currentIndex;

          return (
            <div key={step.key} className="flex items-center flex-1 last:flex-none">
              {/* Step circle */}
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300",
                    isComplete && "bg-accent text-accent-foreground",
                    isCurrent && "bg-accent/20 border-2 border-accent text-accent",
                    !isComplete && !isCurrent && "bg-muted border border-border text-muted-foreground"
                  )}
                >
                  {isComplete ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                <span
                  className={cn(
                    "text-[10px] font-body font-medium whitespace-nowrap",
                    isCurrent ? "text-accent" : isComplete ? "text-foreground/70" : "text-muted-foreground"
                  )}
                >
                  {step.label}
                </span>
              </div>
              {/* Connector line */}
              {i < STEPS.length - 1 && (
                <div className="flex-1 mx-2 mt-[-18px]">
                  <div className="h-0.5 w-full rounded-full bg-border overflow-hidden">
                    <div
                      className="h-full bg-accent transition-all duration-500"
                      style={{ width: isComplete ? "100%" : isCurrent ? "50%" : "0%" }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FunnelStepIndicator;
