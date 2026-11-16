import { describe, expect, it } from "bun:test";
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
});
