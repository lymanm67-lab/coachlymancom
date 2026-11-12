/**
 * T-BAR 2028 budget model. One engine for the live dashboard, presets,
 * break-even search, stress tests and the scenario simulation.
 *
 * Starting values mirror the revised proposal (Oct 28, 2026): 600 paid
 * registrations, 60/40 Basic/All Access, 14 Corporate and 2 Diamond sponsors,
 * 20 vendor booths and seven $400 affiliate gifts give $138,016 receipts when
 * every ticket is bought at early bird.
 * The proposal's $55,000 shared cost cap excludes the roughly $25,000 tailgate
 * party spaces, so those are modeled as a separate line on top of the cap.
 */

/** Every price, fee, cost and default lives here. */
export const TBAR_CONFIG = {
  /** Ticket prices by purchase window. Sponsors, vendors and affiliates keep one price. */
  prices: {
    // Nov 12, 2026 prices (src/lib/tbar2028.ts): one price through June 30, 2028, the higher price from July 1.
    // "basic" is General Admission; this model has no separate Student ticket.
    basic: { early: 48, regular: 68, onsite: 68 },
    allAccess: { early: 228, regular: 298, onsite: 298 },
    /** VIP Pass: All Access plus VIP extras, one price all year, limited quantity. */
    vip: 628,
    corporate: 2028, gold: 5828, platinum: 10280, diamond: 20280,
    /** Bobcat-owned business booth: one price all year. */
    vendor: 202.8,
    /** Suggested vendor fees (planning proposal): early bird through Dec 31, 2027, regular after. */
    foodTruck: { early: 350, regular: 450 },
    merchTent: { early: 250, regular: 325 },
    /**
     * Prices if each All Access item is bought on its own, by sales window (Mix B, Nov 7 2026): set so
     * All Access saves 37.5% in every window. Basic uses its real ticket price.
     */
    alaCarte: [
      { item: "Basic registration", early: 28.8, regular: 48.8, onsite: 68.8 },
      { item: "Urban Scholars Gala", early: 125.37, regular: 162.54, onsite: 185.94 },
      { item: "Two tailgate meal packages", early: 63.22, regular: 81.95, onsite: 93.75 },
      { item: "Step show", early: 37.86, regular: 49.08, onsite: 56.15 },
      { item: "Designated entertainment", early: 31.61, regular: 40.97, onsite: 46.88 },
      { item: "Sunday breakfast", early: 31.61, regular: 40.97, onsite: 46.88 },
      { item: "Commemorative shirt", early: 31.61, regular: 40.97, onsite: 46.88 },
    ],
  },
  /** When each ticket price is on sale. At-the-door pricing starts the day all money is due. */
  /** Staggered launch: VIP first, then All Access, then Basic. Early bird pricing runs from each opening day. */
  salesStarts: {
    vip: { from: "2027-03-01", label: "March 1, 2027" },
    allAccess: { from: "2027-07-01", label: "July 1, 2027" },
    basic: { from: "2027-09-01", label: "September 1, 2027" }, // General and Student
  },
  salesWindows: {
    early: { from: "2027-03-01", to: "2028-06-30", label: "Opening day to Jun 30, 2028" },
    regular: { from: "2028-07-01", to: "2028-08-27", label: "Jul 1, 2028 on" },
    onsite: { from: "2028-07-01", to: "2028-08-27", label: "At the door (same as Jul 1 price)" },
  },
  costs: {
    basic: 5,
    allAccess: 130,
    /** Planning estimate for VIP extras on top of the All Access package (keepsake, reception, seating, photo). */
    vipExtras: 85,
    corporatePasses: 2,
    goldPasses: 4, // planning assumption until the committee sets Gold benefits
    platinumPasses: 6, // planning assumption until the committee sets Platinum benefits
    diamondPasses: 10,
    corporateFulfillment: 150,
    goldFulfillment: 350,
    platinumFulfillment: 600,
    diamondFulfillment: 1250,
    booth: 75,
    studentVolunteer: 2500,
    contingencyRate: 0.1,
    /** Campus tailgate party spaces, negotiated separately and extra to the shared cost cap. */
    tailgateSpace: 25000,
    /** Fallback if the tailgate party spaces fall through: a lower-cost campus area (planning estimate). */
    tailgateAlternative: 5000,
  },
  show: { capacity: 1000, extraGuestCost: 3 },
  /** VIP passes on offer, and how many the planning scenarios assume will sell. */
  vip: { limit: 50, planned: 25, scholarshipPerPass: 100 },
  /** Fee treatment by payment method. Underwriting arrives by transfer. */
  processing: { card: { rate: 0.03, perTransaction: 0.3 }, checkOrTransfer: { rate: 0, perTransaction: 0 } },
  affiliates: { count: 7, gift: 400 },
  limits: { minPaid: 200, maxPaid: 1500, planningFloor: 600, target: 800, searchMax: 10000 },
  sliders: {
    corporateMax: 20,
    goldMax: 12,
    platinumMax: 8,
    diamondMax: 4,
    underwritingMax: 40000,
    sharedMin: 45000,
    sharedMax: 85000,
  },
  baseSharedCap: 55000,
  /**
   * Proposed payment plans (pending the OU registration platform) and how a surplus is shared.
   * All Access may be paid monthly; sponsors pay quarterly on the dates below; vendors and affiliates pay in full.
   */
  paymentPlans: {
    registrationMonths: 6,
    registrationOpens: "2027-07",
    lastPlanStart: "2028-01",
    sponsorDueDates: ["2027-09-01", "2027-12-01", "2028-03-01", "2028-06-01"],
    /** Optional 18-month sponsor plan: monthly Feb 2027 to Jul 2028, or quarterly Feb 2027 to May 2028. */
    longPlan: {
      months: 18,
      firstMonth: "2027-02",
      quarterlyDates: ["2027-02-01", "2027-05-01", "2027-08-01", "2027-11-01", "2028-02-01", "2028-05-01"],
    },
    /** Longest sponsor plan that still finishes before all money is due: monthly Jan 2027 to Jul 2028, starting with the January Save the Date. */
    extendedPlan: { months: 19, firstMonth: "2027-01" },
    /** Fixed goals (Nov 12, 2026): $20,000 scholarship support (VIP set-aside included) first, then $10,000 for the next T-BAR. */
    scholarshipGoal: 20000,
    nextReserve: 10000,
    ohioMatchRate: 0.5, // OHIO Match adds 50 cents per eligible scholarship dollar
  },
  /** Proposed no-show and missed payment plan (planning assumptions until the committee approves). */
  riskPlan: {
    noShowRate: 0.1, // meal and venue guarantees are set at 90% of All Access registrations
    defaultRate: 0.05, // share of payment plan buyers expected to stop paying
    avgPaidShareAtDefault: 0.5, // a buyer who stops paying has, on average, paid half the ticket
    finalDeadline: "2028-07-26", // all money due 30 days before T-BAR
    transferDeadline: "2028-08-11", // registrations can be transferred until two weeks before
  },
  /** Proposal's suggested shared cost allowances as attendance grows. */
  suggestedCaps: [
    { from: 1500, cap: 75000 },
    { from: 1000, cap: 65000 },
  ],
};

