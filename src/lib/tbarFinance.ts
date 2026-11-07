/**
 * T-BAR 2028 budget model. Mirrors the revised proposal (Oct 28, 2026):
 * 600 paid registrations, 60/40 Basic/All Access mix, 14 Corporate and 2 Diamond
 * sponsors, 20 vendor booths and seven $400 affiliate gifts give $131,176 receipts,
 * $118,413.78 expenses and a $12,762.22 surplus.
 */

export const PRICES = {
  basic: 20.28,
  allAccess: 200.28,
  corporate: 2028,
  diamond: 20280,
  vendor: 202.8,
};

export const COSTS = {
  basicSupplies: 5,
  corporatePasses: 2,
  diamondPasses: 10,
  corporateFulfillment: 150,
  diamondFulfillment: 1250,
  boothService: 75,
  showCapacity: 1000,
  showExtraPerPerson: 3,
  studentVolunteerPool: 2500,
  contingencyRate: 0.1,
  processingRate: 0.03,
  processingPerOrder: 0.3,
};

export const AFFILIATES = 7;

export type TbarInputs = {
  attendees: number;
  allAccessShare: number; // 0..1
  corporate: number;
  diamond: number;
  vendors: number;
  affiliateGift: number; // per affiliate, seven affiliates
  universitySupport: number; // unrestricted cash from OUAA / partners
  sharedCosts: number;
  allAccessBundleCost: number;
};

/** Shared cost cap the proposal uses for a given paid registration count. */
export function sharedCapFor(attendees: number): number {
  if (attendees <= 800) return 55000;
  if (attendees <= 1000) return 65000;
  if (attendees <= 1500) return 75000;
  return 90000;
}

export const BASELINE: TbarInputs = {
  attendees: 600,
  allAccessShare: 0.4,
  corporate: 14,
  diamond: 2,
  vendors: 20,
  affiliateGift: 400,
  universitySupport: 0,
  sharedCosts: 55000,
  allAccessBundleCost: 130,
};

export type TbarResult = {
  basic: number;
  allAccess: number;
  sponsorPasses: number;
  revenue: {
    basic: number;
    allAccess: number;
    corporate: number;
    diamond: number;
    vendors: number;
    affiliates: number;
    university: number;
    total: number;
  };
  expenses: {
    shared: number;
    allAccessBundles: number;
    basicSupplies: number;
    sponsorFulfillment: number;
    boothServices: number;
    showExtras: number;
    studentVolunteer: number;
    contingency: number;
    processing: number;
    total: number;
  };
  net: number;
  margin: number;
  sponsorShare: number;
  ticketShare: number;
};

const r2 = (n: number) => Math.round(n * 100) / 100;

