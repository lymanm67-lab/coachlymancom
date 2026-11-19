import { describe, it, expect } from "vitest";
import { upcomingSessions, roomState } from "./webinarSchedule";
const base = { jit_interval_minutes: 15, daily_times: [], fixed_times: [], timezone: "America/New_York", duration_minutes: 60, replay_hours: 48 };

describe("webinar schedule", () => {
  it("just-in-time starts at the next 15 minute mark", () => {
    const s = upcomingSessions({ ...base, schedule_type: "jit" }, new Date("2026-11-19T15:44:00Z"), 2);
    expect(s[0].toISOString()).toBe("2026-11-19T16:00:00.000Z");
    expect(s[1].toISOString()).toBe("2026-11-19T16:15:00.000Z");
  });
  it("just-in-time skips a slot less than 2 minutes away", () => {
    const s = upcomingSessions({ ...base, schedule_type: "jit" }, new Date("2026-11-19T15:59:00Z"), 1);
    expect(s[0].toISOString()).toBe("2026-11-19T16:15:00.000Z");
  });
  it("daily 7 PM New York time", () => {
    const s = upcomingSessions({ ...base, schedule_type: "daily", daily_times: ["19:00"] }, new Date("2026-11-19T15:44:00Z"), 1);
    expect(s[0].toISOString()).toBe("2026-11-20T00:00:00.000Z");
  });
  it("live position, replay for 48 hours, then expired", () => {
    const start = new Date("2026-11-19T16:00:00Z");
    expect(roomState(start, base, new Date("2026-11-19T16:10:00Z"))).toEqual({ kind: "live", positionSec: 600 });
    expect(roomState(start, base, new Date("2026-11-21T16:59:00Z")).kind).toBe("replay");
    expect(roomState(start, base, new Date("2026-11-21T17:01:00Z")).kind).toBe("expired");
  });
});
