// December 1, 2026 T-BAR meeting reminders: send days, reply rules and the question deadline.
// Shared by the ebn-meeting-rsvp function and the browser (src/lib/meetingRsvpRules.ts re-exports it).

export const MEETING = {
  key: "tbar-2026-12-01",
  title: "T-BAR Planning Interest Meeting",
  whenLabel: "Tuesday, December 1, 2026, 7:00 to 8:00 PM Eastern",
  startsAt: "2026-12-02T00:00:00Z", // 7 PM Eastern (EST)
  zoom: "https://us06web.zoom.us/j/88519068280?pwd=M39aD0t9R8iiQlipS6rDiPVAjid0wq.1",
  agendaPdf: "https://hub.akroncantonbobcats.com/__l5e/assets-v1/97af60dd-23c2-4482-aa19-df85a159274e/tbar_dec1_agenda.pdf",
} as const;

/** Questions close one hour before the meeting: 6 PM Eastern on December 1. */
export const QUESTIONS_DEADLINE = "2026-12-01T23:00:00Z";
export const QUESTIONS_DEADLINE_LABEL = "6:00 PM Eastern on Tuesday, December 1";

/** Reminder sends, each at 9 AM Eastern. A step only sends inside its two-hour window. */
export const STEPS = [
  { key: "nov23", at: "2026-11-23T14:00:00Z", label: "Monday, November 23" },
  { key: "nov30", at: "2026-11-30T14:00:00Z", label: "Monday, November 30" },
  { key: "dec1", at: "2026-12-01T14:00:00Z", label: "Tuesday, December 1 (day of)" },
] as const;
export type StepKey = (typeof STEPS)[number]["key"];
const WINDOW_MS = 2 * 60 * 60 * 1000;

/** The reminder that is due right now, or null outside every send window. */
export function dueStep(now: Date): StepKey | null {
  const t = now.getTime();
  const s = STEPS.find((x) => t >= Date.parse(x.at) && t < Date.parse(x.at) + WINDOW_MS);
  return s?.key ?? null;
}

export const questionsOpen = (now: Date) => now.getTime() < Date.parse(QUESTIONS_DEADLINE);

export const ATTENDING = { yes: "Yes, I'll be there", maybe: "Maybe", no: "I can't make it" } as const;
export type Attending = keyof typeof ATTENDING;

/** One row per email: trims, lowercases, drops blanks and bad addresses, keeps the first name seen. */
export function dedupeRecipients(rows: { email?: string | null; name?: string | null }[]) {
  const out = new Map<string, { email: string; name: string | null }>();
  for (const r of rows) {
    const e = (r.email ?? "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) continue;
    const name = (r.name ?? "").trim() || null;
    const cur = out.get(e);
    if (!cur) out.set(e, { email: e, name });
    else if (!cur.name && name) cur.name = name;
  }
  return [...out.values()];
}
