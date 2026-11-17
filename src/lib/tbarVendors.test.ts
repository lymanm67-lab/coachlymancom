import { describe, expect, it } from "vitest";
import { inviteDaysLeft, inviteDeadline, nextStage, vendorRequirements, VENDOR_STAGES } from "./tbarVendors";

describe("T-BAR vendor workflow", () => {
  it("runs request, review, OUAA, invite, registration, then agreement and purchase order", () => {
    expect(VENDOR_STAGES.map((s) => s.key)).toEqual(["requested", "reviewing", "sent_to_ouaa", "invited", "registered", "contracted"]);
    expect(nextStage("requested")).toBe("reviewing");
    expect(nextStage("sent_to_ouaa")).toBe("invited");
    expect(nextStage("contracted")).toBeNull();
    expect(nextStage("declined")).toBeNull();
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
