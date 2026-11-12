import { describe, expect, it } from "vitest";
import {
  allAccessValue, resultSplit, ATTENDANCE_GOALS, BASELINE, PRESETS, SIM_DEFAULTS, attendanceScenarios, noBigSponsorInputs, scholarshipGoalCounts, breakEven, computeTbar, installmentFees, installments, paidNeededFor, planMonths, presetInputs, riskPlan, simulate, suggestedCapFor, surplusSplit, TBAR_CONFIG, vipValueBreakdown,
} from "./tbarFinance";

/** Ticket mechanics are checked without VIP passes; VIP has its own checks. */
const NOVIP = { ...BASELINE, vip: 0 };

describe("T-BAR budget model (revised proposal figures)", () => {

  it("tailgate party spaces are extra to the $55,000 shared cost cap", () => {
    const r = computeTbar(presetInputs("baseline600"));
    expect(r.expenses.shared).toBe(55000);
    expect(r.expenses.tailgateSpace).toBe(25000);
    expect(r.expenses.tailgateSpace + r.expenses.shared).toBe(80000);
  });

  it("the calculator keeps exactly six scenarios, and no separate 800 scenario", () => {
    expect(PRESETS.map((p) => p.key)).toEqual(["baseline600", "breakEvenGoal", "scholarship1000", "noBigSponsors", "diamondLost", "reducedScope"]);
  });




  it("1,000 paid meets the $10,000 scholarship goal at the typical mix", () => {
    const s = surplusSplit(computeTbar(presetInputs("scholarship1000")).net);
    expect(s.scholarship).toBeGreaterThanOrEqual(10000);
  });



  it("keeping already committed Diamond costs makes the deficit larger", () => {
    const avoided = computeTbar(presetInputs("diamondLost")).net;
    const committed = computeTbar({ ...presetInputs("diamondLost"), committedLostSponsorCosts: 2550 }).net;
    expect(committed).toBeLessThan(avoided);
  });

  it("Basic plus All Access always equals paid registrations", () => {
    for (const paid of [200, 333, 601, 1499, 1500]) {
      for (const s of [0, 0.37, 0.4, 0.55, 1]) {
        const r = computeTbar({ ...NOVIP, paid, allAccessShare: s });
        expect(r.basic + r.allAccess).toBe(paid);
      }
    }
  });


  it("works at the 200 and 1,500 registration limits", () => {
    expect(computeTbar({ ...NOVIP, paid: 200 }).net).toBeLessThan(0);
    const big = computeTbar({ ...NOVIP, paid: 1500 });
    expect(big.showOverCapacity).toBe(true);
    expect(big.showGuestsAdded).toBe(0);
  });



  it("$5,000 of underwriting does not lift break-even below the 200 slider minimum", () => {
    const n = paidNeededFor({ ...NOVIP, underwriting: 5000 });
    expect(n).not.toBeNull();
    expect(n!).toBeGreaterThan(TBAR_CONFIG.limits.minPaid);
  });

  it("is covered with zero paid registrations when underwriting is large", () => {
    expect(breakEven({ ...NOVIP, underwriting: 40000, inKindOffset: 20000 }).kind).toBe("zero");
  });

  it("flags break-even above sales capacity", () => {
    const b = breakEven({ ...NOVIP, corporate: 0, diamond: 0, vendors: 0, salesCapacity: 1000 });
    expect(b.kind).toBe("aboveCapacity");
  });

  it("suggests $65,000 at 1,000 paid and $75,000 at 1,500", () => {
    expect(suggestedCapFor(800)).toBeNull();
    expect(suggestedCapFor(1000)).toBe(65000);
    expect(suggestedCapFor(1500)).toBe(75000);
  });


  it("simulation is reproducible with the same seed and runs 1,000 trials", () => {
    const a = simulate(NOVIP, SIM_DEFAULTS);
    const b = simulate(NOVIP, SIM_DEFAULTS);
    expect(a.median).toBe(b.median);
    expect(a.histogram.reduce((s, h) => s + h.count, 0)).toBe(1000);
  });

  it("simulation: received Corporate cash is fixed, so more received means better odds", () => {
    const none = simulate(NOVIP, { ...SIM_DEFAULTS, corporateReceived: 0 });
    const all = simulate(NOVIP, { ...SIM_DEFAULTS, corporateReceived: 14 });
    expect(all.p10).toBeGreaterThan(none.p10);
  });
});

