import { STEPS, STEP_LABELS } from "./constants";
import type { Step } from "./types";

interface StepIndicatorProps {
  currentStep: Step;
}

const StepIndicator = ({ currentStep }: StepIndicatorProps) => {
  const currentStepIndex = STEPS.indexOf(currentStep);

  return (
    <div className="flex items-center justify-center gap-1 mb-10">
      {STEPS.map((s, i) => (
        <div key={s} className="flex items-center gap-1">
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              i <= currentStepIndex
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            <span className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold border border-current/30">
              {i + 1}
            </span>
            {STEP_LABELS[s]}
          </div>
          {i < STEPS.length - 1 && (
            <div className={`w-6 h-px ${i < currentStepIndex ? "bg-primary" : "bg-border"}`} />
          )}
        </div>
      ))}
    </div>
  );
};

export default StepIndicator;
