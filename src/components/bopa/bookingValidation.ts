import { wallTimeToUtcIso } from "./calendar";

export type ValidationTone = "error" | "warn" | "info";
export interface BookingValidation {
  ok: boolean;
  message: string | null;
  tone: ValidationTone;
}

/** Minimum allowed booking duration in minutes. */
export const MIN_DURATION_MINUTES = 5;

/**
 * Clamp a raw user-entered duration value to the minimum (5).
 * Falls back to `fallback` (default 60) when the input isn't a positive number.
 */
export const clampDuration = (raw: unknown, fallback = 60): number => {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return Math.max(MIN_DURATION_MINUTES, fallback);
  return Math.max(MIN_DURATION_MINUTES, Math.floor(n));
};

/**
 * Validate a wall-clock datetime string ("YYYY-MM-DDTHH:mm") interpreted in `tz`.
 * `now` is injectable for deterministic testing.
 */
export const validateStart = (
  value: string,
  tz: string,
  now: Date = new Date(),
): BookingValidation => {
  if (!value) return { ok: false, message: "Pick a start date and time.", tone: "info" };
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
    return { ok: false, message: "Date/time looks incomplete. Use the format YYYY-MM-DD HH:MM.", tone: "error" };
  }
  let utcIso: string;
  try { utcIso = wallTimeToUtcIso(value, tz); }
  catch { return { ok: false, message: "Could not interpret that date/time in the selected timezone.", tone: "error" }; }
  const d = new Date(utcIso);
  if (Number.isNaN(d.getTime())) return { ok: false, message: "That date/time is not valid.", tone: "error" };
  const year = Number(value.slice(0, 4));
  if (year < 1970 || year > 2100) return { ok: false, message: "Year must be between 1970 and 2100.", tone: "error" };
  const diffMin = (d.getTime() - now.getTime()) / 60000;
  if (diffMin < -5) return { ok: false, message: `That start time is in the past for ${tz}. Pick a future time.`, tone: "error" };
  if (diffMin < 15) return { ok: true, message: "Heads up: this start time is less than 15 minutes from now.", tone: "warn" };
  return { ok: true, message: null, tone: "info" };
};

/**
 * Compute the UTC end time given a wall-clock start string, IANA timezone, and duration in minutes.
 * Returns ISO strings for both start and end. Throws if start can't be interpreted.
 */
export const computeBookingWindow = (
  startWall: string,
  tz: string,
  durationMinutes: number,
): { startIso: string; endIso: string; durationMinutes: number } => {
  const duration = clampDuration(durationMinutes);
  const startIso = wallTimeToUtcIso(startWall, tz);
  const startMs = new Date(startIso).getTime();
  if (!Number.isFinite(startMs)) throw new Error("Invalid start time");
  const endIso = new Date(startMs + duration * 60_000).toISOString();
  return { startIso, endIso, durationMinutes: duration };
};

/**
 * Defensive guard: returns true iff the computed end is strictly after the start.
 * With a positive clamped duration this should always hold; the helper exists so
 * callers (and tests) can assert the invariant explicitly across timezone changes.
 */
export const isEndAfterStart = (
  startWall: string,
  tz: string,
  durationMinutes: number,
): boolean => {
  try {
    const { startIso, endIso } = computeBookingWindow(startWall, tz, durationMinutes);
    return new Date(endIso).getTime() > new Date(startIso).getTime();
  } catch {
    return false;
  }
};
