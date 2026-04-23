import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Flame, TrendingUp, Zap } from "lucide-react";

interface Props {
  score?: number | null;
  signals?: { summary?: string; signals?: string[]; tech_categories?: string[] } | null;
  techStack?: string[] | null;
}

export function IntentSignalBadge({ score, signals, techStack }: Props) {
  if (score == null) return null;

  const tier =
    score >= 70 ? { label: "Hot", color: "bg-red-500/15 text-red-400 border-red-500/30", Icon: Flame }
    : score >= 40 ? { label: "Warm", color: "bg-amber-500/15 text-amber-400 border-amber-500/30", Icon: TrendingUp }
    : { label: "Cool", color: "bg-slate-500/15 text-slate-400 border-slate-500/30", Icon: Zap };

  const { Icon } = tier;
  const sigList = signals?.signals ?? [];
  const tech = techStack ?? [];

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge className={`gap-1 cursor-help ${tier.color}`}>
            <Icon className="w-3 h-3" /> {tier.label} {score}
          </Badge>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs space-y-1">
          {signals?.summary && <p className="text-xs">{signals.summary}</p>}
          {sigList.length > 0 && (
            <div>
              <p className="text-xs font-semibold mt-1">Signals:</p>
              <ul className="text-xs list-disc list-inside">
                {sigList.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
          )}
          {tech.length > 0 && (
            <div>
              <p className="text-xs font-semibold mt-1">Tech detected:</p>
              <p className="text-xs text-muted-foreground">{tech.join(", ")}</p>
            </div>
          )}
          {!signals?.summary && !sigList.length && !tech.length && (
            <p className="text-xs text-muted-foreground">No specific signals detected.</p>
          )}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
