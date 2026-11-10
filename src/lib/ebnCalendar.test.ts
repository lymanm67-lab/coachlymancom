import { describe, it, expect } from "vitest";
import { monthlyMeetings, secondWednesday } from "./ebnCalendar";

describe("monthly meetings", () => {
  it("falls on the 2nd Wednesday at 7 PM Eastern", () => {
    expect(secondWednesday(2026, 10)).toBe(11); // Nov 11 2026
    const [nov] = monthlyMeetings(new Date("2026-11-01"), new Date("2026-11-30"), "z");
    expect(nov.starts_at).toBe("2026-11-12T00:00:00.000Z"); // 7 PM EST
  });
  it("uses daylight time in summer", () => {
    const [jun] = monthlyMeetings(new Date("2026-06-01"), new Date("2026-06-30"), "z");
    expect(jun.starts_at).toBe("2026-06-10T23:00:00.000Z");
  });
  it("skips July and December", () => {
    const all = monthlyMeetings(new Date("2026-01-01"), new Date("2026-12-31"), "z");
    expect(all).toHaveLength(10);
    expect(all.some((m) => m.id.endsWith("-7") || m.id.endsWith("-12"))).toBe(false);
  });
});
