// WebinarOS schedule rules: session times, live position and replay window.
export type ScheduleType = "jit" | "daily" | "fixed";
export interface WebinarSchedule {
  schedule_type: ScheduleType | string;
  jit_interval_minutes: number;
  daily_times: string[]; // "HH:MM" in timezone
  fixed_times: string[]; // ISO
  timezone: string;
  duration_minutes: number;
  replay_hours: number;
}
const MIN = 60_000;

function tzOffsetMs(date: Date, tz: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(date);
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second"));
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}
function zonedToUtc(y: number, m: number, d: number, hh: number, mm: number, tz: string): Date {
  const guess = new Date(Date.UTC(y, m, d, hh, mm));
  return new Date(guess.getTime() - tzOffsetMs(guess, tz));
}

/** Upcoming session start times (soonest first). */
export function upcomingSessions(s: WebinarSchedule, now: Date, count = 4): Date[] {
  const out: Date[] = [];
  if (s.schedule_type === "jit") {
    const step = Math.max(5, s.jit_interval_minutes) * MIN;
    let t = Math.ceil(now.getTime() / step) * step;
    if (t - now.getTime() < 2 * MIN) t += step; // give people time to arrive
    for (let i = 0; i < count; i++) out.push(new Date(t + i * step));
    return out;
  }
  if (s.schedule_type === "daily") {
    const times = [...s.daily_times].filter((x) => /^\d{1,2}:\d{2}$/.test(x)).sort();
    for (let day = 0; day < 14 && out.length < count; day++) {
      const ref = new Date(now.getTime() + day * 86_400_000);
      const p = new Intl.DateTimeFormat("en-CA", { timeZone: s.timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(ref).split("-").map(Number);
      for (const t of times) {
        const [hh, mm] = t.split(":").map(Number);
        const at = zonedToUtc(p[0], p[1] - 1, p[2], hh, mm, s.timezone);
        if (at.getTime() > now.getTime() && out.length < count && !out.some((o) => o.getTime() === at.getTime())) out.push(at);
      }
    }
    return out.sort((a, b) => a.getTime() - b.getTime());
  }
  return s.fixed_times.map((x) => new Date(x)).filter((d) => d.getTime() > now.getTime())
    .sort((a, b) => a.getTime() - b.getTime()).slice(0, count);
}

export type RoomState =
  | { kind: "waiting"; startsInMs: number }
  | { kind: "live"; positionSec: number }
  | { kind: "replay" }
  | { kind: "expired" };

/** Where a viewer should be for a session that starts at sessionStart. */
export function roomState(sessionStart: Date, s: Pick<WebinarSchedule, "duration_minutes" | "replay_hours">, now: Date): RoomState {
  const diff = now.getTime() - sessionStart.getTime();
  if (diff < 0) return { kind: "waiting", startsInMs: -diff };
  const dur = s.duration_minutes * MIN;
  if (diff < dur) return { kind: "live", positionSec: Math.floor(diff / 1000) };
  if (diff < dur + s.replay_hours * 3_600_000) return { kind: "replay" };
  return { kind: "expired" };
}