describe("T-BAR payment plans and surplus sharing", () => {
  it("a loss sends nothing to the scholarship", () => {
    const s = surplusSplit(-4137);
    expect(s.scholarship).toBe(0);
    expect(s.loss).toBe(4137);
  });
  it("each added installment costs the $0.30 card fee", () => {
    // 240 All Access buyers all on the plan: 240 x 5 extra payments; 16 sponsors x 3 extra payments.
    expect(installmentFees(NOVIP, 1)).toBe(r2((240 * 5 + 16 * 3) * 0.3));
  });
});
const r2 = (n: number) => Math.round(n * 100) / 100;

describe("Attendance scenarios: break even, 800 and 1,200 registered", () => {
  it("break-even scenario lands on the smallest paid count with no loss", async () => {
    const { attendanceScenarios } = await import("./tbarFinance");
    const [be] = attendanceScenarios();
    expect(computeTbar(be.inputs).net).toBeGreaterThanOrEqual(0);
    expect(computeTbar({ ...be.inputs, paid: be.inputs.paid - 1 }).net).toBeLessThan(0);
  });
  it("1,200 registered uses 1,200 paid and the $65,000 shared cost allowance", async () => {
    const { attendanceScenarios } = await import("./tbarFinance");
    const s = attendanceScenarios()[2].inputs;
    expect(s.paid).toBe(1200);
    expect(s.sharedCap).toBe(65000);
  });
});

describe("No-show and missed payment plan", () => {
  it("all money is due July 26, 2028, 30 days before T-BAR", () => {
    expect(TBAR_CONFIG.riskPlan.finalDeadline).toBe("2028-07-26");
  });
  it("forfeit rule: a missed plan costs T-BAR the unpaid balance plus the package already bought", () => {
    const i = { ...BASELINE, paid: 1000, allAccessShare: 0.4, allAccessCost: 130 };
    const r = riskPlan(i, 0.3); // 400 All Access, 120 on plans, 6 expected to stop paying
    expect(r.expectedDefaults).toBe(6);
    expect(r.paidKept).toBe(684); // half of $228 each, kept for the scholarship
    expect(r.unpaidBalance).toBe(684);
    expect(r.packagesBought).toBe(780);
    expect(r.netLoss).toBe(1464);
  });
});

describe("Gold and Platinum sponsor tiers", () => {

  it("each tier adds its All Access passes (Gold 4, Platinum 6)", () => {
    expect(computeTbar({ ...NOVIP, gold: 1 }).sponsorPasses).toBe(48 + 4);
    expect(computeTbar({ ...NOVIP, platinum: 1 }).sponsorPasses).toBe(48 + 6);
  });

  it("two Platinum sponsors net about the same as one Diamond", () => {
    const base = computeTbar(NOVIP).net;
    const twoPlat = computeTbar({ ...NOVIP, platinum: 2 }).net - base;
    const oneDiamond = computeTbar({ ...NOVIP, diamond: 3 }).net - base;
    expect(Math.abs(twoPlat - oneDiamond)).toBeLessThan(1000);
  });
});

