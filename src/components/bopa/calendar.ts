import type { Opportunity } from "./types";

// Format a Date as a UTC compact string (Google "Z" form) — used when no tz override.
const fmtUtc = (d: Date) =>
  d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

// Format a "wall-clock" string (YYYY-MM-DDTHH:mm) into Google's compact local form
// (YYYYMMDDTHHmmSS) without the trailing Z. Used together with the ctz= param.
const fmtWall = (wall: string) => {
  // wall is "2025-01-15T14:30" — strip separators and append seconds
  const cleaned = wall.replace(/[-:]/g, "");
  return cleaned.length === 13 ? `${cleaned}00` : cleaned;
};

// Add minutes to a wall-clock string and return another wall-clock string.
const addMinutesToWall = (wall: string, minutes: number) => {
  // Parse as if UTC to avoid local tz interference, then re-emit components.
  const [datePart, timePart] = wall.split("T");
  const [y, mo, d] = datePart.split("-").map(Number);
  const [h, mi] = timePart.split(":").map(Number);
  const t = Date.UTC(y, mo - 1, d, h, mi) + minutes * 60_000;
  const out = new Date(t);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${out.getUTCFullYear()}-${pad(out.getUTCMonth() + 1)}-${pad(out.getUTCDate())}T${pad(out.getUTCHours())}:${pad(out.getUTCMinutes())}`;
};

export const buildGoogleCalendarUrl = (opp: Opportunity, opts?: {
  start?: Date;
  durationMinutes?: number;
  /** IANA timezone name (e.g. "America/New_York"). When provided alongside startWall, the URL uses ctz= and a floating local time. */
  timezone?: string;
  /** Wall-clock string ("YYYY-MM-DDTHH:mm") interpreted in the chosen timezone. Takes precedence over `start` when both provided. */
  startWall?: string;
}) => {
  const duration = opts?.durationMinutes ?? 60;

  const title = `PASS: ${opp.name}${opp.platform_type ? ` (${opp.platform_type.replace(/_/g, " ")})` : ""}`;
  const detailsLines = [
    `Opportunity: ${opp.name}`,
    opp.contact_name ? `Contact: ${opp.contact_name}` : null,
    opp.contact_email ? `Email: ${opp.contact_email}` : null,
    opp.contact_phone ? `Phone: ${opp.contact_phone}` : null,
    opp.website ? `Website: ${opp.website}` : null,
    opp.audience_description ? `Audience: ${opp.audience_description}` : null,
    opp.notes ? `\nNotes:\n${opp.notes}` : null,
  ].filter(Boolean);

  let dates: string;
  if (opts?.startWall && opts?.timezone) {
    const endWall = addMinutesToWall(opts.startWall, duration);
    dates = `${fmtWall(opts.startWall)}/${fmtWall(endWall)}`;
  } else {
    const start = opts?.start ?? (opp.booked_date ? new Date(opp.booked_date) : nextWeekdayAt(10));
    const end = new Date(start.getTime() + duration * 60_000);
    dates = `${fmtUtc(start)}/${fmtUtc(end)}`;
  }

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates,
    details: detailsLines.join("\n"),
    location: opp.location ?? "",
  });
  if (opts?.timezone) params.set("ctz", opts.timezone);
  if (opp.contact_email) params.set("add", opp.contact_email);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

// Convert a wall-clock string ("YYYY-MM-DDTHH:mm") interpreted in `tz` to a true UTC ISO string.
export const wallTimeToUtcIso = (wall: string, tz: string): string => {
  // Approach: build a Date assuming UTC, then compute the offset that `tz` would have at that instant,
  // and shift accordingly. Iterate once to handle DST edge cases.
  const [datePart, timePart] = wall.split("T");
  const [y, mo, d] = datePart.split("-").map(Number);
  const [h, mi] = timePart.split(":").map(Number);
  let utcGuess = Date.UTC(y, mo - 1, d, h, mi);
  for (let i = 0; i < 2; i++) {
    const offsetMin = tzOffsetMinutes(tz, new Date(utcGuess));
    utcGuess = Date.UTC(y, mo - 1, d, h, mi) - offsetMin * 60_000;
  }
  return new Date(utcGuess).toISOString();
};

// Returns the offset in minutes east of UTC for the given IANA tz at the given instant.
const tzOffsetMinutes = (tz: string, at: Date): number => {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hour12: false,
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
  const parts = dtf.formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.round((asUtc - at.getTime()) / 60_000);
};

const nextWeekdayAt = (hour: number) => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  d.setHours(hour, 0, 0, 0);
  return d;
};

// Common timezones for the picker.
export const COMMON_TIMEZONES: { value: string; label: string }[] = [
  { value: "America/New_York", label: "Eastern (New York)" },
  { value: "America/Chicago", label: "Central (Chicago)" },
  { value: "America/Denver", label: "Mountain (Denver)" },
  { value: "America/Phoenix", label: "Mountain – no DST (Phoenix)" },
  { value: "America/Los_Angeles", label: "Pacific (Los Angeles)" },
  { value: "America/Anchorage", label: "Alaska" },
  { value: "Pacific/Honolulu", label: "Hawaii" },
  { value: "Europe/London", label: "London" },
  { value: "Europe/Paris", label: "Paris / Berlin" },
  { value: "Asia/Tokyo", label: "Tokyo" },
  { value: "Australia/Sydney", label: "Sydney" },
  { value: "UTC", label: "UTC" },
];

export const detectBrowserTimezone = (): string => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
};
