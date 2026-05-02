import { Badge } from "@/components/ui/badge";
import { Zap } from "lucide-react";

interface Props {
  apolloUsed: number;
  apolloLimit: number;
  hunterUsed: number;
  hunterLimit: number;
}

export function ProspectCreditMeter({ apolloUsed, apolloLimit, hunterUsed, hunterLimit }: Props) {
  const apolloPct = (apolloUsed / apolloLimit) * 100;
  const hunterPct = (hunterUsed / hunterLimit) * 100;
  const apolloColor = apolloPct >= 90 ? "text-destructive" : apolloPct >= 70 ? "text-yellow-500" : "text-emerald-400";
  const hunterColor = hunterPct >= 90 ? "text-destructive" : hunterPct >= 70 ? "text-yellow-500" : "text-emerald-400";

  return (
    <div className="flex items-center gap-2">
      <Badge variant="outline" className="gap-1.5 font-mono text-xs">
        <Zap className={`w-3 h-3 ${apolloColor}`} />
        Perplexity {apolloUsed}/{apolloLimit}
      </Badge>
      <Badge variant="outline" className="gap-1.5 font-mono text-xs">
        <Zap className={`w-3 h-3 ${hunterColor}`} />
        Hunter {hunterUsed}/{hunterLimit}
      </Badge>
    </div>
  );
}
