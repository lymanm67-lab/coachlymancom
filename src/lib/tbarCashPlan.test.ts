import { describe, expect, it } from "vitest";
import { cashOnHand, cashTimeline, decisionPoints, DEFAULT_POLICY, TIMELINE_MONTHS, type CommitmentRow, type FundingRow } from "./tbarCashPlan";
import { BASELINE, computeTbar } from "./tbarFinance";

/** Ticket mechanics are checked without VIP passes; VIP has its own checks. */
const NOVIP = { ...BASELINE, vip: 0 };
const M = (label: string) => TIMELINE_MONTHS.indexOf(label);

const today = "2027-03-01";
const venue: CommitmentRow = {
  id: "v", item: "Venue", total_amount: 10000, deposit_amount: 2500, deposit_due: "2027-03-15", balance_due: "2028-07-01",
  paid_amount: 0, cancellation_deadline: "2027-04-30", status: "planned", smaller_plan_amount: 7000,
};
const received = (amount: number, restricted = false): FundingRow => ({
  id: crypto.randomUUID(), source: "x", kind: "corporate", amount, status: "received", restricted, expected_date: null, received_date: "2027-02-01",
});
const signed = (amount: number, expected: string): FundingRow => ({
  id: crypto.randomUUID(), source: "Diamond", kind: "diamond", amount, status: "signed", restricted: false, expected_date: expected, received_date: null,
});

describe("T-BAR cash decisions", () => {
  it("restricted scholarship money is not operating cash", () => {
    expect(cashOnHand([received(5000), received(5000, true)], [])).toBe(5000);
  });

  it("Proceed when cash covers the commitment, refunds and reserve", () => {
    const [p] = decisionPoints([received(25000)], [venue], DEFAULT_POLICY, today);
    expect(p.decision).toBe("Proceed");
  });

  it("Hold when short but the deadline is far enough away to defer", () => {
    const [p] = decisionPoints([received(5000)], [venue], DEFAULT_POLICY, today);
    expect(p.decision).toBe("Hold");
    expect(p.gap).toBe(15000);
  });

  it("Reduce scope when the gap remains at the decision deadline", () => {
    const [p] = decisionPoints([received(5000)], [venue], DEFAULT_POLICY, "2027-04-25");
    expect(p.decision).toBe("Reduce scope");
  });

  it("a signed sponsor paying late turns Proceed into a shortfall", () => {
    const funding = [received(2000), signed(20280, "2027-04-01")];
    const onTime = decisionPoints(funding, [venue], DEFAULT_POLICY, "2027-04-25");
    const late = decisionPoints(funding, [venue], DEFAULT_POLICY, "2027-04-25", { lateDays: 60 });
    expect(onTime[0].decision).toBe("Proceed");
    expect(late[0].decision).toBe("Reduce scope");
  });

  it("a profitable plan can still face a deposit shortfall", () => {
    // The 600 baseline runs short once the tailgate spaces are counted, so add underwriting to make it profitable.
    const profitable = { ...NOVIP, underwriting: 20000 };
    expect(computeTbar(profitable).net).toBeGreaterThan(0);
    const [p] = decisionPoints([received(3000)], [venue], DEFAULT_POLICY, "2027-04-25");
    expect(p.decision).not.toBe("Proceed");
  });
});

describe("T-BAR public cash timeline", () => {
  it("all money planned by the 600 Baseline arrives by the reunion", () => {
    const t = cashTimeline(NOVIP, 0.5);
    expect(Math.round(t.cumulative[M("Aug 2028")] * 100) / 100).toBe(141488);
  });
  it("at-the-door money lands in August 2028, after the July 26 deadline", () => {
    const i = { ...NOVIP, earlyShare: 0.5, onsiteShare: 0.15 };
    const door = computeTbar(i).windows[2];
    expect(door.money).toBeGreaterThan(0);
    expect(cashTimeline(i, 0).monthly[M("Aug 2028")]).toBeCloseTo(door.money, 2);
  });
  it("the reunion month holds nothing when nobody buys at the door", () => {
    expect(cashTimeline(NOVIP, 0).monthly[M("Aug 2028")]).toBe(0);
  });
  it("sponsors pay a quarter each in Sep, Dec, Mar and Jun", () => {
    const t = cashTimeline({ ...NOVIP, paid: 0, vendors: 0, affiliateGifts: 0 }, 0);
    expect(t.monthly[M("Sep 2027")]).toBeCloseTo((14 * 2228 + 2 * 20280) / 4, 2);
    expect(t.monthly[M("Oct 2027")]).toBe(0);
    expect(t.monthly[M("Jun 2028")]).toBeCloseTo((14 * 2228 + 2 * 20280) / 4, 2);
  });
});

describe("Cash timeline follows the ticket sales windows", () => {
  it("early bird money lands by Dec 2027 and regular money Jan to Jul 2028", () => {
    const i = { ...NOVIP, corporate: 0, diamond: 0, vendors: 0, affiliateGifts: 0, underwriting: 0, earlyShare: 0.5, onsiteShare: 0 };
    const r = computeTbar(i);
    const t = cashTimeline(i, 0);
    expect(t.cumulative[M("Dec 2027")]).toBeCloseTo(r.windows[0].money, 2);
    expect(t.cumulative[M("Jul 2028")] - t.cumulative[M("Dec 2027")]).toBeCloseTo(r.windows[1].money, 2);
  });
});

describe("Staggered ticket launch", () => {
  const i = { ...BASELINE, corporate: 0, diamond: 0, vendors: 0, affiliateGifts: 0, underwriting: 0 };
  it("VIP money starts in March 2027, before any other ticket", () => {
    const t = cashTimeline(i, 0);
    expect(t.monthly[M("Mar 2027")]).toBeGreaterThan(0);
    expect(t.monthly[M("Mar 2027")]).toBeCloseTo((25 * 628) / 10, 2);
  });
  it("All Access money starts in July 2027 and Basic in September 2027", () => {
    const t = cashTimeline(i, 0);
    const r = computeTbar(i);
    const vipMonth = (25 * 628) / 10;
    expect(t.monthly[M("Jun 2027")]).toBeCloseTo(vipMonth, 2);
    expect(t.monthly[M("Jul 2027")]).toBeCloseTo(vipMonth + r.windows[0].allAccessMoney / 6, 2);
    expect(t.monthly[M("Sep 2027")]).toBeCloseTo(vipMonth + r.windows[0].allAccessMoney / 6 + r.windows[0].basicMoney / 4, 2);
  });
});