const C = TBAR_CONFIG;

export type TbarInputs = {
  paid: number;
  allAccessShare: number; // 0..1
  vip: number; // VIP passes sold, counted inside paid and taken from All Access buyers
  earlyShare: number; // share of tickets bought at early bird
  onsiteShare: number; // share bought at the door; regular is what is left
  corporate: number;
  gold: number; // Gold sponsors (price in TBAR_CONFIG)
  platinum: number; // Platinum sponsors (price in TBAR_CONFIG)
  diamond: number;
  vendors: number; // Bobcat-owned business booths
  foodTrucks: number;
  merchTents: number;
  vendorEarlyShare: number; // share of food trucks and tents that book at the early bird fee
  affiliateGifts: number; // how many of the seven affiliates give
  affiliateGift: number; // dollars per gift
  underwriting: number; // unrestricted university / OUAA cash
  inKindOffset: number; // campus space or services that replace a budgeted shared cost
  sharedCap: number;
  tailgateSpace: number; // campus tailgate party spaces, extra to the shared cost cap
  allAccessCost: number;
  basicCost: number;
  studentVolunteer: number;
  cardShare: number; // share of receipts and transactions paid by card (rest by check or transfer)
  committedLostSponsorCosts: number; // sponsor costs already signed for sponsors who later drop out
  salesCapacity: number; // most paid registrations that can actually be sold
};

export const BASELINE: TbarInputs = {
  paid: 600,
  allAccessShare: 0.4,
  vip: C.vip.planned,
  // The proposal priced every ticket at early bird, so that is the floor this model starts from.
  earlyShare: 1,
  onsiteShare: 0,
  corporate: 14,
  gold: 0,
  platinum: 0,
  diamond: 2,
  vendors: 20,
  foodTrucks: 0,
  merchTents: 0,
  vendorEarlyShare: 0.5,
  affiliateGifts: C.affiliates.count,
  affiliateGift: C.affiliates.gift,
  underwriting: 0,
  inKindOffset: 0,
  sharedCap: C.baseSharedCap,
  tailgateSpace: C.costs.tailgateSpace,
  allAccessCost: C.costs.allAccess,
  basicCost: C.costs.basic,
  studentVolunteer: C.costs.studentVolunteer,
  cardShare: 1,
  committedLostSponsorCosts: 0,
  salesCapacity: C.limits.maxPaid,
};

/** Suggested shared cost cap for a paid registration count (null when the base cap applies). */
export function suggestedCapFor(paid: number): number | null {
  const hit = C.suggestedCaps.find((s) => paid >= s.from);
  return hit ? hit.cap : null;
}