describe("18-month sponsor plan", () => {
  const L = TBAR_CONFIG.paymentPlans.longPlan;
  it("runs 18 monthly payments, February 2027 to July 2028", () => {
    const m = planMonths(L.firstMonth, L.months);
    expect(m).toHaveLength(18);
    expect(m[0]).toBe("Feb 2027");
    expect(m[17]).toBe("Jul 2028");
  });

  it("last quarterly payment is before the July 26, 2028 deadline", () => {
    expect(L.quarterlyDates).toHaveLength(6);
    expect(L.quarterlyDates[5] < TBAR_CONFIG.riskPlan.finalDeadline).toBe(true);
  });

  it("installments add up exactly for every tier", () => {
    for (const price of [2228, 5228, 10228, 20280]) {
      for (const n of [18, 6]) {
        const sum = installments(price, n).reduce((a, b) => a + b, 0);
        expect(Math.round(sum * 100) / 100).toBe(price);
      }
    }
    expect(installments(10000, 18)[0]).toBe(555.55);
  });
});

describe("Ticket price ladder: early bird, regular, at the door", () => {



  it("an over-100% door share cannot create tickets", () => {
    const r = computeTbar({ ...NOVIP, earlyShare: 0.9, onsiteShare: 0.5 });
    expect(r.windows.reduce((a, w) => a + w.basicCount + w.allAccessCount, 0)).toBe(600);
    expect(r.windows[1].basicCount + r.windows[1].allAccessCount).toBe(0);
    expect(r.windows[2].basicCount + r.windows[2].allAccessCount).toBe(36 + 24);
  });

});



describe("19-month sponsor plan", () => {
  const X = TBAR_CONFIG.paymentPlans.extendedPlan;
  it("runs 19 monthly payments, January 2027 to July 2028, before the July 26, 2028 deadline", () => {
    const m = planMonths(X.firstMonth, X.months);
    expect(m).toHaveLength(19);
    expect(m[0]).toBe("Jan 2027");
    expect(m[18]).toBe("Jul 2028");
  });
  it("Diamond $20,280 spreads over 19 payments that add back to the total", () => {
    const p = installments(TBAR_CONFIG.prices.diamond, 19); expect(p).toHaveLength(19); expect(p.reduce((a, b) => a + b, 0)).toBeCloseTo(20280, 2); expect(p[0]).toBeCloseTo(1067.37, 1);
  });
});

describe("tailgate switch and vendor fees", () => {
  it("lower-cost tailgate option is $5,000 and saves $22,000 with the 10% contingency", () => {
    expect(TBAR_CONFIG.costs.tailgateAlternative).toBe(5000);
    const full = computeTbar(NOVIP);
    const alt = computeTbar({ ...NOVIP, tailgateSpace: TBAR_CONFIG.costs.tailgateAlternative });
    expect(alt.net - full.net).toBeCloseTo(22000, 2);
  });
  it("food trucks pay $350 early bird and $450 regular; tents $250 and $325", () => {
    const base = { ...NOVIP, vendors: 0, merchTents: 0 };
    expect(computeTbar({ ...base, foodTrucks: 2, vendorEarlyShare: 1 }).revenue.vendors).toBe(700);
    expect(computeTbar({ ...base, foodTrucks: 2, vendorEarlyShare: 0 }).revenue.vendors).toBe(900);
    expect(computeTbar({ ...base, merchTents: 2, vendorEarlyShare: 0.5 }).revenue.vendors).toBe(575);
  });
  it("Bobcat-owned booths stay $202.80 and every booth carries the setup cost", () => {
    const r = computeTbar({ ...NOVIP, vendors: 1, foodTrucks: 1, merchTents: 1 });
    expect(r.expenses.boothServices).toBe(3 * TBAR_CONFIG.costs.booth);
    expect(computeTbar({ ...NOVIP, vendors: 1, foodTrucks: 0, merchTents: 0 }).revenue.vendors).toBeCloseTo(202.8, 2);
  });
});


