// WebinarOS rules shared by the browser and backend functions (pure TypeScript, no imports).
// Reminder timing, A/B copy, watch tags and drop-off math live only here (tested in src/lib/webinarRules.test.ts).

const MIN = 60_000;
const HOUR = 60 * MIN;

export type ReminderKind = "confirm" | "24h" | "1h" | "live" | "missed" | "ending";
export type Channel = "email" | "sms";

export interface ReminderRegistrant {
  created_at: string;
  session_start: string;
  joined_at: string | null;
  reminders_stopped: boolean;
  phone: string | null;
}
export interface ReminderWebinar {
  duration_minutes: number;
  replay_hours: number;
  reminders_enabled: boolean;
  sms_enabled: boolean;
}

/** Returns "+1XXXXXXXXXX" style numbers, or null when the number can't be texted. */
export function smsNumber(phone: string | null): string | null {
  if (!phone) return null;
  const d = phone.replace(/[^\d+]/g, "");
  const digits = d.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return null;
  if (d.startsWith("+")) return `+${digits}`;
  return digits.length === 10 ? `+1${digits}` : `+${digits}`;
}

/** Which messages are due right now. `sent` holds "kind:channel" keys already sent. */
export function dueReminders(r: ReminderRegistrant, w: ReminderWebinar, now: Date, sent: Set<string>): { kind: ReminderKind; channel: Channel }[] {
  if (!w.reminders_enabled || r.reminders_stopped) return [];
  const t = now.getTime();
  const S = new Date(r.session_start).getTime();
  const C = new Date(r.created_at).getTime();
  const E = S + w.duration_minutes * MIN;
  const R = E + w.replay_hours * HOUR;
  const watched = !!r.joined_at;
  const out: { kind: ReminderKind; channel: Channel }[] = [];
  const add = (kind: ReminderKind, channel: Channel = "email") => { if (!sent.has(`${kind}:${channel}`)) out.push({ kind, channel }); };
  const text = w.sms_enabled && !!smsNumber(r.phone);

  if (t < E) add("confirm");
  if (t >= S - 24 * HOUR && t < S - 3 * HOUR && C < S - 12 * HOUR) add("24h");
  if (t >= S - HOUR && t < S - 10 * MIN && C < S - 90 * MIN) { add("1h"); if (text) add("1h", "sms"); }
  if (t >= S && t < S + 15 * MIN && !watched) { add("live"); if (text) add("live", "sms"); }
  if (!watched && t >= E && t < R) {
    const longReplay = R - 12 * HOUR >= E + 6 * HOUR;
    if (!longReplay || t < R - 12 * HOUR) add("missed");
    else if (sent.has("missed:email")) add("ending");
    else add("missed");
  }
  return out;
}

export interface CopyData { first: string; title: string; when: string; link: string }

const COPY: Record<ReminderKind, Record<"A" | "B", (d: CopyData) => { subject: string; opening: string }>> = {
  confirm: {
    A: (d) => ({ subject: `You're in: ${d.title}`, opening: `Your seat is saved, ${d.first}.` }),
    B: (d) => ({ subject: `${d.first}, your seat for ${d.title} is saved`, opening: `Great choice, ${d.first}. Here is everything you need.` }),
  },
  "24h": {
    A: (d) => ({ subject: `Tomorrow: ${d.title}`, opening: `Quick reminder, ${d.first}: your session is tomorrow.` }),
    B: (d) => ({ subject: `${d.first}, see you tomorrow at ${d.when}`, opening: `${d.first}, block off this time on your calendar now.` }),
  },
  "1h": {
    A: (d) => ({ subject: `Starting in 1 hour: ${d.title}`, opening: `We start in about one hour, ${d.first}.` }),
    B: (d) => ({ subject: `${d.first}, grab your seat, we start soon`, opening: `Get a notebook ready, ${d.first}. We start in an hour.` }),
  },
  live: {
    A: (d) => ({ subject: `We're live now: ${d.title}`, opening: `${d.first}, the session just started.` }),
    B: (d) => ({ subject: `${d.first}, your seat is waiting`, opening: `Doors are open, ${d.first}. Come on in.` }),
  },
  missed: {
    A: (d) => ({ subject: `You missed it, here is your replay`, opening: `Life happens, ${d.first}. Your replay is ready.` }),
    B: (d) => ({ subject: `${d.first}, your replay of ${d.title} is ready`, opening: `No worries, ${d.first}. You can still watch.` }),
  },
  ending: {
    A: (d) => ({ subject: `Your replay ends soon`, opening: `${d.first}, the replay comes down in a few hours.` }),
    B: (d) => ({ subject: `Last chance to watch ${d.title}`, opening: `${d.first}, this is the final reminder before the replay closes.` }),
  },
};

