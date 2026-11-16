import { describe, expect, it } from "vitest";
import { groupFriction } from "./tbarFriction";

describe("T-BAR friction areas", () => {
  it("sorts hotel price complaints under Logistics", () => {
    const g = groupFriction(["Hotel rates", "More family activities."]);
    expect(g.map((x) => x.area.key)).toEqual(["lodging"]);
    expect(g[0].area.owner).toBe("Logistics");
  });
  it("puts one comment in every area it mentions", () => {
    const g = groupFriction(["Reserved parking and work with the hotels to eliminate price hikes!"]);
    expect(g.map((x) => x.area.key).sort()).toEqual(["lodging", "parking"]);
  });
  it("leaves out areas nobody mentioned", () => {
    expect(groupFriction(["Nothing"])).toEqual([]);
  });
  it("puts evening entertainment asks under Entertainment", () => {
    const g = groupFriction(["There needs to be an “old school” party with a DJ just for alumni.", "Nothing"]);
    expect(g.map((x) => x.area.key)).toEqual(["fun"]);
    expect(g[0].area.owner).toBe("Entertainment");
  });
});