/** Whole-ticket split across the three purchase windows. Never negative, always adds back to `total`. */
export function splitWindows(total: number, earlyShare: number, onsiteShare: number) {
  const t = Math.max(0, Math.round(total));
  const e = Math.min(1, Math.max(0, earlyShare));
  const o = Math.min(1 - e, Math.max(0, onsiteShare));
  const early = Math.round(t * e);
  const onsite = Math.min(t - early, Math.round(t * o));
  return { early, onsite, regular: t - early - onsite };
}

/** One purchase window: its two prices, how many tickets land there and the money they bring. */
export type PriceWindow = {
  key: "early" | "regular" | "onsite";
  label: string;
  /** Plain-language on-sale dates, from TBAR_CONFIG.salesWindows. */
  dates: string;
  basicPrice: number;
  allAccessPrice: number;
  basicCount: number;
  allAccessCount: number;
  basicMoney: number;
  allAccessMoney: number;
  money: number;
};

/** Illustrative reduced scope, until the committee approves a real one. */
export type ScopeCut = { label: string; amount: number; kind: "shared" | "allAccess" };
export const REDUCED_SCOPE_CUTS: ScopeCut[] = [
  { label: "Talent, entertainment and step show", amount: 3000, kind: "shared" },
  { label: "AV, staging and technical", amount: 2000, kind: "shared" },
  { label: "Venue setup and cleanup", amount: 1500, kind: "shared" },
  { label: "Transport", amount: 1500, kind: "shared" },
  { label: "All Access package (simpler shirt and breakfast), per package", amount: 10, kind: "allAccess" },
];

export function applyScopeCuts(i: TbarInputs, cuts: ScopeCut[]): TbarInputs {
  const shared = cuts.filter((c) => c.kind === "shared").reduce((a, c) => a + c.amount, 0);
  const aa = cuts.filter((c) => c.kind === "allAccess").reduce((a, c) => a + c.amount, 0);
  return { ...i, sharedCap: Math.max(0, i.sharedCap - shared), allAccessCost: Math.max(0, i.allAccessCost - aa) };
}

export type PresetKey = "baseline600" | "breakEvenGoal" | "scholarship1000" | "noBigSponsors" | "diamondLost" | "reducedScope";
/** Committee attendance goals: break even at early bird prices, and the paid count aimed at the scholarship goal. */
export const ATTENDANCE_GOALS = { breakEven: 494, scholarship: 1000, scholarshipGift: 20000 } as const;
/** Typical buying mix used for the scholarship goal: 70% early bird, 20% regular, 10% at the door. */
export const TYPICAL_MIX = { earlyShare: 0.7, onsiteShare: 0.1 } as const;
export const PRESETS: { key: PresetKey; label: string; note: string }[] = [
  { key: "baseline600", label: "600 Baseline", note: "The planning starting point: 600 paid (25 of them VIP), 14 Corporate and 2 Diamond sponsors, $55,000 in shared costs." },
  { key: "breakEvenGoal", label: `${ATTENDANCE_GOALS.breakEven} Break-even Goal`, note: `The smallest crowd that pays for itself: ${ATTENDANCE_GOALS.breakEven} paid, everyone buying at early bird prices.` },
  { key: "scholarship1000", label: "1,000 Guests: Starting Scenario", note: "The Nov 12, 2026 starting scenario: 50 VIP, 300 All Access, 602 General and Student, plus 48 sponsor passes from 10 Corporate, 3 Gold, 1 Platinum and 1 Diamond. Students are priced as General here; the budget dashboard has the exact starting budget." },
  { key: "noBigSponsors", label: "No Diamond or Platinum", note: "The worst-case funding: no Diamond, Platinum or Gold sponsors, only 14 Corporate, so it loads the crowd needed to break even." },
  { key: "diamondLost", label: "One Diamond Sponsor Lost", note: "The risk case: one Diamond sponsor drops out, and the costs that go away with it are removed." },
  { key: "reducedScope", label: "Reduced Scope", note: "The cheaper version: $8,000 cut from talent and the step show, staging, setup and transport, plus a simpler All Access package." },
];

/** No Diamond, Platinum or Gold sponsors: only the baseline Corporate sponsors, typical buying mix. */
export function noBigSponsorInputs(): TbarInputs {
  return { ...BASELINE, diamond: 0, platinum: 0, gold: 0, ...TYPICAL_MIX };
}

/** Paid counts needed to break even, to fund the $20,000 scholarship goal, and to fund it plus the $10,000 next-T-BAR reserve. */
export function scholarshipGoalCounts(i: TbarInputs) {
  const vipGift = Math.min(C.vip.limit, Math.max(0, Math.round(i.vip ?? 0))) * C.vip.scholarshipPerPass;
  const fromSurplus = Math.max(0, C.paymentPlans.scholarshipGoal - vipGift);
  return {
    breakEven: paidNeededFor(i, 0),
    scholarshipGoal: paidNeededFor(i, fromSurplus),
    bothGoals: paidNeededFor(i, fromSurplus + C.paymentPlans.nextReserve),
  };
}

