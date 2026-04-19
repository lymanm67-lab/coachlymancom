import { useAIUsage } from "@/hooks/useAIUsage";
import { Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AIUsageBadge({ className }: { className?: string }) {
  const { used, limit, remaining, percentUsed, loading } = useAIUsage();
  if (loading) return null;

  const tone =
    percentUsed >= 90 ? "text-destructive border-destructive/40 bg-destructive/10"
    : percentUsed >= 70 ? "text-amber-500 border-amber-500/40 bg-amber-500/10"
    : "text-muted-foreground border-border bg-muted/40";

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        tone,
        className
      )}
      title={`${used} of ${limit} AI calls used today. Resets at 00:00 UTC. Cached responses are free.`}
    >
      <Zap className="w-3 h-3" />
      <span>{remaining} AI left</span>
    </div>
  );
}
