import type { PosSegment } from "./podcastos";

/** Parses "2:35", "1:02:35" or "155" into seconds. Returns null when invalid. */
export function parseTime(input: string): number | null {
  const parts = input.trim().split(":");
  if (!parts.length || parts.length > 3 || parts.some((p) => !/^\d+(\.\d+)?$/.test(p))) return null;
  return parts.reduce((acc, p) => acc * 60 + Number(p), 0);
}

export interface CutPlan {
  updates: { id: string; patch: Partial<PosSegment> }[];
  /** New segment rows for the kept tail when a cut lands inside one segment. */
  inserts: { from: PosSegment; start_time: number }[];
}

/** Plans removing the stretch [from, to) of the recording from the edit. */
export function planCut(segments: PosSegment[], from: number, to: number): CutPlan {
  const plan: CutPlan = { updates: [], inserts: [] };
  if (!(to > from)) return plan;
  for (const s of segments) {
    if (s.removed || s.end_time <= from || s.start_time >= to) continue;
    const inside = s.start_time >= from && s.end_time <= to;
    if (inside) plan.updates.push({ id: s.id, patch: { removed: true } });
    else if (s.start_time < from && s.end_time > to) {
      plan.updates.push({ id: s.id, patch: { end_time: from } });
      plan.inserts.push({ from: s, start_time: to });
    } else if (s.start_time < from) plan.updates.push({ id: s.id, patch: { end_time: from } });
    else plan.updates.push({ id: s.id, patch: { start_time: to } });
  }
  return plan;
}