export function presetInputs(key: PresetKey, cuts: ScopeCut[] = REDUCED_SCOPE_CUTS): TbarInputs {
  switch (key) {
    case "baseline600": return { ...BASELINE };
    case "breakEvenGoal": return { ...BASELINE, paid: ATTENDANCE_GOALS.breakEven };
    case "scholarship1000": return { ...BASELINE, paid: 952, allAccessShare: 350 / 952, vip: 50, earlyShare: 1, onsiteShare: 0, corporate: 10, gold: 3, platinum: 1, diamond: 1, vendors: 20 };
    case "noBigSponsors": {
      const i = noBigSponsorInputs();
      return { ...i, paid: paidNeededFor(i, 0) ?? i.paid };
    }
    case "diamondLost": return { ...BASELINE, diamond: BASELINE.diamond - 1 };
    case "reducedScope": return applyScopeCuts({ ...BASELINE }, cuts);
  }
}

export type TbarResult = {
  paid: number;
  basic: number;
  allAccess: number;
  vip: number;
  /** Dollars from VIP Passes set aside for the Urban Scholarship, before any surplus split. */
  vipScholarship: number;
  sponsorPasses: number;
  showGuestsAdded: number;
  showOverCapacity: boolean;
  windows: PriceWindow[];
  revenue: { basic: number; allAccess: number; vip: number; corporate: number; gold: number; platinum: number; diamond: number; vendors: number; affiliates: number; underwriting: number; total: number };
  expenses: {
    shared: number; tailgateSpace: number; allAccessPackages: number; vipPackages: number; vipScholarship: number; basicSupplies: number; sponsorFulfillment: number; boothServices: number;
    showExtras: number; studentVolunteer: number; committedLostSponsors: number; contingency: number; processing: number; total: number;
  };
  net: number;
  margin: number;
  sponsorShare: number;
  ticketShare: number;
};

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Every booth at the event: Bobcat-owned businesses, food trucks and merchandise tents. */
export function vendorCount(i: Pick<TbarInputs, "vendors" | "foodTrucks" | "merchTents">) {
  return Math.max(0, Math.round(i.vendors)) + Math.max(0, Math.round(i.foodTrucks ?? 0)) + Math.max(0, Math.round(i.merchTents ?? 0));
}

/** Vendor fees: Bobcat-owned booths at one price; food trucks and tents split between early bird and regular fees. */
export function vendorFees(i: Pick<TbarInputs, "vendors" | "foodTrucks" | "merchTents" | "vendorEarlyShare">) {
  const P = C.prices;
  const e = Math.min(1, Math.max(0, i.vendorEarlyShare ?? 0.5));
  const tier = (n: number, price: { early: number; regular: number }) => {
    const t = Math.max(0, Math.round(n ?? 0));
    const early = Math.round(t * e);
    return early * price.early + (t - early) * price.regular;
  };
  return Math.max(0, Math.round(i.vendors)) * P.vendor + tier(i.foodTrucks, P.foodTruck) + tier(i.merchTents, P.merchTent);
}

