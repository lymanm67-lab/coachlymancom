import { describe, expect, it } from "vitest";
import {
  allAccessValue, resultSplit, ATTENDANCE_GOALS, BASELINE, PRESETS, SIM_DEFAULTS, attendanceScenarios, noBigSponsorInputs, scholarshipGoalCounts, breakEven, computeTbar, installmentFees, installments, paidNeededFor, planMonths, presetInputs, riskPlan, simulate, suggestedCapFor, surplusSplit, TBAR_CONFIG, vipValueBreakdown,
} from "./tbarFinance";

/** Ticket mechanics are checked without VIP passes; VIP has its own checks. */
const NOVIP = { ...BASELINE, vip: 0 };

describe("T-BAR budget model (revised proposal figures)", () => {
  it("600 Baseline with 25 VIP passes, every ticket at early bird: $151,718.00 revenue, $151,367.54 expenses, $350.46 ahead", () => {
    const r = computeTbar(presetInputs("baseline600"));
    expect(r.revenue.total).toBe(151718);
    expect(r.expenses.total).toBe(151367.54);
    expect(r.net).toBe(350.46);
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

  it("800 registered: $9,181.66 ahead at the same $55,000 cap plus $25,000 tailgate spaces", () => {
    const s = attendanceScenarios().find((x) => x.key === "paid800");
    expect(s).toBeDefined();
    expect(s?.inputs.sharedCap).toBe(55000);
    expect(s?.inputs.tailgateSpace).toBe(25000);
    expect(computeTbar(s!.inputs).net).toBe(9181.66);
  });

  it("592 Break-even Goal breaks even with everyone at early bird", () => {
    const r = computeTbar(presetInputs("breakEvenGoal"));
    expect(r.paid).toBe(592);
    expect(r.net).toBe(6.57);
    expect(computeTbar({ ...presetInputs("breakEvenGoal"), paid: 591 }).net).toBeLessThan(0);
  });

  it("1,000 Scholarship Goal: about $32,176 surplus, $18,587.77 to the Urban Scholarship ($2,500 from VIP), $8,043.89 OHIO Match", () => {
    const s = resultSplit(computeTbar(presetInputs("scholarship1000")));
    expect(s.net).toBe(32175.54);
    expect(s.scholarship).toBe(18587.77);
    expect(s.ohioMatch).toBe(8043.89);
  });

  it("1,000 paid meets the $10,000 scholarship goal at the typical mix", () => {
    const s = surplusSplit(computeTbar(presetInputs("scholarship1000")).net);
    expect(s.scholarship).toBeGreaterThanOrEqual(10000);
  });

  it("No Diamond or Platinum: break even 1,027, $5,000 gift at 1,117, $10,000 gift at 1,297", () => {
    const i = noBigSponsorInputs();
    expect([i.corporate, i.gold, i.platinum, i.diamond]).toEqual([14, 0, 0, 0]);
    expect(scholarshipGoalCounts(i)).toEqual({ breakEven: 1027, gift5k: 1117, gift10k: 1297 });
    expect(presetInputs("noBigSponsors").paid).toBe(1027);
  });

  it("one Diamond lost with avoidable costs removed is about a $16,549 deficit", () => {
    expect(computeTbar(presetInputs("diamondLost")).net).toBeCloseTo(-16548.84, 0);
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

  it("sponsor passes are not ticket revenue", () => {
    const r = computeTbar(NOVIP);
    expect(r.sponsorPasses).toBe(48);
    expect(r.revenue.allAccess).toBeCloseTo(240 * 218.8, 2);
  });

  it("works at the 200 and 1,500 registration limits", () => {
    expect(computeTbar({ ...NOVIP, paid: 200 }).net).toBeLessThan(0);
    const big = computeTbar({ ...NOVIP, paid: 1500 });
    expect(big.showOverCapacity).toBe(true);
    expect(big.showGuestsAdded).toBe(0);
  });

  it("zero sponsors and zero underwriting lose about $64,800 at 600", () => {
    const r = computeTbar({ ...NOVIP, corporate: 0, diamond: 0, vendors: 0, underwriting: 0 });
    expect(r.net).toBeLessThan(-64000);
    expect(r.net).toBeGreaterThan(-65500);
  });

  it("break-even with full funding and 25 VIP passes needs 592 paid registrations, the committee goal", () => {
    const b = breakEven(BASELINE);
    expect(b.kind).toBe("count");
    if (b.kind === "count") {
      expect(b.paid).toBe(592);
      expect(b.paid).toBe(ATTENDANCE_GOALS.breakEven);
    }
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

  it("in-kind support only offsets shared costs", () => {
    const r = computeTbar({ ...NOVIP, inKindOffset: 5000 });
    expect(r.revenue.total).toBe(141488);
    expect(r.expenses.shared).toBe(50000);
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
  it("All Access $218.80 early bird splits into 6 monthly payments, the last one rounding up", () => {
    expect(installments(TBAR_CONFIG.prices.allAccess.early, 6)).toEqual([36.46, 36.46, 36.46, 36.46, 36.46, 36.5]);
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
  it("the 600 baseline with 25 VIP passes is just ahead: $2,675.23 to the scholarship ($2,500 from VIP), $87.62 OHIO Match", () => {
    const s = resultSplit(computeTbar(presetInputs("baseline600")));
    expect(s.scholarship).toBe(2675.23);
    expect(s.ohioMatch).toBe(87.62);
    expect(s.loss).toBe(0);
  });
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
  it("800 registered is $9,181.66 ahead with the tailgate spaces counted", async () => {
    const { attendanceScenarios } = await import("./tbarFinance");
    expect(computeTbar(attendanceScenarios()[1].inputs).net).toBe(9181.66);
  });
  it("1,200 registered uses 1,200 paid and the $65,000 shared cost allowance", async () => {
    const { attendanceScenarios } = await import("./tbarFinance");
    const s = attendanceScenarios()[2].inputs;
    expect(s.paid).toBe(1200);
    expect(s.sharedCap).toBe(65000);
  });
});

describe("No-show and missed payment plan", () => {
  it("600 baseline, half on the plan: 240 All Access, guarantee 216, 6 missed plans cost $390 net", async () => {
    const { riskPlan } = await import("./tbarFinance");
    const r = riskPlan(presetInputs("baseline600"), 0.5);
    expect(r.allAccessBuyers).toBe(240);
    expect(r.guaranteeCount).toBe(216);
    expect(r.planBuyers).toBe(120);
    expect(r.expectedDefaults).toBe(6);
    expect(r.revenueLost).toBe(1140);
    expect(r.costsAvoided).toBe(750);
    expect(r.netLoss).toBe(390);
  });
  it("all money is due July 26, 2028, 30 days before T-BAR", () => {
    expect(TBAR_CONFIG.riskPlan.finalDeadline).toBe("2028-07-26");
  });
});

describe("Gold and Platinum sponsor tiers", () => {
  it("one Gold adds $5,228 and one Platinum adds $10,228 in sponsor revenue", () => {
    const r = computeTbar({ ...NOVIP, gold: 1, platinum: 1 });
    expect(r.revenue.gold).toBe(5228);
    expect(r.revenue.platinum).toBe(10228);
    expect(r.revenue.total).toBe(141488 + 15456);
  });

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
  it("uses the prices the committee set", () => {
    expect(TBAR_CONFIG.prices.basic).toEqual({ early: 28.8, regular: 48.8, onsite: 68.8 });
    expect(TBAR_CONFIG.prices.allAccess).toEqual({ early: 218.8, regular: 290.8, onsite: 340.8 });
  });

  it("the proposal floor is every ticket at early bird", () => {
    const r = computeTbar(NOVIP);
    expect(r.windows.map((w) => w.label)).toEqual(["Early bird", "Regular", "At the door"]);
    expect(r.windows[0].basicCount + r.windows[0].allAccessCount).toBe(600);
    expect(r.windows[1].money).toBe(0);
    expect(r.windows[2].money).toBe(0);
    expect(r.revenue.basic).toBeCloseTo(360 * 28.8, 2);
    expect(r.revenue.allAccess).toBe(240 * 218.8);
  });

  it("a mixed sales curve raises ticket money and the three windows add back to paid", () => {
    const mixed = computeTbar({ ...NOVIP, earlyShare: 0.5, onsiteShare: 0.15 });
    const flat = computeTbar(NOVIP);
    const tickets = mixed.windows.reduce((a, w) => a + w.basicCount + w.allAccessCount, 0);
    expect(tickets).toBe(600);
    expect(mixed.windows[1].basicCount + mixed.windows[1].allAccessCount).toBe(126 + 84);
    expect(mixed.revenue.basic + mixed.revenue.allAccess).toBeGreaterThan(flat.revenue.basic + flat.revenue.allAccess);
    expect(mixed.windows[2].money).toBeCloseTo(54 * 68.8 + 36 * 340.8, 2);
  });

  it("an over-100% door share cannot create tickets", () => {
    const r = computeTbar({ ...NOVIP, earlyShare: 0.9, onsiteShare: 0.5 });
    expect(r.windows.reduce((a, w) => a + w.basicCount + w.allAccessCount, 0)).toBe(600);
    expect(r.windows[1].basicCount + r.windows[1].allAccessCount).toBe(0);
    expect(r.windows[2].basicCount + r.windows[2].allAccessCount).toBe(36 + 24);
  });

  it("a missed payment plan loses the early bird upgrade, $190 per buyer", () => {
    const r = riskPlan(presetInputs("baseline600"), 0.5);
    expect(r.revenueLost).toBe(1140);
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

describe("All Access value (Mix B)", () => {
  const w = (k: "early" | "regular" | "onsite") => allAccessValue().windows.find((x) => x.window === k)!;
  it("early bird All Access $218.80 saves 37.5% against $350.08 bought separately", () => {
    expect(w("early").separate).toBe(350.08);
    expect(w("early").savingsPct).toBeCloseTo(0.375, 4);
  });
  it("regular All Access $290.80 saves 37.5% against $465.28 bought separately", () => {
    expect(w("regular").separate).toBe(465.28);
    expect(w("regular").savingsPct).toBeCloseTo(0.375, 4);
  });
  it("at-the-door All Access $340.80 saves 37.5% against $545.28 bought separately", () => {
    expect(w("onsite").separate).toBe(545.28);
    expect(w("onsite").savingsPct).toBeCloseTo(0.375, 4);
  });
  it("every window saves between 35% and 40%", () => {
    for (const x of allAccessValue().windows) {
      expect(x.savingsPct).toBeGreaterThanOrEqual(0.35);
      expect(x.savingsPct).toBeLessThanOrEqual(0.4);
    }
  });
  it("the break-even goal is 592 paid", () => {
    expect(ATTENDANCE_GOALS.breakEven).toBe(592);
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
  it("25 VIP passes add about $5,086 to the budget, after $2,500 goes to the scholarship", () => {
    const gain = computeTbar(BASELINE).net - computeTbar(NOVIP).net;
    expect(gain).toBeCloseTo(5085.6, 1);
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
  it("leaves about $152 of premium seating and tailgate value over the $85 extras", () => {
    expect(v.extras).toBe(85);
    expect(v.premium).toBeCloseTo(152.2, 2);
  });
  it("costs $337.20 more than regular and $409.20 more than early bird All Access", () => {
    expect(v.overRegular).toBeCloseTo(337.2, 2);
    expect(v.overEarly).toBeCloseTo(409.2, 2);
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
