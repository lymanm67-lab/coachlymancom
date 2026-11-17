import { describe, expect, it } from "vitest";
import { inviteClockRunning, inviteDaysLeft, inviteDeadline, nextStage, vendorRequirements, VENDOR_STAGES, TRACKER_CIRCLES } from "./tbarVendors";

describe("T-BAR vendor workflow", () => {
  it("follows Ohio University's six PaymentWorks tracker circles between committee review and the agreement", () => {
    expect(VENDOR_STAGES.map((s) => s.key)).toEqual(["requested", "reviewing", "initiated", "invited", "received", "submitted", "approved", "onboarded", "contracted"]);
    expect(VENDOR_STAGES.filter((s) => s.circle).map((s) => s.circle)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(TRACKER_CIRCLES).toHaveLength(6);
    expect(nextStage("requested")).toBe("reviewing");
    expect(nextStage("onboarded")).toBe("contracted");
    expect(nextStage("contracted")).toBeNull();
    expect(nextStage("declined")).toBeNull();
  });
  it("sends a returned registration back to submitted and keeps the invite clock running", () => {
    expect(nextStage("returned")).toBe("submitted");
    expect(inviteClockRunning("returned")).toBe(true);
    expect(inviteClockRunning("invited")).toBe(true);
    expect(inviteClockRunning("submitted")).toBe(false);
  });
  it("gives 35 days to finish PaymentWorks after the invitation", () => {
    expect(inviteDeadline("2027-01-01")).toBe("2027-02-05");
    expect(inviteDaysLeft("2027-01-01", "2027-01-01")).toBe(35);
    expect(inviteDaysLeft("2027-01-01", "2027-02-06")).toBe(-1);
  });
  it("asks US vendors for a voided check or bank statement and foreign vendors for wire details", () => {
    expect(vendorRequirements({ type: "merchandise", usBased: true }).join(" ")).toMatch(/ACH/);
    expect(vendorRequirements({ type: "merchandise", usBased: false }).join(" ")).toMatch(/wire transfer/);
  });
  it("asks service and food vendors for proof of insurance, not merchandise sellers", () => {
    expect(vendorRequirements({ type: "service", usBased: true }).some((r) => /insurance/.test(r))).toBe(true);
    expect(vendorRequirements({ type: "merchandise", usBased: true }).some((r) => /insurance/.test(r))).toBe(false);
  });
  it("always requires a purchase order before goods or services", () => {
    expect(vendorRequirements({ type: "other", usBased: true }).join(" ")).toMatch(/purchase order/);
  });
});
