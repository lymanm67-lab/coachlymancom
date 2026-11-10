// Shared calendar rules for the Bobcat Hub events page.
export const EBN_HOSTS = [
  { id: "akron_canton", label: "Akron/Canton", color: "#d4a017" },
  { id: "cleveland", label: "Cleveland", color: "#38bdf8" },
  { id: "columbus", label: "Columbus", color: "#f87171" },
  { id: "cincinnati", label: "Cincinnati", color: "#a78bfa" },
  { id: "other_affiliate", label: "Other affiliates", color: "#94a3b8" },
  { id: "ebn_national", label: "EBN National", color: "#34d399" },
  { id: "ohio_university", label: "Ohio University", color: "#4ade80" },
] as const;
export type EbnHostId = (typeof EBN_HOSTS)[number]["id"];
export const hostOf = (id?: string | null) => EBN_HOSTS.find((h) => h.id === id) ?? EBN_HOSTS[0];

/** Converts a New York wall-clock time to a real Date (handles daylight saving). */
export function easternToDate(y: number, m: number, d: number, h: number, min = 0): Date {
  const guess = new Date(Date.UTC(y, m, d, h, min));
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(guess);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asIfUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"));
  return new Date(guess.getTime() - (asIfUtc - guess.getTime()));
}

export function secondWednesday(y: number, m: number): number {
  const first = new Date(Date.UTC(y, m, 1)).getUTCDay();
  return 1 + ((3 - first + 7) % 7) + 7;
}

/** Monthly meetings: 2nd Wednesday, 7 to 8:30 PM Eastern, none in July or December. */
export function monthlyMeetings(from: Date, to: Date, zoomUrl: string) {
  const out: { id: string; title: string; starts_at: string; ends_at: string; online_url: string; location: string; host: EbnHostId; recurring: true }[] = [];
  let y = from.getUTCFullYear(), m = from.getUTCMonth();
  while (Date.UTC(y, m, 1) <= to.getTime()) {
    if (m !== 6 && m !== 11) {
      const d = secondWednesday(y, m);
      const s = easternToDate(y, m, d, 19), e = easternToDate(y, m, d, 20, 30);
      if (e >= from && s <= to) out.push({ id: `meeting-${y}-${m + 1}`, title: "Akron/Canton EBN monthly meeting", starts_at: s.toISOString(), ends_at: e.toISOString(), online_url: zoomUrl, location: "Zoom", host: "akron_canton", recurring: true });
    }
    m++; if (m > 11) { m = 0; y++; }
  }
  return out;
}
