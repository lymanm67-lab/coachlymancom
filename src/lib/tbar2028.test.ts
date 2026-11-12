import { describe, expect, it } from "vitest";
import {
  availablePlans, computeBudget, FULL_SPONSOR_INVENTORY, hotelAccess, hotelOpenings, nyDate, paymentSchedule,
  priceOn, scholarshipParts, sponsorPasses, sponsorRevenue, START_BUDGET,
} from "./tbar2028";

describe("ticket prices", () => {
  it("raise on July 1, 2028 in New York time", () => {
    expect(priceOn("allAccess", "2028-06-30")).toBe(228);
    expect(priceOn("allAccess", "2028-07-01")).toBe(298);
    expect(priceOn("general", "2028-06-30")).toBe(48);
    expect(priceOn("general", "2028-07-01")).toBe(68);
    expect(priceOn("student", "2028-06-30")).toBe(28);
    expect(priceOn("student", "2028-07-01")).toBe(38);
  });
  it("keeps VIP at $628", () => {
    expect(priceOn("vip", "2027-03-01")).toBe(628);
    expect(priceOn("vip", "2028-08-01")).toBe(628);
  });
  it("uses the New York date, not UTC", () => {
    // 11:30 PM June 30 in New York is already July 1 in UTC.
    expect(nyDate(new Date("2028-07-01T03:30:00Z"))).toBe("2028-06-30");
    expect(nyDate(new Date("2028-07-01T04:30:00Z"))).toBe("2028-07-01");
  });
});

describe("payment plans", () => {
  const sum = (xs: { amount: number }[]) => Math.round(xs.reduce((s, x) => s + x.amount, 0) * 100) / 100;
  it("VIP three payments are $209.34, $209.33, $209.33", () => {
    const s = paymentSchedule("vip", "three", "2027-03-01")!;
    expect(s.map((x) => x.amount)).toEqual([209.34, 209.33, 209.33]);
    expect(sum(s)).toBe(628);
  });
  it("VIP six payments are $314 then five of $62.80", () => {
    const s = paymentSchedule("vip", "six", "2027-03-15")!;
    expect(s.map((x) => x.amount)).toEqual([314, 62.8, 62.8, 62.8, 62.8, 62.8]);
    expect(sum(s)).toBe(628);
  });
  it("All Access plans are 3 x $76 and 6 x $38", () => {
    expect(paymentSchedule("allAccess", "three", "2027-07-01")!.map((x) => x.amount)).toEqual([76, 76, 76]);
    expect(paymentSchedule("allAccess", "six", "2027-07-01")!.map((x) => x.amount)).toEqual([38, 38, 38, 38, 38, 38]);
  });
  it("six-payment plans start no later than January 2028 and finish by June 30", () => {
    const s = paymentSchedule("allAccess", "six", "2028-01-31")!;
    expect(s.at(-1)!.date).toBe("2028-06-30");
    expect(s.every((x) => x.date <= "2028-06-30")).toBe(true);
    expect(paymentSchedule("allAccess", "six", "2028-02-01")).toBeNull();
  });
  it("three-payment plans start no later than April 2028", () => {
    expect(paymentSchedule("vip", "three", "2028-04-30")!.at(-1)!.date).toBe("2028-06-30");
    expect(paymentSchedule("vip", "three", "2028-05-01")).toBeNull();
  });
  it("General and Student are paid in full", () => {
    expect(availablePlans("general", "2027-09-01")).toEqual(["full"]);
    expect(availablePlans("student", "2027-09-01")).toEqual(["full"]);
  });
});

describe("hotel priority", () => {
  it("stays closed until hotel inventory is bookable", () => {
    expect(hotelOpenings(null)).toBeNull();
    expect(hotelAccess("vip", "2028-03-01", null)).toBe(false);
  });
  it("opens VIP day 1, All Access day 31, General and Student day 61", () => {
    expect(hotelOpenings("2028-01-01")).toEqual({ vip: "2028-01-01", allAccess: "2028-01-31", generalStudent: "2028-03-01" });
    expect(hotelAccess("allAccess", "2028-01-30", "2028-01-01")).toBe(false);
    expect(hotelAccess("allAccess", "2028-01-31", "2028-01-01")).toBe(true);
    expect(hotelAccess("vip", "2028-04-01", "2028-01-01")).toBe(true); // earlier groups keep access
  });
});

