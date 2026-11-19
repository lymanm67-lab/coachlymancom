// Rules for turning an AI-read flyer into a Bobcat Hub event draft.
// Shared by the ebn-flyer-import function and the browser (src/lib/flyerRules.ts).

export const FLYER_HOST_IDS = [
  "akron_canton", "cleveland", "columbus", "cincinnati", "other_affiliate", "ebn_national", "ohio_university",
] as const;
export type FlyerHostId = (typeof FLYER_HOST_IDS)[number];

export const MAX_FLYER_TEXT = 8000;
export const MAX_FLYER_IMAGE_CHARS = 6_000_000; // ~4.5 MB base64

export interface FlyerRequest { image: string | null; text: string }

/** Checks what the admin sent: a flyer image (data URL), pasted post text, or both. */
export function parseFlyerRequest(body: unknown): { ok: true; value: FlyerRequest } | { ok: false; error: string } {
  const b = (body ?? {}) as Record<string, unknown>;
  const text = typeof b.text === "string" ? b.text.trim() : "";
  const image = typeof b.image === "string" && b.image ? b.image : null;
  if (!image && !text) return { ok: false, error: "Add a flyer image or paste the post text." };
  if (text.length > MAX_FLYER_TEXT) return { ok: false, error: `Pasted text is too long (max ${MAX_FLYER_TEXT} characters).` };
  if (image) {
    if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image)) return { ok: false, error: "The flyer must be a JPG, PNG or WebP image." };
    if (image.length > MAX_FLYER_IMAGE_CHARS) return { ok: false, error: "The flyer image is too large." };
  }
  return { ok: true, value: { image, text } };
}

/** New York wall-clock date + time to an ISO instant (handles daylight saving). */
export function easternToIso(date: string, time: string): string {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  const t = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!d || !t) return "";
  const [y, m, day, h, min] = [+d[1], +d[2] - 1, +d[3], +t[1], +t[2]];
  if (m > 11 || day < 1 || day > 31 || h > 23 || min > 59) return "";
  const guess = new Date(Date.UTC(y, m, day, h, min));
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(guess);
  const get = (k: string) => Number(parts.find((p) => p.type === k)?.value);
  const asIfUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"));
  return new Date(guess.getTime() - (asIfUtc - guess.getTime())).toISOString();
}

export interface FlyerEvent {
  title: string; starts_at: string; ends_at: string; location: string; online_url: string;
  description: string; host: FlyerHostId; missing: string[];
}

const clean = (v: unknown, max: number) =>
  (typeof v === "string" ? v : "").replace(/\s+[\u2013\u2014]\s+/g, ", ").replace(/[\u2013\u2014]/g, "-").replace(/\*\*?|__/g, "").trim().slice(0, max);

/** Turns the AI's raw answer into safe event fields, listing what the flyer didn't show. */
export function normalizeFlyerEvent(raw: Record<string, unknown>): FlyerEvent {
  const title = clean(raw.title, 200);
  const date = clean(raw.date, 10);
  const starts_at = easternToIso(date, clean(raw.start_time, 5) || "00:00");
  let ends_at = clean(raw.end_time, 5) ? easternToIso(date, clean(raw.end_time, 5)) : "";
  if (ends_at && starts_at && ends_at <= starts_at) ends_at = "";
  const url = clean(raw.online_url, 500);
  const online_url = /^https?:\/\/[^\s]+$/i.test(url) ? url : "";
  const host = (FLYER_HOST_IDS as readonly string[]).includes(String(raw.host)) ? (raw.host as FlyerHostId) : "other_affiliate";
  const missing: string[] = [];
  if (!title) missing.push("title");
  if (!starts_at) missing.push("date");
  else if (!clean(raw.start_time, 5)) missing.push("start time");
  return { title, starts_at, ends_at, location: clean(raw.location, 300), online_url, description: clean(raw.description, 2000), host, missing };
}

export function flyerInstructions(todayNy: string): string {
  return `You read Ohio University Ebony Bobcat Network (EBN) affiliate event flyers and Facebook posts and return the event details as JSON.
Today in New York is ${todayNy}. All times are US Eastern. If the year is missing, use the next upcoming date. Use 24-hour HH:MM times. Leave a field as an empty string when the flyer does not show it; never guess a date or link.
host must be one of: akron_canton (Akron/Canton EBN), cleveland, columbus, cincinnati (includes Dayton), ebn_national (national EBN or OU Alumni Association), ohio_university (an OU office or campus event), other_affiliate (any other chapter or unknown).
description: 2 to 4 plain sentences in a warm, clear voice covering what it is, who it's for, cost or tickets, and how to RSVP. No markdown, no emoji, never use dashes as punctuation.
location: venue name and street address, or "Online" for virtual events. online_url: the Zoom, RSVP or ticket link, only if written out.`;
}

export const FLYER_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["title", "date", "start_time", "end_time", "location", "online_url", "description", "host"],
  properties: {
    title: { type: "string" }, date: { type: "string", description: "YYYY-MM-DD" },
    start_time: { type: "string", description: "HH:MM 24h Eastern" }, end_time: { type: "string", description: "HH:MM 24h Eastern" },
    location: { type: "string" }, online_url: { type: "string" }, description: { type: "string" },
    host: { type: "string", enum: [...FLYER_HOST_IDS] },
  },
} as const;