export function computeTbar(i: TbarInputs): TbarResult {
  const attendees = Math.max(0, Math.round(i.attendees));
  const allAccess = Math.round(attendees * i.allAccessShare);
  const basic = attendees - allAccess;
  const sponsorPasses = i.corporate * COSTS.corporatePasses + i.diamond * COSTS.diamondPasses;
  const affiliatesGiving = i.affiliateGift > 0 ? AFFILIATES : 0;

  const revenue = {
    basic: basic * PRICES.basic,
    allAccess: allAccess * PRICES.allAccess,
    corporate: i.corporate * PRICES.corporate,
    diamond: i.diamond * PRICES.diamond,
    vendors: i.vendors * PRICES.vendor,
    affiliates: affiliatesGiving * i.affiliateGift,
    university: i.universitySupport,
    total: 0,
  };
  revenue.total = revenue.basic + revenue.allAccess + revenue.corporate + revenue.diamond + revenue.vendors + revenue.affiliates + revenue.university;

  const showExtras = Math.max(0, COSTS.showCapacity - attendees - sponsorPasses) * COSTS.showExtraPerPerson;
  const nonProcessing =
    i.sharedCosts +
    (allAccess + sponsorPasses) * i.allAccessBundleCost +
    basic * COSTS.basicSupplies +
    i.corporate * COSTS.corporateFulfillment + i.diamond * COSTS.diamondFulfillment +
    i.vendors * COSTS.boothService +
    showExtras +
    COSTS.studentVolunteerPool;
  const contingency = nonProcessing * COSTS.contingencyRate;
  const orders = attendees + i.corporate + i.diamond + i.vendors + affiliatesGiving;
  const processing = revenue.total * COSTS.processingRate + orders * COSTS.processingPerOrder;

  const expenses = {
    shared: i.sharedCosts,
    allAccessBundles: (allAccess + sponsorPasses) * i.allAccessBundleCost,
    basicSupplies: basic * COSTS.basicSupplies,
    sponsorFulfillment: i.corporate * COSTS.corporateFulfillment + i.diamond * COSTS.diamondFulfillment,
    boothServices: i.vendors * COSTS.boothService,
    showExtras,
    studentVolunteer: COSTS.studentVolunteerPool,
    contingency,
    processing,
    total: nonProcessing + contingency + processing,
  };

  const net = revenue.total - expenses.total;
  const business = revenue.corporate + revenue.diamond + revenue.vendors;
  return {
    basic,
    allAccess,
    sponsorPasses,
    revenue: { ...revenue, total: r2(revenue.total) },
    expenses: { ...expenses, total: r2(expenses.total) },
    net: r2(net),
    margin: revenue.total > 0 ? net / revenue.total : 0,
    sponsorShare: revenue.total > 0 ? business / revenue.total : 0,
    ticketShare: revenue.total > 0 ? (revenue.basic + revenue.allAccess) / revenue.total : 0,
  };
}

/** Smallest paid registration count (in blocks of 5, like the proposal) that breaks even. Null if none up to 3,000. */
export function breakEvenAttendees(i: TbarInputs, step = 5, max = 3000): number | null {
  for (let n = 0; n <= max; n += step) {
    if (computeTbar({ ...i, attendees: n }).net >= 0) return n;
  }
  return null;
}

export type StressTest = { label: string; net: number };

export function stressTests(i: TbarInputs): StressTest[] {
  return [
    { label: "Your plan as set", net: computeTbar(i).net },
    { label: "One Diamond sponsor lost", net: computeTbar({ ...i, diamond: Math.max(0, i.diamond - 1) }).net },
    { label: "Half the Corporate sponsors lost", net: computeTbar({ ...i, corporate: Math.floor(i.corporate / 2) }).net },
    { label: "All Access costs $20 more per person", net: computeTbar({ ...i, allAccessBundleCost: i.allAccessBundleCost + 20 }).net },
    { label: "Shared costs $10,000 over", net: computeTbar({ ...i, sharedCosts: i.sharedCosts + 10000 }).net },
    { label: "Turnout 25% lower", net: computeTbar({ ...i, attendees: Math.round(i.attendees * 0.75) }).net },
    { label: "No sponsors or vendors at all", net: computeTbar({ ...i, corporate: 0, diamond: 0, vendors: 0 }).net },
  ];
}

/** Past Black Alumni Reunion results from the supplied OU summary (revenue less expenses). */
export const HISTORY = [
  { label: "Fall 2016", revenue: 26142, expenses: 185176, net: -159035, attendees: 424 },
  { label: "Fall 2019", revenue: 22580, expenses: 121153, net: -98573, attendees: 361 },
  { label: "Fall 2022", revenue: 47385, expenses: 160161, net: -112776, attendees: 663 },
  { label: "Spring 2025 budget", revenue: 65000, expenses: 180000, net: -115000, attendees: null as number | null },
];

export type MonteCarloSettings = {
  runs: number;
  turnoutSwing: number; // e.g. 0.25 = turnout varies plus or minus 25%
  corporateCloseRate: number; // chance each Corporate sponsor actually pays
  diamondCloseRate: number;
  vendorFillRate: number; // average share of booths sold
  costOverrunMax: number; // shared and All Access costs can run up to this share over
  seed?: number;
};

