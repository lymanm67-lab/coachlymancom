// Sorting rules for the T-BAR "How we got to T-BAR" timeline: phase tabs, year chips,
// search and the "latest update" shortcut. Entries stay in TIMELINE order.
export type TimelinePhase = "history" | "active" | "roadmap";
export type TimelineLike = { date: string; title: string; summary: string; body: string };

export const TIMELINE_PHASES: { key: TimelinePhase; label: string; range: string }[] = [
  { key: "history", label: "History", range: "2022 to 2025" },
  { key: "active", label: "2026 Milestones", range: "Active" },
  { key: "roadmap", label: "Roadmap", range: "2027 to 2028" },
];

/** First four digit year in the date label, or null ("Potential partner"). */
export function timelineYear(date: string): number | null {
  const m = date.match(/\b(20\d{2})\b/);
  return m ? Number(m[1]) : null;
}

/** 2025 and earlier is history, 2026 is active, later or undated items belong to the roadmap. */
export function timelinePhase(date: string): TimelinePhase {
  const y = timelineYear(date);
  if (y === null) return "roadmap";
  if (y <= 2025) return "history";
  if (y === 2026) return "active";
  return "roadmap";
}

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

/** Exact dates only ("November 18, 2026" or "November 2026"); ranges and bare years return null. */
export function timelineExactDate(date: string): Date | null {
  const m = date.trim().match(/^([A-Za-z]+)(?:\s+(\d{1,2}))?,?\s+(20\d{2})$/);
  if (!m) return null;
  const month = MONTHS.indexOf(m[1].toLowerCase());
  if (month < 0) return null;
  return new Date(Number(m[3]), month, m[2] ? Number(m[2]) : 1);
}

/** Index of the newest entry dated on or before today, or -1. */
export function latestTimelineIndex(steps: TimelineLike[], now: Date): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let i = steps.length - 1; i >= 0; i--) {
    const d = timelineExactDate(steps[i].date);
    if (d && d <= today) return i;
  }
  return -1;
}

export function timelineMatches(step: TimelineLike, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [step.date, step.title, step.summary, step.body].some((t) => t.toLowerCase().includes(q));
}
