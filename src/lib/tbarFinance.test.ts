import {
  allAccessValue, describe, expect, it } from "vitest";
import {
  ATTENDANCE_GOALS, BASELINE, PRESETS, SIM_DEFAULTS, attendanceScenarios, noBigSponsorInputs, scholarshipGoalCounts, breakEven, computeTbar, installmentFees, installments, paidNeededFor, planMonths, presetInputs, riskPlan, simulate, suggestedCapFor, surplusSplit, TBAR_CONFIG,
} from "./tbarFinance";

describe("T-BAR budget model (revised proposal figures)", () => {
  it("600 Baseline at every ticket at early bird: $143,696.00 revenue, $146,289.38 expenses, $2,593.38 short", () => {
    const r = computeTbar(presetInputs("baseline600"));
    expect(r.revenue.total).toBe(143696);
    expect(r.expenses.total).toBe(146289.38);
    expect(r.net).toBe(-2593.38);
  });

  it("tailgate party spaces are extra to the $55,000 shared cost cap", () => {
    const r = computeTbar(presetInputs("baseline600"));
    expect(r.expenses.shared).toBe(55000);
    expect(r.expenses.tailgateSpace).toBe(25000);
    expect(r.expenses.tailgateSpace + r.expenses.shared).toBe(80000);
  });

  it("the calculator keeps exactly six scenarios, and no separate 800 scenario", () => {
    expect(PRESETS.map((p) => p.key)).toEqual(["baseline600", "breakEvenGoal", "scholarship1000", "noBigSponsors", "diamondLost", "reducedScope"]);
  });

  it("800 registered: $6,951.74 ahead at the same $55,000 cap plus $25,000 tailgate spaces", () => {
    const s = attendanceScenarios().find((x) => x.key === "paid800");
    expect(s).toBeDefined();
    expect(s?.inputs.sharedCap).toBe(55000);
    expect(s?.inputs.tailgateSpace).toBe(25000);
    expect(computeTbar(s!.inputs).net).toBe(6951.74);
  });

  it("654 Break-even Goal breaks even with everyone at early bird", () => {
    const r = computeTbar(presetInputs("breakEvenGoal"));
    expect(r.paid).toBe(654);
    expect(r.net).toBe(6.09);
    expect(computeTbar({ ...presetInputs("breakEvenGoal"), paid: 653 }).net).toBeLessThan(0);
  });

  it("1,000 Scholarship Goal: about $31,408 surplus, $15,704.19 to the Urban Scholarship, $7,852.10 OHIO Match", () => {
    const s = surplusSplit(computeTbar(presetInputs("scholarship1000")).net);
    expect(s.net).toBe(31408.38);
    expect(s.scholarship).toBe(15704.19);
    expect(s.ohioMatch).toBe(7852.1);
  });

  it("1,000 paid meets the $10,000 scholarship goal at the typical mix", () => {
    const s = surplusSplit(computeTbar(presetInputs("scholarship1000")).net);
    expect(s.scholarship).toBeGreaterThanOrEqual(10000);
  });

  it("No Diamond or Platinum: break even 1,039, $5,000 gift at 1,208, $10,000 gift at 1,376", () => {
    const i = noBigSponsorInputs();
    expect([i.corporate, i.gold, i.platinum, i.diamond]).toEqual([14, 0, 0, 0]);
    expect(scholarshipGoalCounts(i)).toEqual({ breakEven: 1039, gift5k: 1208, gift10k: 1376 });
    expect(presetInputs("noBigSponsors").paid).toBe(1039);
  });

  it("one Diamond lost with avoidable costs removed is about a $19,493 deficit", () => {
    expect(computeTbar(presetInputs("diamondLost")).net).toBeCloseTo(-19492.68, 0);
  });

  it("keeping already committed Diamond costs makes the deficit larger", () => {
    const avoided = computeTbar(presetInputs("diamondLost")).net;
    const committed = computeTbar({ ...presetInputs("diamondLost"), committedLostSponsorCosts: 2550 }).net;
    expect(committed).toBeLessThan(avoided);
  });

  it("Basic plus All Access always equals paid registrations", () => {
    for (const paid of [200, 333, 601, 1499, 1500]) {
      for (const s of [0, 0.37, 0.4, 0.55, 1]) {
        const r = computeTbar({ ...BASELINE, paid, allAccessShare: s });
        expect(r.basic + r.allAccess).toBe(paid);
      }
    }
  });

  it("sponsor passes are not ticket revenue", () => {
    const r = computeTbar(BASELINE);
    expect(r.sponsorPasses).toBe(48);
    expect(r.revenue.allAccess).toBeCloseTo(240 * 228, 2);
  });

  it("works at the 200 and 1,500 registration limits", () => {
    expect(computeTbar({ ...BASELINE, paid: 200 }).net).toBeLessThan(0);
    const big = computeTbar({ ...BASELINE, paid: 1500 });
    expect(big.showOverCapacity).toBe(true);
    expect(big.showGuestsAdded).toBe(0);
  });

  it("zero sponsors and zero underwriting lose about $62,700 at 600", () => {
    const r = computeTbar({ ...BASELINE, corporate: 0, diamond: 0, vendors: 0, underwriting: 0 });
    expect(r.net).toBeLessThan(-62000);
    expect(r.net).toBeGreaterThan(-63000);
  });

  it("break-even with full funding needs 654 paid registrations, the committee goal", () => {
    const b = breakEven(BASELINE);
    expect(b.kind).toBe("count");
    if (b.kind === "count") {
      expect(b.paid).toBe(654);
      expect(b.paid).toBe(ATTENDANCE_GOALS.breakEven);
    }
  });

  it("$5,000 of underwriting does not lift break-even below the 200 slider minimum", () => {
    const n = paidNeededFor({ ...BASELINE, underwriting: 5000 });
    expect(n).not.toBeNull();
    expect(n!).toBeGreaterThan(TBAR_CONFIG.limits.minPaid);
  });

  it("is covered with zero paid registrations when underwriting is large", () => {
    expect(breakEven({ ...BASELINE, underwriting: 40000, inKindOffset: 20000 }).kind).toBe("zero");
  });

  it("flags break-even above sales capacity", () => {
    const b = breakEven({ ...BASELINE, corporate: 0, diamond: 0, vendors: 0, salesCapacity: 1000 });
    expect(b.kind).toBe("aboveCapacity");
  });

  it("suggests $65,000 at 1,000 paid and $75,000 at 1,500", () => {
    expect(suggestedCapFor(800)).toBeNull();
    expect(suggestedCapFor(1000)).toBe(65000);
    expect(suggestedCapFor(1500)).toBe(75000);
  });

  it("in-kind support only offsets shared costs", () => {
    const r = computeTbar({ ...BASELINE, inKindOffset: 5000 });
    expect(r.revenue.total).toBe(143696);
    expect(r.expenses.shared).toBe(50000);
  });

  it("simulation is reproducible with the same seed and runs 1,000 trials", () => {
    const a = simulate(BASELINE, SIM_DEFAULTS);
    const b = simulate(BASELINE, SIM_DEFAULTS);
    expect(a.median).toBe(b.median);
    expect(a.histogram.reduce((s, h) => s + h.count, 0)).toBe(1000);
  });

  it("simulation: received Corporate cash is fixed, so more received means better odds", () => {
    const none = simulate(BASELINE, { ...SIM_DEFAULTS, corporateReceived: 0 });
    const all = simulate(BASELINE, { ...SIM_DEFAULTS, corporateReceived: 14 });
    expect(all.p10).toBeGreaterThan(none.p10);
  });
});