export const MC_DEFAULTS: MonteCarloSettings = {
  runs: 2000,
  turnoutSwing: 0.25,
  corporateCloseRate: 0.7,
  diamondCloseRate: 0.6,
  vendorFillRate: 0.8,
  costOverrunMax: 0.15,
};

export type MonteCarloResult = {
  probabilityProfit: number;
  p10: number;
  p50: number;
  p90: number;
  average: number;
  worst: number;
  best: number;
  histogram: { from: number; to: number; count: number }[];
  drivers: { label: string; swing: number }[];
};

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function binomial(n: number, p: number, rand: () => number) {
  let k = 0;
  for (let j = 0; j < n; j++) if (rand() < p) k++;
  return k;
}

const quantile = (sorted: number[], q: number) => sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(q * (sorted.length - 1))))];

export function monteCarlo(i: TbarInputs, s: MonteCarloSettings = MC_DEFAULTS): MonteCarloResult {
  const rand = mulberry32(s.seed ?? 20280825);
  const nets: number[] = [];
  for (let k = 0; k < s.runs; k++) {
    // triangular turnout around the plan
    const tri = (rand() + rand()) - 1; // -1..1, peaked at 0
    const attendees = Math.max(0, Math.round(i.attendees * (1 + tri * s.turnoutSwing)));
    const vendorRate = Math.min(1, Math.max(0, s.vendorFillRate + (rand() - 0.5) * 0.3));
    const overrun = rand() * s.costOverrunMax;
    nets.push(
      computeTbar({
        ...i,
        attendees,
        corporate: binomial(i.corporate, s.corporateCloseRate, rand),
        diamond: binomial(i.diamond, s.diamondCloseRate, rand),
        vendors: Math.round(i.vendors * vendorRate),
        sharedCosts: i.sharedCosts * (1 + overrun),
        allAccessBundleCost: i.allAccessBundleCost * (1 + overrun * 0.5),
      }).net,
    );
  }
  const sorted = [...nets].sort((a, b) => a - b);
  const worst = sorted[0];
  const best = sorted[sorted.length - 1];
  const bins = 12;
  const width = (best - worst) / bins || 1;
  const histogram = Array.from({ length: bins }, (_, b) => ({ from: worst + b * width, to: worst + (b + 1) * width, count: 0 }));
  for (const n of nets) histogram[Math.min(bins - 1, Math.floor((n - worst) / width))].count++;

  // One-at-a-time swing: plan result vs. each risk at its downside.
  const plan = computeTbar(i).net;
  const drivers = [
    { label: "Diamond sponsors", swing: plan - computeTbar({ ...i, diamond: Math.round(i.diamond * s.diamondCloseRate) }).net },
    { label: "Corporate sponsors", swing: plan - computeTbar({ ...i, corporate: Math.round(i.corporate * s.corporateCloseRate) }).net },
    { label: "Turnout", swing: plan - computeTbar({ ...i, attendees: Math.round(i.attendees * (1 - s.turnoutSwing)) }).net },
    { label: "Cost overruns", swing: plan - computeTbar({ ...i, sharedCosts: i.sharedCosts * (1 + s.costOverrunMax), allAccessBundleCost: i.allAccessBundleCost * (1 + s.costOverrunMax / 2) }).net },
    { label: "Vendor booths", swing: plan - computeTbar({ ...i, vendors: Math.round(i.vendors * s.vendorFillRate) }).net },
  ].sort((a, b) => b.swing - a.swing);

  return {
    probabilityProfit: nets.filter((n) => n >= 0).length / nets.length,
    p10: quantile(sorted, 0.1),
    p50: quantile(sorted, 0.5),
    p90: quantile(sorted, 0.9),
    average: nets.reduce((a, b) => a + b, 0) / nets.length,
    worst,
    best,
    histogram,
    drivers,
  };
}
