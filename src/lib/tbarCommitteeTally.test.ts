import { describe, it, expect } from "vitest";
import { dailySeries, nyToday, tallyTotals } from "./tbarCommitteeTally";

describe("T-BAR committee daily tally", () => {
  it("fills 14 days ending today, with zeros for empty days", () => {
    const s = dailySeries([{ day: "2026-11-18", requests: 3 }, { day: "2026-11-12", requests: 2 }], "2026-11-19");
    expect(s).toHaveLength(14);
    expect(s[13]).toMatchObject({ day: "2026-11-19", count: 0 });
    expect(s[12]).toMatchObject({ day: "2026-11-18", count: 3 });
    expect(s[0].day).toBe("2026-11-06");
  });
  it("counts today and the last 7 days", () => {
    const s = dailySeries([{ day: "2026-11-19", requests: 1 }, { day: "2026-11-18", requests: 3 }, { day: "2026-11-12", requests: 2 }], "2026-11-19");
    expect(tallyTotals(s)).toEqual({ today: 1, week: 4 });
  });
  it("uses the New York date, not UTC, late in the evening", () => {
    expect(nyToday(new Date("2026-11-20T03:00:00Z"))).toBe("2026-11-19");
  });
  it("crosses month boundaries", () => {
    expect(dailySeries([], "2026-12-02", 3).map((p) => p.day)).toEqual(["2026-11-30", "2026-12-01", "2026-12-02"]);
  });
});
