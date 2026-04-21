import { describe, it, expect } from "vitest";
import {
  clampDuration,
  computeBookingWindow,
  isEndAfterStart,
  validateStart,
  MIN_DURATION_MINUTES,
} from "./bookingValidation";

describe("clampDuration", () => {
  it("enforces a 5-minute minimum", () => {
    expect(clampDuration(1)).toBe(MIN_DURATION_MINUTES);
    expect(clampDuration(0)).toBe(60); // falls back, then clamped
    expect(clampDuration(-30)).toBe(60);
    expect(clampDuration(MIN_DURATION_MINUTES)).toBe(MIN_DURATION_MINUTES);
  });

  it("passes through valid durations and floors fractions", () => {
    expect(clampDuration(15)).toBe(15);
    expect(clampDuration(60)).toBe(60);
    expect(clampDuration(45.7)).toBe(45);
  });

  it("falls back to 60 (then clamps) for non-numeric input", () => {
    expect(clampDuration("not a number")).toBe(60);
    expect(clampDuration(NaN)).toBe(60);
    expect(clampDuration(undefined)).toBe(60);
    expect(clampDuration(null)).toBe(60);
  });

  it("respects custom fallback when input invalid", () => {
    expect(clampDuration("", 30)).toBe(30);
    expect(clampDuration("", 1)).toBe(MIN_DURATION_MINUTES);
  });
});

describe("computeBookingWindow", () => {
  const start = "2030-06-15T10:00";

  it("returns end = start + duration in UTC", () => {
    const { startIso, endIso } = computeBookingWindow(start, "America/New_York", 60);
    const diffMin = (new Date(endIso).getTime() - new Date(startIso).getTime()) / 60000;
    expect(diffMin).toBe(60);
  });

  it("clamps a sub-minimum duration to 5 minutes", () => {
    const { durationMinutes, startIso, endIso } = computeBookingWindow(start, "UTC", 1);
    expect(durationMinutes).toBe(MIN_DURATION_MINUTES);
    const diffMin = (new Date(endIso).getTime() - new Date(startIso).getTime()) / 60000;
    expect(diffMin).toBe(MIN_DURATION_MINUTES);
  });

  it("produces different UTC instants when tz changes for same wall time", () => {
    const ny = computeBookingWindow(start, "America/New_York", 60);
    const tokyo = computeBookingWindow(start, "Asia/Tokyo", 60);
    expect(ny.startIso).not.toBe(tokyo.startIso);
    // Tokyo is east of NY, so the same wall-clock instant in Tokyo is earlier in UTC.
    expect(new Date(tokyo.startIso).getTime()).toBeLessThan(new Date(ny.startIso).getTime());
  });
});

describe("isEndAfterStart across tricky timezones", () => {
  const cases: Array<[string, string, number]> = [
    ["2030-01-15T09:00", "UTC", 5],
    ["2030-01-15T09:00", "America/New_York", 15],
    ["2030-01-15T09:00", "America/Los_Angeles", 30],
    ["2030-01-15T09:00", "Asia/Tokyo", 60],
    ["2030-01-15T09:00", "Australia/Sydney", 90],
    ["2030-01-15T09:00", "Pacific/Honolulu", 120],
    // DST spring-forward in US (2030-03-10 02:00 -> 03:00 in NY)
    ["2030-03-10T01:30", "America/New_York", 60],
    ["2030-03-10T03:30", "America/New_York", 60],
    // DST fall-back in US (2030-11-03 02:00 -> 01:00 in NY)
    ["2030-11-03T01:30", "America/New_York", 60],
    // Half-hour offset zone
    ["2030-06-15T10:00", "Asia/Kolkata", 45],
    // Phoenix (no DST) vs Denver (DST) on same wall time
    ["2030-07-04T12:00", "America/Phoenix", 5],
    ["2030-07-04T12:00", "America/Denver", 5],
  ];

  for (const [wall, tz, dur] of cases) {
    it(`end > start for ${tz} @ ${wall} (${dur}m)`, () => {
      expect(isEndAfterStart(wall, tz, dur)).toBe(true);
    });
  }

  it("returns false for unparseable wall-clock input", () => {
    expect(isEndAfterStart("not-a-date", "UTC", 60)).toBe(false);
  });

  it("still holds when duration is below minimum (clamped to 5)", () => {
    expect(isEndAfterStart("2030-06-15T10:00", "America/New_York", 0)).toBe(true);
    expect(isEndAfterStart("2030-06-15T10:00", "America/New_York", -100)).toBe(true);
  });

  it("changing timezone for same wall time preserves end-after-start", () => {
    const wall = "2030-06-15T10:00";
    for (const tz of ["UTC", "America/New_York", "Asia/Tokyo", "Australia/Sydney", "Asia/Kolkata"]) {
      expect(isEndAfterStart(wall, tz, 30)).toBe(true);
    }
  });
});

describe("validateStart", () => {
  const futureNow = new Date("2030-06-15T08:00:00Z");

  it("rejects empty input", () => {
    const r = validateStart("", "UTC", futureNow);
    expect(r.ok).toBe(false);
    expect(r.tone).toBe("info");
  });

  it("rejects malformed datetime strings", () => {
    const r = validateStart("2030-06-15", "UTC", futureNow);
    expect(r.ok).toBe(false);
    expect(r.tone).toBe("error");
  });

  it("rejects out-of-range years", () => {
    const r = validateStart("1969-12-31T23:59", "UTC", futureNow);
    expect(r.ok).toBe(false);
  });

  it("rejects times more than 5 minutes in the past in the selected tz", () => {
    // 07:00 UTC wall in UTC is 1 hr before futureNow (08:00 UTC)
    const r = validateStart("2030-06-15T07:00", "UTC", futureNow);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/past/i);
  });

  it("warns when start is < 15 min away but still ok", () => {
    // 08:05 UTC is 5 minutes after futureNow
    const r = validateStart("2030-06-15T08:05", "UTC", futureNow);
    expect(r.ok).toBe(true);
    expect(r.tone).toBe("warn");
  });

  it("accepts a comfortably future time", () => {
    const r = validateStart("2030-06-15T10:00", "UTC", futureNow);
    expect(r.ok).toBe(true);
    expect(r.message).toBeNull();
  });

  it("re-evaluates validity when timezone changes for the same wall string", () => {
    const wall = "2030-06-15T08:30";
    // In UTC this is 30 min after now -> ok.
    const utc = validateStart(wall, "UTC", futureNow);
    expect(utc.ok).toBe(true);
    // In Asia/Tokyo (UTC+9) this same wall-clock is 2030-06-14 23:30 UTC -> in the past.
    const tokyo = validateStart(wall, "Asia/Tokyo", futureNow);
    expect(tokyo.ok).toBe(false);
    expect(tokyo.message).toMatch(/past/i);
  });
});
