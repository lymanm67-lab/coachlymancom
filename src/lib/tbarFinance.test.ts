import { describe, expect, it } from "vitest";
import { BASELINE, breakEvenAttendees, computeTbar, monteCarlo, sharedCapFor } from "./tbarFinance";

describe("T-BAR budget model (revised proposal figures)", () => {
  it("600 paid registrations: $131,176 receipts, $118,413.78 expenses, $12,762.22 surplus", () => {
    const r = computeTbar(BASELINE);
    expect(r.revenue.total).toBe(131176);
    expect(r.expenses.total).toBe(118413.78);
    expect(r.net).toBe(12762.22);
  });

  it("800 paid registrations: $149,632 receipts and $19,164.54 surplus", () => {
    const r = computeTbar({ ...BASELINE, attendees: 800 });
    expect(r.revenue.total).toBe(149632);
    expect(r.net).toBe(19164.54);
  });

  it("losing one Diamond sponsor at 600 turns the plan into about a $4,137 deficit", () => {
    expect(computeTbar({ ...BASELINE, diamond: 1 }).net).toBeCloseTo(-4137.38, 0);
  });

  it("break-even is 205 paid registrations with full sponsors and affiliate gifts", () => {
    expect(breakEvenAttendees(BASELINE)).toBe(205);
  });

  it("break-even is 290 without affiliate gifts", () => {
    expect(breakEvenAttendees({ ...BASELINE, affiliateGift: 0 })).toBe(290);
  });

  it("shared cost caps follow the proposal tiers", () => {
    expect(sharedCapFor(800)).toBe(55000);
    expect(sharedCapFor(1000)).toBe(65000);
    expect(sharedCapFor(1500)).toBe(75000);
    expect(sharedCapFor(2000)).toBe(90000);
  });

  it("Monte Carlo: lower sponsor close rates lower the chance of profit", () => {
    const strong = monteCarlo(BASELINE, { runs: 1000, turnoutSwing: 0.2, corporateCloseRate: 0.95, diamondCloseRate: 0.95, vendorFillRate: 0.9, costOverrunMax: 0.05 });
    const weak = monteCarlo(BASELINE, { runs: 1000, turnoutSwing: 0.2, corporateCloseRate: 0.4, diamondCloseRate: 0.4, vendorFillRate: 0.6, costOverrunMax: 0.15 });
    expect(strong.probabilityProfit).toBeGreaterThan(weak.probabilityProfit);
  });
});
