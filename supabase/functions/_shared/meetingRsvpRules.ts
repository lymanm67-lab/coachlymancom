// December 1, 2026 T-BAR meeting reminders: send days, reply rules and the question deadline.
// Shared by the ebn-meeting-rsvp function and the browser (src/lib/meetingRsvpRules.ts re-exports it).

export const MEETING = {
  key: "tbar-2026-12-01",
  title: "T-BAR Planning Interest Meeting",
  whenLabel: "Monday, January 4, 2027, 7:00 to 8:00 PM Eastern",
  startsAt: "2027-01-05T00:00:00Z", // Jan 4, 7 PM Eastern (moved from Dec 1)
  zoom: "https://us06web.zoom.us/j/88519068280?pwd=M39aD0t9R8iiQlipS6rDiPVAjid0wq.1",
  agendaPdf: "https://hub.akroncantonbobcats.com/__l5e/assets-v1/97af60dd-23c2-4482-aa19-df85a159274e/tbar_dec1_agenda.pdf",
} as const;

/** Questions close one hour before the meeting: 6 PM Eastern on December 1. */
export const QUESTIONS_DEADLINE = "2027-01-04T23:00:00Z";
export const QUESTIONS_DEADLINE_LABEL = "6:00 PM Eastern on Monday, January 4";

/** Reminder sends, each at 9 AM Eastern. A step only sends inside its two-hour window. */
export const STEPS = [
  { key: "nov23", at: "2026-11-23T14:00:00Z", label: "Monday, November 23" },
  { key: "nov30", at: "2026-12-28T14:00:00Z", label: "Monday, December 28" },
  { key: "dec1", at: "2027-01-04T14:00:00Z", label: "Monday, January 4 (day of)" },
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

/** EBN national board members and affiliate presidents (Nov 11 list, confirmed complete) plus Dr. Patricia Akerman.
 * They get the leaders wording. Anyone also on the committee lists gets the committee wording instead. */
export const LEADERS: { email: string; name: string | null; greet: string | null }[] = [
  { email: "chalkinc@aol.com", name: "Dr. Patricia Akerman", greet: "Dr. Akerman" },
  { email: "mitchellcrr@gmail.com", name: "Ty Carr", greet: "Ty" },
  { email: "lecharles319@gmail.com", name: null, greet: null },
  { email: "hartlaw1@sbcglobal.net", name: null, greet: null },
  { email: "tavilac@msn.com", name: null, greet: null },
  { email: "sbiggshill@aol.com", name: "Valerie Hill", greet: "Valerie" },
  { email: "jcosper2@gmail.com", name: "Josh Cosper", greet: "Josh" },
  { email: "clarisio@sbcglobal.net", name: "Clarence Harris III", greet: "Clarence" },
  { email: "fziglar@ferneway.com", name: "Ferne A. Ziglar", greet: "Ferne" },
  { email: "trebornotron@sbcglobal.net", name: null, greet: null },
  { email: "stellaantwine@yahoo.com", name: "Stella Antwine", greet: "Stella" },
  { email: "lmcwhite2008@gmail.com", name: "LaWanna White", greet: "LaWanna" },
  { email: "bordenk612@gmail.com", name: null, greet: null },
  { email: "a.milbry@yahoo.com", name: "Armana Milbry", greet: "Armana" },
  { email: "indyactingcoach@gmail.com", name: "Edan Evans", greet: "Edan" },
  { email: "imani.d.edwards@gmail.com", name: "Imani Edwards", greet: "Imani" },
  { email: "tkhines@gmail.com", name: null, greet: null },
  { email: "georgehwilson@flash.net", name: "George Wilson", greet: "George" },
  { email: "wblaws@gmail.com", name: "Wil Laws", greet: "Wil" },
];

/** Leaders are added to the sends only after Lyman approves their test copy. */
export const LEADERS_ON = true;

/** People Lyman took off T-BAR email on Nov 23, 2026. They keep their committee role; no meeting reminder goes to them. */
export const NO_TBAR_EMAIL = new Set(["dcornute24@gmail.com"]);

/** Committee and volunteer contacts first, then leaders not already on those lists. */
export function withLeaders(committee: { email: string; name: string | null }[], on = LEADERS_ON) {
  const all = dedupeRecipients(on ? [...committee, ...LEADERS] : committee).filter((r) => !NO_TBAR_EMAIL.has(r.email));
  const committeeSet = new Set(dedupeRecipients(committee).map((r) => r.email));
  return all.map((r) => ({ ...r, leader: !committeeSet.has(r.email) }));
}