describe("sponsorship", () => {
  it("full inventory is $637,560 with 480 included guests", () => {
    expect(sponsorRevenue(FULL_SPONSOR_INVENTORY)).toBe(637560);
    expect(sponsorPasses(FULL_SPONSOR_INVENTORY)).toBe(480);
  });
});

describe("starting budget", () => {
  const b = computeBudget(START_BUDGET);
  it("proposes Gala admission at $125", () => {
    expect(START_BUDGET.galaPrice).toBe(125);
  });
  it("proposes step show admission at $25", () => {
    expect(START_BUDGET.stepShowPrice).toBe(25);
  });
  it("proposes entertainment admission at $20", () => {
    expect(START_BUDGET.entertainmentPrice).toBe(20);
  });
  it("proposes Sunday breakfast at $25", () => {
    expect(START_BUDGET.breakfastPrice).toBe(25);
  });
  it("matches the starting revenue lines", () => {
    expect(b.revenue.map((r) => r.amount)).toEqual([31400, 68400, 23136, 3360, 68324, 30250, 4056]);
    expect(b.totalRevenue).toBe(228926);
  });
  it("matches expenses, allocations and minimum revenue", () => {
    expect(b.totalExpenses).toBe(180000);
    expect(b.net).toBe(48926);
    expect(b.scholarship).toBe(20000);
    expect(b.reserve).toBe(10000);
    expect(b.remaining).toBe(18926);
    expect(b.minimumRevenue).toBe(210000);
  });
  it("reconciles 1,000 guests with 15 sponsors and 48 sponsor passes", () => {
    expect(b.sponsorCount).toBe(15);
    expect(b.sponsorPasses).toBe(48);
    expect(b.guests).toBe(1000);
  });
  it("counts Gala and VIP Reception capacity", () => {
    expect(b.galaBundled).toBe(398);
    expect(b.galaSeats).toBe(548);
    expect(b.receptionGuests).toBe(98);
    expect(b.fullReception).toBe(530);
  });
  it("counts the VIP scholarship share once inside the $20,000", () => {
    expect(scholarshipParts(50)).toEqual({ goal: 20000, fromVip: 5000, fromProceeds: 15000 });
    expect(b.scholarship).toBe(20000);
  });
  it("flags sales beyond approved limits", () => {
    const over = computeBudget({ ...START_BUDGET, vip: 51 });
    expect(over.warnings.some((w) => w.includes("VIP is limited to 50"))).toBe(true);
    const gala = computeBudget({ ...START_BUDGET, capacity: { guests: null, gala: 500, reception: null } });
    expect(gala.warnings.some((w) => w.includes("Gala seats (548)"))).toBe(true);
  });
});

import { PLAN_TERMS, planStatus } from "./tbar2028";
describe("payment plan terms", () => {
  it("charges no plan fee and no interest", () => {
    expect(PLAN_TERMS.planFee).toBe(0);
    expect(PLAN_TERMS.interestRate).toBe(0);
  });
  it("gives a 10-day grace period, then moves to a lower ticket", () => {
    const base = { balance: 100, earliestUnpaidDue: "2027-09-01" };
    expect(planStatus({ ...base, today: "2027-09-01" })).toBe("current");
    expect(planStatus({ ...base, today: "2027-09-11" })).toBe("grace");
    expect(planStatus({ ...base, today: "2027-09-12" })).toBe("downgrade");
  });
  it("forfeits any unpaid balance after June 30, 2028", () => {
    expect(planStatus({ balance: 50, earliestUnpaidDue: null, today: "2028-06-30" })).toBe("current");
    expect(planStatus({ balance: 50, earliestUnpaidDue: null, today: "2028-07-01" })).toBe("forfeit");
    expect(planStatus({ balance: 0, earliestUnpaidDue: null, today: "2028-07-01" })).toBe("paid");
  });
});
