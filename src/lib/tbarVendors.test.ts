import { describe, expect, it } from "vitest";
import { nextStage, stageLabel, VENDOR_STAGES } from "./tbarVendors";

describe("T-BAR vendor fair interest list", () => {
  it("stops at sharing the list with the Alumni Association, which invites and approves vendors", () => {
    expect(VENDOR_STAGES.map((s) => s.key)).toEqual(["requested", "reviewing", "initiated"]);
    expect(stageLabel("initiated")).toBe("Shared with OUAA");
    expect(nextStage("requested")).toBe("reviewing");
    expect(nextStage("reviewing")).toBe("initiated");
    expect(nextStage("initiated")).toBeNull();
    expect(nextStage("declined")).toBeNull();
  });
});
