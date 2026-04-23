import { cn } from "@/lib/utils";

interface Props {
  confidence: number | null | undefined;
  size?: number;
  className?: string;
}

function tierColor(c: number) {
  if (c >= 90) return "text-emerald-400";
  if (c >= 65) return "text-cyan-400";
  if (c >= 40) return "text-yellow-400";
  return "text-red-400";
}

function tierLabel(c: number) {
  if (c >= 90) return "Deliverable";
  if (c >= 65) return "Catch-all";
  if (c >= 40) return "Risky";
  return "Bad";
}

export function EmailConfidenceRing({ confidence, size = 28, className }: Props) {
  if (confidence == null) return null;
  const c = Math.max(0, Math.min(100, confidence));
  const r = (size - 4) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (c / 100) * circ;
  const color = tierColor(c);

  return (
    <div
      className={cn("relative inline-flex items-center justify-center", className)}
      style={{ width: size, height: size }}
      title={`${tierLabel(c)} · ${c}% confidence`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2} cy={size / 2} r={r}
          strokeWidth="2.5" fill="none"
          className="stroke-muted/30"
        />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          strokeWidth="2.5" fill="none" strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className={cn("transition-all", color)}
          stroke="currentColor"
        />
      </svg>
      <span className={cn("absolute text-[9px] font-bold tabular-nums", color)}>{c}</span>
    </div>
  );
}