export function reminderCopy(kind: ReminderKind, variant: string, d: CopyData) {
  return COPY[kind][variant === "B" ? "B" : "A"](d);
}

export function smsText(kind: "1h" | "live", d: CopyData): string {
  const msg = kind === "1h" ? `${d.first}, ${d.title} starts in 1 hour. Join here: ${d.link}` : `${d.first}, we're live now! Join here: ${d.link}`;
  return `${msg} Reply STOP to opt out.`;
}

export const BUTTON: Record<ReminderKind, string> = {
  confirm: "Open my webinar room", "24h": "Open my webinar room", "1h": "Open my webinar room",
  live: "Join now", missed: "Watch the replay", ending: "Watch before it ends",
};

// ---------- Phase 4: tags and reports ----------
export type WatchTag = "registered" | "attended" | "stayed_to_offer" | "clicked" | "bought";
export interface WatchRow {
  joined_at: string | null; max_position: number; watch_seconds: number;
  offer_clicked_at: string | null; purchased_at: string | null; ab_variant?: string;
}

/** Tags in funnel order; each later tag implies the earlier ones. */
export function watchTags(r: WatchRow, offerSecond: number | null): WatchTag[] {
  const tags: WatchTag[] = ["registered"];
  if (r.joined_at || r.watch_seconds > 0) tags.push("attended");
  if (offerSecond != null && tags.includes("attended") && r.max_position >= offerSecond) tags.push("stayed_to_offer");
  if (r.offer_clicked_at) tags.push("clicked");
  if (r.purchased_at) tags.push("bought");
  return tags;
}

/** Percent of attendees still watching at each tenth of the video (0%, 10%, ... 90%). */
export function dropOff(rows: WatchRow[], durationSec: number, steps = 10): number[] {
  const watched = rows.filter((r) => r.joined_at || r.watch_seconds > 0);
  if (!watched.length || durationSec <= 0) return Array(steps).fill(0);
  return Array.from({ length: steps }, (_, i) => {
    const at = (durationSec * i) / steps;
    const still = watched.filter((r) => r.max_position >= at).length;
    return Math.round((1000 * still) / watched.length) / 10;
  });
}

export function pct(n: number, d: number): number {
  return d ? Math.round((1000 * n) / d) / 10 : 0;
}

export interface WebinarReport {
  registered: number; attended: number; showUpRate: number; avgWatchMinutes: number;
  stayedToOffer: number; clicked: number; bought: number;
  variants: { variant: string; registered: number; attended: number; showUpRate: number }[];
}
export function webinarReport(rows: WatchRow[], offerSecond: number | null): WebinarReport {
  const tagged = rows.map((r) => watchTags(r, offerSecond));
  const count = (t: WatchTag) => tagged.filter((x) => x.includes(t)).length;
  const attendedRows = rows.filter((_, i) => tagged[i].includes("attended"));
  const avg = attendedRows.length ? attendedRows.reduce((s, r) => s + r.watch_seconds, 0) / attendedRows.length / 60 : 0;
  const variants = ["A", "B"].map((v) => {
    const idx = rows.map((r, i) => (r.ab_variant === v ? i : -1)).filter((i) => i >= 0);
    const att = idx.filter((i) => tagged[i].includes("attended")).length;
    return { variant: v, registered: idx.length, attended: att, showUpRate: pct(att, idx.length) };
  });
  return {
    registered: rows.length, attended: count("attended"), showUpRate: pct(count("attended"), rows.length),
    avgWatchMinutes: Math.round(avg * 10) / 10, stayedToOffer: count("stayed_to_offer"), clicked: count("clicked"), bought: count("bought"),
    variants,
  };
}