describe("T-BAR payment plans and surplus sharing", () => {
  it("All Access $228.00 early bird splits into 6 monthly payments of $38.00", () => {
    expect(installments(TBAR_CONFIG.prices.allAccess.early, 6)).toEqual([38, 38, 38, 38, 38, 38]);
  });
  it("Corporate $2,228 is 4 quarterly payments of $557; Diamond $20,280 is 4 of $5,070", () => {
    expect(installments(TBAR_CONFIG.prices.corporate, 4)).toEqual([557, 557, 557, 557]);
    expect(installments(TBAR_CONFIG.prices.diamond, 4)).toEqual([5070, 5070, 5070, 5070]);
  });
  it("a $12,762.22 surplus splits 50/50: $6,381.11 scholarship, $6,381.11 reserve", () => {
    const s = surplusSplit(12762.22);
    expect(s.scholarship).toBe(6381.11);
    expect(s.reserve).toBe(6381.11);
  });
  it("the 600 baseline is short, so nothing goes to the scholarship", () => {
    const s = surplusSplit(computeTbar(presetInputs("baseline600")).net);
    expect(s.scholarship).toBe(0);
    expect(s.reserve).toBe(0);
    expect(s.loss).toBe(2593.38);
  });
  it("a loss sends nothing to the scholarship", () => {
    const s = surplusSplit(-4137);
    expect(s.scholarship).toBe(0);
    expect(s.loss).toBe(4137);
  });
  it("each added installment costs the $0.30 card fee", () => {
    // 240 All Access buyers all on the plan: 240 x 5 extra payments; 16 sponsors x 3 extra payments.
    expect(installmentFees(BASELINE, 1)).toBe(r2((240 * 5 + 16 * 3) * 0.3));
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
  it("800 registered is $6,951.74 ahead with the tailgate spaces counted", async () => {
    const { attendanceScenarios } = await import("./tbarFinance");
    expect(computeTbar(attendanceScenarios()[1].inputs).net).toBe(6951.74);
  });
  it("1,200 registered uses 1,200 paid and the $65,000 shared cost allowance", async () => {
    const { attendanceScenarios } = await import("./tbarFinance");
    const s = attendanceScenarios()[2].inputs;
    expect(s.paid).toBe(1200);
    expect(s.sharedCap).toBe(65000);
  });
});

describe("No-show and missed payment plan", () => {
  it("600 baseline, half on the plan: 240 All Access, guarantee 216, 6 missed plans cost $445.20 net", async () => {
    const { riskPlan } = await import("./tbarFinance");
    const r = riskPlan(presetInputs("baseline600"), 0.5);
    expect(r.allAccessBuyers).toBe(240);
    expect(r.guaranteeCount).toBe(216);
    expect(r.planBuyers).toBe(120);
    expect(r.expectedDefaults).toBe(6);
    expect(r.revenueLost).toBe(1195.2);
    expect(r.costsAvoided).toBe(750);
    expect(r.netLoss).toBe(445.2);
  });
  it("all money is due July 26, 2028, 30 days before T-BAR", () => {
    expect(TBAR_CONFIG.riskPlan.finalDeadline).toBe("2028-07-26");
  });
});

describe("Gold and Platinum sponsor tiers", () => {
  it("one Gold adds $5,228 and one Platinum adds $10,228 in sponsor revenue", () => {
    const r = computeTbar({ ...BASELINE, gold: 1, platinum: 1 });
    expect(r.revenue.gold).toBe(5228);
    expect(r.revenue.platinum).toBe(10228);
    expect(r.revenue.total).toBe(143696 + 15456);
  });

  it("each tier adds its All Access passes (Gold 4, Platinum 6)", () => {
    expect(computeTbar({ ...BASELINE, gold: 1 }).sponsorPasses).toBe(48 + 4);
    expect(computeTbar({ ...BASELINE, platinum: 1 }).sponsorPasses).toBe(48 + 6);
  });

  it("two Platinum sponsors net about the same as one Diamond", () => {
    const base = computeTbar(BASELINE).net;
    const twoPlat = computeTbar({ ...BASELINE, platinum: 2 }).net - base;
    const oneDiamond = computeTbar({ ...BASELINE, diamond: 3 }).net - base;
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
  it("uses the prices the committee set", () => {
    expect(TBAR_CONFIG.prices.basic).toEqual({ early: 28.8, regular: 48.8, onsite: 68.8 });
    expect(TBAR_CONFIG.prices.allAccess).toEqual({ early: 228, regular: 300.8, onsite: 350.8 });
  });

  it("the proposal floor is every ticket at early bird", () => {
    const r = computeTbar(BASELINE);
    expect(r.windows.map((w) => w.label)).toEqual(["Early bird", "Regular", "At the door"]);
    expect(r.windows[0].basicCount + r.windows[0].allAccessCount).toBe(600);
    expect(r.windows[1].money).toBe(0);
    expect(r.windows[2].money).toBe(0);
    expect(r.revenue.basic).toBeCloseTo(360 * 28.8, 2);
    expect(r.revenue.allAccess).toBe(240 * 228);
  });

  it("a mixed sales curve raises ticket money and the three windows add back to paid", () => {
    const mixed = computeTbar({ ...BASELINE, earlyShare: 0.5, onsiteShare: 0.15 });
    const flat = computeTbar(BASELINE);
    const tickets = mixed.windows.reduce((a, w) => a + w.basicCount + w.allAccessCount, 0);
    expect(tickets).toBe(600);
    expect(mixed.windows[1].basicCount + mixed.windows[1].allAccessCount).toBe(126 + 84);
    expect(mixed.revenue.basic + mixed.revenue.allAccess).toBeGreaterThan(flat.revenue.basic + flat.revenue.allAccess);
    expect(mixed.windows[2].money).toBeCloseTo(54 * 68.8 + 36 * 350.8, 2);
  });

  it("an over-100% door share cannot create tickets", () => {
    const r = computeTbar({ ...BASELINE, earlyShare: 0.9, onsiteShare: 0.5 });
    expect(r.windows.reduce((a, w) => a + w.basicCount + w.allAccessCount, 0)).toBe(600);
    expect(r.windows[1].basicCount + r.windows[1].allAccessCount).toBe(0);
    expect(r.windows[2].basicCount + r.windows[2].allAccessCount).toBe(36 + 24);
  });

  it("a missed payment plan loses the early bird upgrade, $199.20 per buyer", () => {
    const r = riskPlan(presetInputs("baseline600"), 0.5);
    expect(r.revenueLost).toBe(1195.2);
  });
});

describe("Ticket sales windows", () => {
  it("early bird ends Dec 31, 2027; regular runs Jan 1 to Jul 25, 2028; door price starts Jul 26, 2028", () => {
    const w = TBAR_CONFIG.salesWindows;
    expect([w.early.to, w.regular.from, w.regular.to, w.onsite.from]).toEqual(["2027-12-31", "2028-01-01", "2028-07-25", "2028-07-26"]);
  });
  it("door pricing starts on the July 26, 2028 funds-due deadline", () => {
    expect(TBAR_CONFIG.salesWindows.onsite.from).toBe(TBAR_CONFIG.riskPlan.finalDeadline);
  });
});

describe("Sponsor prices", () => {
  it("Corporate $2,228, Gold $5,228, Platinum $10,228, Diamond $20,280", () => {
    const p = TBAR_CONFIG.prices;
    expect([p.corporate, p.gold, p.platinum, p.diamond]).toEqual([2228, 5228, 10228, 20280]);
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
    const full = computeTbar(BASELINE);
    const alt = computeTbar({ ...BASELINE, tailgateSpace: TBAR_CONFIG.costs.tailgateAlternative });
    expect(alt.net - full.net).toBeCloseTo(22000, 2);
  });
  it("food trucks pay $350 early bird and $450 regular; tents $250 and $325", () => {
    const base = { ...BASELINE, vendors: 0, merchTents: 0 };
    expect(computeTbar({ ...base, foodTrucks: 2, vendorEarlyShare: 1 }).revenue.vendors).toBe(700);
    expect(computeTbar({ ...base, foodTrucks: 2, vendorEarlyShare: 0 }).revenue.vendors).toBe(900);
    expect(computeTbar({ ...base, merchTents: 2, vendorEarlyShare: 0.5 }).revenue.vendors).toBe(575);
  });
  it("Bobcat-owned booths stay $202.80 and every booth carries the setup cost", () => {
    const r = computeTbar({ ...BASELINE, vendors: 1, foodTrucks: 1, merchTents: 1 });
    expect(r.expenses.boothServices).toBe(3 * TBAR_CONFIG.costs.booth);
    expect(computeTbar({ ...BASELINE, vendors: 1, foodTrucks: 0, merchTents: 0 }).revenue.vendors).toBeCloseTo(202.8, 2);
  });
});

describe("All Access value", () => {
  it("separate prices for the same items add to $285.76", () => {
    expect(allAccessValue().separate).toBe(285.76);
  });
  it("early bird All Access saves $57.76 against buying separately", () => {
    expect(allAccessValue().windows.find((w) => w.window === "early")!.savings).toBe(57.76);
  });
  it("regular All Access has no savings at today's separate prices", () => {
    expect(allAccessValue().windows.find((w) => w.window === "regular")!.savings).toBeLessThan(0);
  });
});
