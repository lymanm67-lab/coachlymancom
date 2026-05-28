import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type ApprovalLevel = "green" | "yellow" | "red" | "black";

const LABELS: Record<ApprovalLevel, string> = {
  green: "Green — AI drafts freely",
  yellow: "Yellow — Dr. Lyman reviews",
  red: "Red — Human review required",
  black: "Black — Do not automate",
};

const STYLES: Record<ApprovalLevel, string> = {
  green: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
  yellow: "bg-amber-500/15 text-amber-300 border-amber-500/40",
  red: "bg-red-500/15 text-red-300 border-red-500/40",
  black: "bg-zinc-900 text-zinc-100 border-zinc-700",
};

export function ApprovalBadge({ level, short = false, className }: { level: ApprovalLevel; short?: boolean; className?: string }) {
  return (
    <Badge variant="outline" className={cn("border", STYLES[level], className)}>
      {short ? level.toUpperCase() : LABELS[level]}
    </Badge>
  );
}