export function computeTbar(i: TbarInputs): TbarResult {
  const paid = Math.max(0, Math.round(i.paid));
  const allAccessBuyers = Math.min(paid, Math.max(0, Math.round(paid * i.allAccessShare)));
  // VIP buyers would otherwise have bought All Access, so they come out of that group.
  const vip = Math.min(allAccessBuyers, C.vip.limit, Math.max(0, Math.round(i.vip ?? 0)));
  const allAccess = allAccessBuyers - vip;
  const basic = paid - allAccessBuyers;
  const gold = Math.max(0, Math.round(i.gold ?? 0));
  const platinum = Math.max(0, Math.round(i.platinum ?? 0));
  const sponsorPasses = i.corporate * C.costs.corporatePasses + gold * C.costs.goldPasses + platinum * C.costs.platinumPasses + i.diamond * C.costs.diamondPasses;
  const gifts = i.affiliateGift > 0 ? Math.max(0, Math.min(C.affiliates.count, Math.round(i.affiliateGifts))) : 0;

  const P = C.prices;
  const bw = splitWindows(basic, i.earlyShare, i.onsiteShare);
  const aw = splitWindows(allAccess, i.earlyShare, i.onsiteShare);
  const windows: PriceWindow[] = ([
    ["early", "Early bird", P.basic.early, P.allAccess.early, bw.early, aw.early],
    ["regular", "Regular", P.basic.regular, P.allAccess.regular, bw.regular, aw.regular],
    ["onsite", "At the door", P.basic.onsite, P.allAccess.onsite, bw.onsite, aw.onsite],
  ] as const).map(([key, label, basicPrice, allAccessPrice, basicCount, allAccessCount]) => ({
    key, label, dates: C.salesWindows[key].label, basicPrice, allAccessPrice, basicCount, allAccessCount,
    basicMoney: r2(basicCount * basicPrice),
    allAccessMoney: r2(allAccessCount * allAccessPrice),
    money: r2(basicCount * basicPrice + allAccessCount * allAccessPrice),
  }));

  const revenue = {
    basic: bw.early * P.basic.early + bw.regular * P.basic.regular + bw.onsite * P.basic.onsite,
    allAccess: aw.early * P.allAccess.early + aw.regular * P.allAccess.regular + aw.onsite * P.allAccess.onsite,
    vip: vip * P.vip,
    corporate: i.corporate * C.prices.corporate,
    gold: gold * C.prices.gold,
    platinum: platinum * C.prices.platinum,
    diamond: i.diamond * C.prices.diamond,
    vendors: vendorFees(i),
    affiliates: gifts * i.affiliateGift,
    underwriting: i.underwriting,
    total: 0,
  };
  revenue.total = revenue.basic + revenue.allAccess + revenue.vip + revenue.corporate + revenue.gold + revenue.platinum + revenue.diamond + revenue.vendors + revenue.affiliates + revenue.underwriting;

  // Show: each paid registrant and pass holder counted once; extra guests fill up to capacity.
  const headcount = paid + sponsorPasses;
  const showGuestsAdded = Math.max(0, C.show.capacity - headcount);
  const showExtras = showGuestsAdded * C.show.extraGuestCost;
  const shared = Math.max(0, i.sharedCap - Math.max(0, i.inKindOffset));

  const exp = {
    shared,
    tailgateSpace: Math.max(0, i.tailgateSpace),
    allAccessPackages: (allAccess + sponsorPasses) * i.allAccessCost,
    vipPackages: vip * (i.allAccessCost + C.costs.vipExtras),
    basicSupplies: basic * i.basicCost,
    sponsorFulfillment: i.corporate * C.costs.corporateFulfillment + gold * C.costs.goldFulfillment + platinum * C.costs.platinumFulfillment + i.diamond * C.costs.diamondFulfillment,
    boothServices: vendorCount(i) * C.costs.booth,
    showExtras,
    studentVolunteer: i.studentVolunteer,
    committedLostSponsors: i.committedLostSponsorCosts,
  };
  // The VIP scholarship gift is a fixed pass-through, so it carries no contingency.
  const vipScholarship = vip * C.vip.scholarshipPerPass;
  const nonProcessing = Object.values(exp).reduce((a, b) => a + b, 0);
  const contingency = nonProcessing * C.costs.contingencyRate;

  // Fees: card share pays 3% + $0.30 per transaction; check or transfer pays none. Underwriting is a transfer.
  const feeable = revenue.total - revenue.underwriting;
  const transactions = paid + i.corporate + gold + platinum + i.diamond + vendorCount(i) + gifts;
  const card = C.processing.card, other = C.processing.checkOrTransfer;
  const share = Math.min(1, Math.max(0, i.cardShare));
  const processing =
    share * (feeable * card.rate + transactions * card.perTransaction) +
    (1 - share) * (feeable * other.rate + transactions * other.perTransaction);

  const total = nonProcessing + vipScholarship + contingency + processing;
  const net = revenue.total - total;
  const business = revenue.corporate + revenue.gold + revenue.platinum + revenue.diamond + revenue.vendors;
  return {
    paid, basic, allAccess, vip, vipScholarship, sponsorPasses,
    windows,
    showGuestsAdded,
    showOverCapacity: headcount > C.show.capacity,
    revenue: { ...revenue, total: r2(revenue.total) },
    expenses: { ...exp, vipScholarship, contingency, processing, total: r2(total) },
    net: r2(net),
    margin: revenue.total > 0 ? net / revenue.total : 0,
    sponsorShare: revenue.total > 0 ? business / revenue.total : 0,
    ticketShare: revenue.total > 0 ? (revenue.basic + revenue.allAccess + revenue.vip) / revenue.total : 0,
  };
}

/** Lowest whole paid registration count whose result reaches `target` (null if none up to the search limit). */
export function paidNeededFor(i: TbarInputs, target = 0): number | null {
  for (let n = 0; n <= C.limits.searchMax; n++) {
    if (computeTbar({ ...i, paid: n }).net >= target) return n;
  }
  return null;
}

/**
 * Attendance scenarios shown side by side: the break-even count, the 800 target and a 1,200 stretch.
 * Funding stays at the baseline; the stretch uses the proposal's larger shared cost allowance.
 */
