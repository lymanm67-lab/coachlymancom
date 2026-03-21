import { AI_AGENTS } from "./constants";
import { cn } from "@/lib/utils";
import { Check, Loader2, SkipForward, AlertCircle } from "lucide-react";

interface WorkflowTrackerProps {
  steps: Array<{ step_number: number; status: string; skipped: boolean }>;
  currentStep: number;
}

const statusIcon = (status: string, skipped: boolean) => {
  if (skipped) return <SkipForward className="w-3.5 h-3.5 text-muted-foreground" />;
  switch (status) {
    case "completed": return <Check className="w-3.5 h-3.5 text-green-500" />;
    case "running": return <Loader2 className="w-3.5 h-3.5 text-accent animate-spin" />;
    case "failed": return <AlertCircle className="w-3.5 h-3.5 text-destructive" />;
    default: return <span className="w-2 h-2 rounded-full bg-muted-foreground/30" />;
  }
};

const WorkflowTracker = ({ steps, currentStep }: WorkflowTrackerProps) => {
  return (
    <div className="flex items-center gap-1 overflow-x-auto pb-2">
      {AI_AGENTS.map((agent, i) => {
        const step = steps.find((s) => s.step_number === agent.stepNumber);
        const status = step?.status || "pending";
        const skipped = step?.skipped || false;
        const isCurrent = agent.stepNumber === currentStep;

        return (
          <div key={agent.id} className="flex items-center">
            <div className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all",
              isCurrent && "bg-accent/10 ring-1 ring-accent/30",
              status === "completed" && "bg-green-500/5",
              skipped && "opacity-50"
            )}>
              {statusIcon(status, skipped)}
              <span className="hidden sm:inline">{agent.name.split(" ")[0]}</span>
              <span className="sm:hidden">{agent.icon}</span>
            </div>
            {i < AI_AGENTS.length - 1 && (
              <div className={cn(
                "w-4 h-px mx-0.5",
                status === "completed" ? "bg-green-500/40" : "bg-border"
              )} />
            )}
          </div>
        );
      })}
    </div>
  );
};

export default WorkflowTracker;
