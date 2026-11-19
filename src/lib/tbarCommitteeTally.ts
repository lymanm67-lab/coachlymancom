// Daily T-BAR committee sign-up counts for the public tally (numbers only, from ebn_tbar_committee_daily).
export type DailyRow = { day: string; requests: number };
export type DayPoint = { day: string; label: string; count: number };

/** Today's date in New York as YYYY-MM-DD. */
export const nyToday = (now: Date = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

/** The last `days` New York dates ending today, oldest first, with 0 for days nobody signed up. */
export function dailySeries(rows: DailyRow[], today: string, days = 14): DayPoint[] {
  const by = new Map(rows.map((r) => [String(r.day).slice(0, 10), Number(r.requests) || 0]));
  const [y, m, d] = today.split("-").map(Number);
  const out: DayPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date(Date.UTC(y, m - 1, d - i));
    const key = dt.toISOString().slice(0, 10);
    out.push({ day: key, label: dt.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }), count: by.get(key) ?? 0 });
  }
  return out;
}

/** Sign-ups today and over the last 7 days (today included). */
export function tallyTotals(series: DayPoint[]) {
  return { today: series.at(-1)?.count ?? 0, week: series.slice(-7).reduce((n, p) => n + p.count, 0) };
}