export const STRETCH_PAID = 1200;
export function attendanceScenarios(): { key: string; label: string; note: string; inputs: TbarInputs }[] {
  const bePaid = paidNeededFor(BASELINE, 0) ?? BASELINE.paid;
  const stretchCap = suggestedCapFor(STRETCH_PAID) ?? BASELINE.sharedCap;
  return [
    { key: "breakEven", label: "What it takes to break even", note: `${bePaid} paid registrations with baseline sponsors and costs`, inputs: { ...BASELINE, paid: bePaid } },
    { key: "paid800", label: "800 registered", note: "800 paid, same sponsors, $55,000 shared costs plus $25,000 tailgate spaces", inputs: { ...BASELINE, paid: 800 } },
    { key: "paid1200", label: "1,200 registered", note: `${STRETCH_PAID.toLocaleString()} paid, shared costs raised to ${"$" + stretchCap.toLocaleString()} for the larger crowd`, inputs: { ...BASELINE, paid: STRETCH_PAID, sharedCap: stretchCap } },
  ];
}

export type BreakEven =
  | { kind: "zero" }
  | { kind: "count"; paid: number }
  | { kind: "aboveModel"; paid: number | null }
  | { kind: "aboveCapacity"; paid: number | null };

export function breakEven(i: TbarInputs): BreakEven {
  const n = paidNeededFor(i, 0);
  if (n === 0) return { kind: "zero" };
  if (n !== null && n <= Math.min(i.salesCapacity, C.limits.maxPaid)) return { kind: "count", paid: n };
  if (n === null || n > i.salesCapacity) return { kind: "aboveCapacity", paid: n };
  return { kind: "aboveModel", paid: n };
}

export function describeBreakEven(b: BreakEven, capacity: number): string {
  switch (b.kind) {
    case "zero": return "Covered with zero paid registrations";
    case "count": return `${b.paid.toLocaleString()} paid registrations`;
    case "aboveModel": return `${b.paid?.toLocaleString()} paid, above the ${C.limits.maxPaid.toLocaleString()} registration model limit`;
    case "aboveCapacity": return b.paid === null
      ? "Not reachable at any attendance"
      : `${b.paid.toLocaleString()} paid, above the ${capacity.toLocaleString()} person sales capacity`;
  }
}

export type StressTest = { label: string; detail: string; net: number };

export function stressTests(i: TbarInputs, cuts: ScopeCut[] = REDUCED_SCOPE_CUTS): StressTest[] {
  const diamondPackage = C.costs.diamondPasses * i.allAccessCost + C.costs.diamondFulfillment;
  const lessDiamond = Math.max(0, i.diamond - 1);
  return [
    { label: "Your settings", detail: "No changes", net: computeTbar(i).net },
    { label: "One Diamond sponsor lost", detail: "Its passes and fulfillment are avoided", net: computeTbar({ ...i, diamond: lessDiamond }).net },
    { label: "One Diamond lost after costs were committed", detail: `Its ${money0(diamondPackage)} in passes and fulfillment are still owed`, net: computeTbar({ ...i, diamond: lessDiamond, committedLostSponsorCosts: i.diamond > 0 ? diamondPackage : 0 }).net },
    { label: "Diamond concentration: both Diamonds lost", detail: "All Diamond sponsors fall through", net: computeTbar({ ...i, diamond: 0 }).net },
    { label: "Half the Corporate sponsors lost", detail: "Avoidable costs removed", net: computeTbar({ ...i, corporate: Math.floor(i.corporate / 2) }).net },
    { label: "All Access costs $20 more", detail: "Per package, including sponsor passes", net: computeTbar({ ...i, allAccessCost: i.allAccessCost + 20 }).net },
    { label: "Shared costs $10,000 over", detail: "Venue, talent, AV and the rest", net: computeTbar({ ...i, sharedCap: i.sharedCap + 10000 }).net },
    { label: "Reduced scope", detail: "Illustrative cuts applied", net: computeTbar(applyScopeCuts(i, cuts)).net },
    { label: "No sponsors or vendors", detail: "Affiliate gifts kept", net: computeTbar({ ...i, corporate: 0, diamond: 0, vendors: 0, foodTrucks: 0, merchTents: 0 }).net },
  ];
}

