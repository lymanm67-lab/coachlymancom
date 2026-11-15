import { describe, expect, it } from "vitest";
import { groupByTheme, themeOf } from "./tbarThemes";

describe("T-BAR comment themes", () => {
  it("puts student comments under Connecting with students", () => {
    expect(themeOf("More mentoring opportunities to connect with students!")).toBe("students");
  });
  it("puts parking and hotel comments under Lodging, parking and travel", () => {
    expect(themeOf("Reserved parking and work with the hotels to eliminate price hikes!")).toBe("travel");
  });
  it("puts Greek life comments under Inclusion and togetherness", () => {
    expect(themeOf("Not centering the reunion around the Greeks and Greek Life.")).toBe("inclusion");
  });
  it("puts season comments under Planning, timing and communication", () => {
    expect(themeOf("Do not hold it during cold weather months when a picnic is impossible")).toBe("planning");
  });
  it("puts entertainment comments under Entertainment and activities", () => {
    expect(themeOf("Bring in a national recording or comedy act.")).toBe("activities");
  });
  it("puts advocacy comments under History, learning and advocacy", () => {
    expect(themeOf("More advocacy and support for our Black students in the aftermath of SB1.")).toBe("learning");
  });
  it("skips answers that say nothing should change", () => {
    expect(themeOf("Nothing")).toBeNull();
    expect(themeOf("  ")).toBeNull();
  });
  it("sends unmatched ideas to Other ideas, always listed last", () => {
    const g = groupByTheme(["Free t-shirts", "Parking", "Better parking", "Nothing"], (x) => x);
    expect(g.map((x) => x.key)).toEqual(["travel", "other"]);
    expect(g[0].items.length).toBe(2);
    expect(g[0].pct).toBeCloseTo(2 / 3);
  });
});
