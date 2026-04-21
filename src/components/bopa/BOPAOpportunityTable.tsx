import { Link } from "react-router-dom";
import { BOPAScoreBadge } from "./BOPAScoreBadge";
import { STAGE_LABELS, type Opportunity, type Score, type BrandLane } from "./types";
import { Flame } from "lucide-react";

export const BOPAOpportunityTable = ({ opps, scores, lanes }: {
  opps: Opportunity[]; scores: Record<string, Score>; lanes: BrandLane[];
}) => {
  const laneMap = Object.fromEntries(lanes.map((l) => [l.id, l]));
  const sorted = [...opps].sort((a, b) => (scores[b.id]?.total ?? 0) - (scores[a.id]?.total ?? 0));

  return (
    <div className="rounded-lg border border-border/40 bg-card/30 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/30 text-xs uppercase text-muted-foreground">
            <tr>
              <th className="text-left px-3 py-2">Name</th>
              <th className="text-left px-3 py-2">Score</th>
              <th className="text-left px-3 py-2">Platform</th>
              <th className="text-left px-3 py-2">Stage</th>
              <th className="text-left px-3 py-2">Brand</th>
              <th className="text-left px-3 py-2">Audience</th>
              <th className="text-left px-3 py-2">Location</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((o) => (
              <tr key={o.id} className="border-t border-border/30 hover:bg-muted/20">
                <td className="px-3 py-2">
                  <Link to={`/admin/pass/opportunity/${o.id}`} className="font-medium text-foreground hover:text-primary flex items-center gap-2">
                    {o.is_warm && <Flame className="w-3.5 h-3.5 text-amber-400" />}
                    {o.name}
                  </Link>
                </td>
                <td className="px-3 py-2"><BOPAScoreBadge total={scores[o.id]?.total ?? 0} /></td>
                <td className="px-3 py-2 text-muted-foreground capitalize">{o.platform_type.replace(/_/g, " ")}</td>
                <td className="px-3 py-2 text-muted-foreground">{STAGE_LABELS[o.stage]}</td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap gap-1">
                    {(o.brand_lane_ids ?? []).map((id) => laneMap[id] && (
                      <span key={id} className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary">{laneMap[id].name}</span>
                    ))}
                  </div>
                </td>
                <td className="px-3 py-2 text-muted-foreground">{o.audience_size?.toLocaleString() ?? "—"}</td>
                <td className="px-3 py-2 text-muted-foreground">{o.location ?? "—"}</td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr><td colSpan={7} className="text-center py-8 text-muted-foreground">No opportunities yet. Add one to get started.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