function money0(n: number) {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

// ---------- Payment plans and surplus sharing ----------

/** Equal installments that add up exactly to the price (any leftover cent lands on the last payment). */
export function installments(price: number, count: number): number[] {
  const n = Math.max(1, Math.round(count));
  const each = Math.floor((price / n) * 100) / 100;
  const out = Array.from({ length: n }, () => each);
  out[n - 1] = r2(price - each * (n - 1));
  return out;
}

/** Month labels ("Feb 2027") for a plan that starts in `firstMonth` ("YYYY-MM") and runs `count` months. */
export function planMonths(firstMonth: string, count: number): string[] {
  const [y, m] = firstMonth.split("-").map(Number);
  return Array.from({ length: count }, (_, k) =>
    new Date(y, m - 1 + k, 1).toLocaleDateString("en-US", { month: "short", year: "numeric" }),
  );
}

/** Extra card fees from splitting payments: each added payment costs the per transaction fee. */
export function installmentFees(i: TbarInputs, planShare: number): number {
  const allAccess = Math.min(i.paid, Math.round(i.paid * i.allAccessShare));
  const planBuyers = allAccess * Math.min(1, Math.max(0, planShare));
  const p = C.paymentPlans;
  const sponsors = i.corporate + (i.gold ?? 0) + (i.platinum ?? 0) + i.diamond;
  const extraPayments = planBuyers * (p.registrationMonths - 1) + sponsors * (p.sponsorDueDates.length - 1);
  const share = Math.min(1, Math.max(0, i.cardShare));
  return r2(extraPayments * share * C.processing.card.perTransaction);
}

/**
 * No-show and missed payment exposure under the forfeit rule (src/lib/tbar2028.ts PLAN_TERMS):
 * a pass not paid in full by the deadline is released and payments already made go to the scholarship.
 * T-BAR loses the unpaid balance, the payments diverted to the scholarship, and the All Access package already bought.
 */
export type RiskPlan = {
  allAccessBuyers: number; guaranteeCount: number; expectedNoShows: number;
  planBuyers: number; expectedDefaults: number;
  unpaidBalance: number; paidKept: number; packagesBought: number; netLoss: number;
};
export function riskPlan(i: TbarInputs, planShare: number): RiskPlan {
  const R = C.riskPlan;
  const allAccessBuyers = Math.round(i.paid * i.allAccessShare);
  const expectedNoShows = Math.round(allAccessBuyers * R.noShowRate);
  const planBuyers = Math.round(allAccessBuyers * planShare);
  const expectedDefaults = Math.round(planBuyers * R.defaultRate);
  const price = C.prices.allAccess.early;
  const paidKept = r2(expectedDefaults * price * R.avgPaidShareAtDefault);
  const unpaidBalance = r2(expectedDefaults * price - paidKept);
  const packagesBought = r2(expectedDefaults * i.allAccessCost);
  return {
    allAccessBuyers, guaranteeCount: allAccessBuyers - expectedNoShows, expectedNoShows, planBuyers, expectedDefaults,
    unpaidBalance, paidKept, packagesBought, netLoss: r2(unpaidBalance + packagesBought),
  };
}

export type SurplusSplit = { net: number; scholarship: number; fromSurplus: number; fromVip: number; reserve: number; remaining: number; ohioMatch: number; loss: number };

/**
 * Fixed goals: the surplus first tops the scholarship up to $20,000 (the VIP set-aside, already counted
 * as a cost, is part of that $20,000, never added on top), then funds up to $10,000 for the next T-BAR;
 * anything left is the remaining balance. A loss gives nothing from surplus.
 * The OHIO Match is applied only to the surplus share, a conservative assumption until the match terms are confirmed.
 */
export function surplusSplit(net: number, vipGift = 0): SurplusSplit {
  const fromVip = r2(Math.max(0, vipGift));
  if (net <= 0) return { net: r2(net), scholarship: fromVip, fromSurplus: 0, fromVip, reserve: 0, remaining: 0, ohioMatch: 0, loss: r2(-net) };
  const fromSurplus = r2(Math.min(net, Math.max(0, C.paymentPlans.scholarshipGoal - fromVip)));
  const reserve = r2(Math.min(net - fromSurplus, C.paymentPlans.nextReserve));
  return { net: r2(net), scholarship: r2(fromSurplus + fromVip), fromSurplus, fromVip, reserve, remaining: r2(net - fromSurplus - reserve), ohioMatch: r2(fromSurplus * C.paymentPlans.ohioMatchRate), loss: 0 };
}

/** Scholarship split for a full result, including the VIP Pass set-aside. */
export const resultSplit = (r: TbarResult) => surplusSplit(r.net, r.vipScholarship);

/** Past Black Alumni Reunion summary from the OU figures (revenue less expenses). Hidden publicly until verified. */
export const HISTORY = [
  { label: "Fall 2016", revenue: 26142, expenses: 185176, net: -159035, attendees: 424 as number | null },
  { label: "Fall 2019", revenue: 22580, expenses: 121153, net: -98573, attendees: 361 as number | null },
  { label: "Fall 2022", revenue: 47385, expenses: 160161, net: -112776, attendees: 663 as number | null },
  { label: "Spring 2025 budget", revenue: 65000, expenses: 180000, net: -115000, attendees: null as number | null },
];

// ---------- Scenario simulation ----------

export type SimSettings = {
  trials: number;
  seed: number;
  demandLow: number; // share of the selected paid registrations
  demandHigh: number;
  corporateLow: number; // share of the open Corporate pipeline that closes
  corporateHigh: number;
  corporateReceived: number; // Corporate sponsors whose cash is already in hand (fixed)
  diamondProbability: number | null; // chance each Diamond pays; null keeps Diamonds fixed
};

export const SIM_DEFAULTS: SimSettings = {
  trials: 1000,
  seed: 20280825,
  demandLow: 0.85,
  demandHigh: 1.15,
  corporateLow: 0.5,
  corporateHigh: 1,
  corporateReceived: 0,
  diamondProbability: null,
};

export type SimResult = {
  shareSurplus: number;
  median: number;
  p10: number;
  p90: number;
  worst: number;
  best: number;
  histogram: { from: number; to: number; count: number }[];
  drivers: { label: string; change: number }[];
  largestDriver: { label: string; change: number } | null;
};

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const quantile = (sorted: number[], q: number) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(q * (sorted.length - 1))))];