describe("VIP Pass", () => {
  it("costs $628, is limited to 50, and scenarios assume 25 sell", () => {
    expect(TBAR_CONFIG.prices.vip).toBe(628);
    expect(TBAR_CONFIG.vip.limit).toBe(50);
    expect(BASELINE.vip).toBe(25);
  });
  it("VIP buyers come out of the All Access group, so paid stays the same", () => {
    const r = computeTbar(BASELINE);
    expect(r.vip).toBe(25);
    expect(r.allAccess).toBe(240 - 25);
    expect(r.basic + r.allAccess + r.vip).toBe(600);
  });
  it("never sells more than 50 VIP passes", () => {
    expect(computeTbar({ ...BASELINE, vip: 80 }).vip).toBe(50);
  });
  it("each VIP pass costs the All Access package plus the VIP extras", () => {
    expect(computeTbar(BASELINE).expenses.vipPackages).toBe(25 * (130 + 85));
  });
});

describe("VIP Pass Urban Scholarship gift and launch dates", () => {
  it("$100 of every VIP Pass goes to the Urban Scholarship", () => {
    const r = computeTbar(BASELINE);
    expect(r.vipScholarship).toBe(2500);
    expect(resultSplit(r).fromVip).toBe(2500);
  });
  it("the VIP gift is paid even when the reunion runs short", () => {
    const r = computeTbar({ ...BASELINE, paid: 300 });
    expect(r.net).toBeLessThan(0);
    expect(resultSplit(r).scholarship).toBe(2500);
  });
  it("VIP goes on sale March 1, 2027, All Access July 1, 2027, Basic September 1, 2027", () => {
    const S = TBAR_CONFIG.salesStarts;
    expect([S.vip.from, S.allAccess.from, S.basic.from]).toEqual(["2027-03-01", "2027-07-01", "2027-09-01"]);
  });
});

describe("VIP Pass value breakdown", () => {
  const v = vipValueBreakdown();
  it("adds up to the $628 VIP price from regular All Access", () => {
    expect(v.base + v.scholarship + v.extras + v.premium).toBeCloseTo(628, 2);
  });
  it("sends $100 per pass, $5,000 at a 50-pass sellout, to the Urban Scholarship", () => {
    expect(v.scholarship).toBe(100);
    expect(v.selloutScholarship).toBe(5000);
  });
  it("is $104.67 a month on the 6-month plan", () => {
    expect(v.monthly).toBeCloseTo(104.67, 2);
  });
});

describe("Nov 12, 2026 prices and goals in the scenario calculator", () => {
  it("uses General $48 / $68 and All Access $228 / $298, rising July 1, 2028", () => {
    expect(TBAR_CONFIG.prices.basic).toEqual({ early: 48, regular: 68, onsite: 68 });
    expect(TBAR_CONFIG.prices.allAccess).toEqual({ early: 228, regular: 298, onsite: 298 });
    expect(TBAR_CONFIG.salesWindows.regular.from).toBe("2028-07-01");
  });
  it("uses sponsor prices Corporate $2,028, Gold $5,828, Platinum $10,280, Diamond $20,280", () => {
    const p = TBAR_CONFIG.prices;
    expect([p.corporate, p.gold, p.platinum, p.diamond]).toEqual([2028, 5828, 10280, 20280]);
  });
  it("funds the $20,000 scholarship first (VIP set-aside included), then $10,000 for the next T-BAR", () => {
    const s = surplusSplit(48926, 5000);
    expect(s.fromSurplus).toBe(15000);
    expect(s.scholarship).toBe(20000);
    expect(s.reserve).toBe(10000);
    expect(s.remaining).toBe(23926);
  });
  it("a small surplus goes to the scholarship before the reserve", () => {
    const s = surplusSplit(8000, 2500);
    expect(s.scholarship).toBe(10500);
    expect(s.reserve).toBe(0);
  });
  it("the third preset is the 1,000-guest starting scenario", () => {
    expect(PRESETS[2].label).toBe("1,000 Guests: Starting Scenario");
    const i = presetInputs("scholarship1000");
    expect([i.vip, i.corporate, i.gold, i.platinum, i.diamond]).toEqual([50, 10, 3, 1, 1]);
  });
  it("the break-even goal follows the model at the new prices", () => {
    expect(breakEven({ ...BASELINE })).toEqual({ kind: "count", paid: ATTENDANCE_GOALS.breakEven });
  });
});
