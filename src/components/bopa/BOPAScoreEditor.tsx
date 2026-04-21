import { useEffect, useRef, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { supabase } from "@/integrations/supabase/client";
import { BOPAScoreBadge } from "./BOPAScoreBadge";
import { logActivity } from "./activityLog";
import type { Score } from "./types";

const DIMS: { key: keyof Pick<Score, "relevance"|"trust_transfer"|"visibility"|"accessibility"|"monetization">; label: string }[] = [
  { key: "relevance", label: "Audience relevance" },
  { key: "trust_transfer", label: "Trust transfer potential" },
  { key: "visibility", label: "Estimated visibility" },
  { key: "accessibility", label: "Accessibility" },
  { key: "monetization", label: "Monetization potential" },
];

export const BOPAScoreEditor = ({ opportunityId, userId, initial, onChange }: {
  opportunityId: string; userId: string; initial?: Score | null; onChange?: (total: number) => void;
}) => {
  const [vals, setVals] = useState({ relevance: 5, trust_transfer: 5, visibility: 5, accessibility: 5, monetization: 5 });

  useEffect(() => {
    if (initial) setVals({
      relevance: initial.relevance, trust_transfer: initial.trust_transfer, visibility: initial.visibility,
      accessibility: initial.accessibility, monetization: initial.monetization,
    });
  }, [initial]);

  const total = vals.relevance + vals.trust_transfer + vals.visibility + vals.accessibility + vals.monetization;

  const logTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const save = async (next: typeof vals) => {
    const prevTotal = vals.relevance + vals.trust_transfer + vals.visibility + vals.accessibility + vals.monetization;
    const newTotal = next.relevance + next.trust_transfer + next.visibility + next.accessibility + next.monetization;
    setVals(next);
    onChange?.(newTotal);
    await supabase.from("bopa_scores").upsert(
      { opportunity_id: opportunityId, user_id: userId, ...next },
      { onConflict: "opportunity_id" }
    );
    // Debounce activity log so dragging a slider doesn't spam entries
    if (logTimer.current) clearTimeout(logTimer.current);
    logTimer.current = setTimeout(() => {
      void logActivity({
        opportunityId, userId, type: "score_changed",
        summary: `Score updated to ${newTotal}/50 (was ${prevTotal})`,
        metadata: { previous_total: prevTotal, new_total: newTotal, ...next },
      });
    }, 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-heading text-lg">BOPA Score</h3>
        <BOPAScoreBadge total={total} />
      </div>
      {DIMS.map((d) => (
        <div key={d.key}>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">{d.label}</span>
            <span className="font-semibold text-foreground">{vals[d.key]}/10</span>
          </div>
          <Slider min={1} max={10} step={1} value={[vals[d.key]]} onValueChange={(v) => save({ ...vals, [d.key]: v[0] })} />
        </div>
      ))}
    </div>
  );
};