function corporateWins(i: TbarInputs, s: SimSettings, rate: number) {
  const received = Math.min(i.corporate, Math.max(0, s.corporateReceived));
  const open = i.corporate - received;
  return received + Math.min(open, Math.max(0, Math.round(open * rate)));
}

export function simulate(i: TbarInputs, s: SimSettings = SIM_DEFAULTS): SimResult {
  const rand = mulberry32(s.seed);
  const nets: number[] = [];
  for (let k = 0; k < s.trials; k++) {
    const demand = s.demandLow + rand() * (s.demandHigh - s.demandLow);
    const paid = Math.min(i.salesCapacity, Math.max(0, Math.round(i.paid * demand)));
    const corpRate = s.corporateLow + rand() * (s.corporateHigh - s.corporateLow);
    let diamond = i.diamond;
    if (s.diamondProbability !== null) {
      diamond = 0;
      for (let d = 0; d < i.diamond; d++) if (rand() < s.diamondProbability) diamond++;
    }
    nets.push(computeTbar({ ...i, paid, corporate: corporateWins(i, s, corpRate), diamond }).net);
  }
  const sorted = [...nets].sort((a, b) => a - b);
  const worst = sorted[0], best = sorted[sorted.length - 1];
  const bins = 12;
  const width = (best - worst) / bins || 1;
  const histogram = Array.from({ length: bins }, (_, b) => ({ from: worst + b * width, to: worst + (b + 1) * width, count: 0 }));
  for (const n of nets) histogram[Math.min(bins - 1, Math.floor((n - worst) / width))].count++;

  // One input at its tested downside, the rest held at your settings.
  const plan = computeTbar(i).net;
  const drivers = [
    { label: `Registrations at ${Math.round(s.demandLow * 100)}% of plan`, change: computeTbar({ ...i, paid: Math.min(i.salesCapacity, Math.round(i.paid * s.demandLow)) }).net - plan },
    { label: `Corporate pipeline closes at ${Math.round(s.corporateLow * 100)}%`, change: computeTbar({ ...i, corporate: corporateWins(i, s, s.corporateLow) }).net - plan },
  ];
  if (s.diamondProbability !== null && i.diamond > 0) {
    drivers.push({ label: "One Diamond sponsor does not pay", change: computeTbar({ ...i, diamond: i.diamond - 1 }).net - plan });
  }
  drivers.sort((a, b) => a.change - b.change);
  return {
    shareSurplus: nets.filter((n) => n > 0).length / nets.length,
    median: quantile(sorted, 0.5),
    p10: quantile(sorted, 0.1),
    p90: quantile(sorted, 0.9),
    worst, best, histogram, drivers,
    largestDriver: drivers[0] && drivers[0].change < 0 ? drivers[0] : null,
  };
}

/** All Access compared with buying the same items separately, for each purchase window. */
export function allAccessValue() {
  const P = TBAR_CONFIG.prices;
  const windows = (["early", "regular", "onsite"] as const).map((w) => {
    const separate = Math.round(P.alaCarte.reduce((t, x) => t + x[w], 0) * 100) / 100;
    const price = P.allAccess[w];
    const savings = Math.round((separate - price) * 100) / 100;
    return { window: w, price, separate, savings, savingsPct: savings > 0 ? savings / separate : 0 };
  });
  return { windows };
}

/**
 * What the $628 VIP Pass pays for, compared with the regular All Access price:
 * All Access + scholarship gift + VIP extras (reception, photo, keepsake) + premium seating and tailgate tent.
 */
export function vipValueBreakdown() {
  const P = TBAR_CONFIG.prices;
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const scholarship = TBAR_CONFIG.vip.scholarshipPerPass;
  const extras = TBAR_CONFIG.costs.vipExtras;
  const base = P.allAccess.regular;
  return {
    price: P.vip,
    base,
    scholarship,
    extras,
    premium: r2(P.vip - base - scholarship - extras),
    overRegular: r2(P.vip - base),
    overEarly: r2(P.vip - P.allAccess.early),
    selloutScholarship: TBAR_CONFIG.vip.limit * scholarship,
    monthly: r2(P.vip / TBAR_CONFIG.paymentPlans.registrationMonths),
  };
}
