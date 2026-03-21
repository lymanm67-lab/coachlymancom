import { AI_AGENTS } from "./constants";
import { cn } from "@/lib/utils";

interface AgentCardProps {
  agent: (typeof AI_AGENTS)[number];
  status?: string;
  compact?: boolean;
  onClick?: () => void;
}

const statusColors: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  running: "bg-accent/20 text-accent animate-pulse",
  completed: "bg-green-500/20 text-green-600 dark:text-green-400",
  failed: "bg-destructive/20 text-destructive",
  skipped: "bg-muted/50 text-muted-foreground/50",
};

const AgentCard = ({ agent, status = "pending", compact, onClick }: AgentCardProps) => {
  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-xl border border-border bg-card p-4 transition-all hover:shadow-md",
        onClick && "cursor-pointer hover:border-accent/40",
        compact && "p-3"
      )}
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl">{agent.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className={cn("font-heading font-bold text-foreground", compact ? "text-sm" : "text-base")}>
              {agent.name}
            </h3>
            {agent.optional && (
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                Optional
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground font-medium">{agent.role} — {agent.title}</p>
          {!compact && (
            <p className="text-xs text-muted-foreground/70 mt-1.5 leading-relaxed">{agent.description}</p>
          )}
        </div>
        <span className={cn("text-[10px] font-bold uppercase px-2 py-1 rounded-full shrink-0", statusColors[status] || statusColors.pending)}>
          {status}
        </span>
      </div>
    </div>
  );
};

export default AgentCard;
