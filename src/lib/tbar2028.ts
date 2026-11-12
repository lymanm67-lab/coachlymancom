/**
 * T-BAR 2028 offer plan (set Nov 12, 2026): tickets, payment plans, hotel priority,
 * sponsorship tiers, scholarship goals and the committee starting budget.
 * Pure functions only, so the public page, the committee dashboard and tests agree.
 * Everything marked proposed stays proposed until the committee and OUAA approve it.
 */

export const TZ = "America/New_York";

/** Calendar date ("YYYY-MM-DD") of a moment in New York time. */
export function nyDate(d: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

export type TicketKey = "vip" | "allAccess" | "general" | "student";

export const PRICE_CHANGE_DATE = "2028-07-01"; // first day of the higher price, New York time
export const COLLECTION_DEADLINE = "2028-06-30"; // every installment finishes by this day
export const DEADLINE_MESSAGE = "Register by June 30, 2028. Prices increase July 1.";

export type Ticket = {
  key: TicketKey;
  name: string;
  early: number; // through June 30, 2028
  late: number; // from July 1, 2028 (proposed)
  inventory: number | null; // null = within approved capacity
  salesOpen: string; // proposed opening day
  salesOpenLabel: string;
};

export const TICKETS: Record<TicketKey, Ticket> = {
  vip: { key: "vip", name: "VIP Legacy", early: 628, late: 628, inventory: 50, salesOpen: "2027-03-01", salesOpenLabel: "March 1, 2027" },
  allAccess: { key: "allAccess", name: "All Access", early: 228, late: 298, inventory: 300, salesOpen: "2027-07-01", salesOpenLabel: "July 1, 2027" },
  general: { key: "general", name: "General Admission", early: 48, late: 68, inventory: null, salesOpen: "2027-09-01", salesOpenLabel: "September 1, 2027" },
  student: { key: "student", name: "Student Admission", early: 28, late: 38, inventory: null, salesOpen: "2027-09-01", salesOpenLabel: "September 1, 2027" },
};

/** Ticket price on a New York calendar date. VIP never changes. */
export function priceOn(key: TicketKey, date: string): number {
  const t = TICKETS[key];
  return date >= PRICE_CHANGE_DATE ? t.late : t.early;
}

export const isOnSale = (key: TicketKey, date: string) => date >= TICKETS[key].salesOpen;

// ---------- Payment plans ----------

export type PlanKey = "full" | "three" | "six";
export type Installment = { date: string; amount: number };

/** Proposed installment amounts. Plans exist only for VIP and All Access. */
export const PLAN_AMOUNTS: Partial<Record<TicketKey, Partial<Record<PlanKey, number[]>>>> = {
  vip: { full: [628], three: [209.34, 209.33, 209.33], six: [314, 62.8, 62.8, 62.8, 62.8, 62.8] },
  allAccess: { full: [228], three: [76, 76, 76], six: [38, 38, 38, 38, 38, 38] },
};

/** Latest month ("YYYY-MM") a plan may start and still finish by June 30, 2028. */
export const LAST_START_MONTH: Record<Exclude<PlanKey, "full">, string> = { three: "2028-04", six: "2028-01" };

const ym = (d: string) => d.slice(0, 7);
function addMonths(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const idx = y * 12 + (m - 1) + n;
  const ny = Math.floor(idx / 12), nm = (idx % 12) + 1;
  const last = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  return `${ny}-${String(nm).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
}

/** Plans a buyer can choose on a purchase date. */
export function availablePlans(key: TicketKey, purchaseDate: string): PlanKey[] {
  const plans = PLAN_AMOUNTS[key];
  if (!plans) return ["full"];
  const out: PlanKey[] = ["full"];
  if (purchaseDate <= COLLECTION_DEADLINE) {
    if (plans.three && ym(purchaseDate) <= LAST_START_MONTH.three) out.push("three");
    if (plans.six && ym(purchaseDate) <= LAST_START_MONTH.six) out.push("six");
  }
  return out;
}

/**
 * Dated schedule: first payment on the purchase date, then monthly on the same day
 * (clamped to month end, never after June 30, 2028). The final payment absorbs rounding.
 * Returns null when the plan is not allowed on that date.
 */
export function paymentSchedule(key: TicketKey, plan: PlanKey, purchaseDate: string): Installment[] | null {
  if (!availablePlans(key, purchaseDate).includes(plan)) return null;
  if (plan === "full") return [{ date: purchaseDate, amount: priceOn(key, purchaseDate) }];
  const amounts = [...(PLAN_AMOUNTS[key]![plan] as number[])];
  const total = priceOn(key, purchaseDate);
  const paidBeforeLast = amounts.slice(0, -1).reduce((a, b) => a + b, 0);
  amounts[amounts.length - 1] = Math.round((total - paidBeforeLast) * 100) / 100;
  return amounts.map((amount, i) => {
    const d = addMonths(purchaseDate, i);
    return { date: d > COLLECTION_DEADLINE ? COLLECTION_DEADLINE : d, amount };
  });
}

// ---------- Hotel priority ----------

export type HotelGroup = "vip" | "allAccess" | "generalStudent";
export const HOTEL_OFFSET_DAYS: Record<HotelGroup, number> = { vip: 0, allAccess: 30, generalStudent: 60 };
export const HOTEL_GROUP_LABEL: Record<HotelGroup, string> = {
  vip: "VIP Legacy",
  allAccess: "All Access, including sponsor-provided passes",
  generalStudent: "General and Student",
};
export const HOTEL_DISCLAIMER = "Hotel reservations are purchased separately. Priority access does not guarantee a room, hotel or room type. Availability and hotel deadlines apply.";

/** Hotel settings stay empty until a hotel and its booking date are confirmed. */
export const HOTEL_SETTINGS: { bookableFrom: string | null; links: { name: string; url: string }[] } = { bookableFrom: null, links: [] };

function addDays(date: string, n: number): string {
  const t = new Date(`${date}T12:00:00Z`).getTime() + n * 86400000;
  return new Date(t).toISOString().slice(0, 10);
}

/** Opening day for each group, or null until hotel inventory is bookable. Day 1 = bookable date. */
export function hotelOpenings(bookableFrom: string | null): Record<HotelGroup, string> | null {
  if (!bookableFrom) return null;
  return {
    vip: bookableFrom,
    allAccess: addDays(bookableFrom, HOTEL_OFFSET_DAYS.allAccess),
    generalStudent: addDays(bookableFrom, HOTEL_OFFSET_DAYS.generalStudent),
  };
}

/** Whether a group can book on a date. Earlier groups keep access after later ones open. */
export function hotelAccess(group: HotelGroup, date: string, bookableFrom: string | null): boolean {
  const o = hotelOpenings(bookableFrom);
  return !!o && date >= o[group];
}

// ---------- Sponsorship ----------

export type SponsorKey = "corporate" | "gold" | "platinum" | "diamond";
export type SponsorTier = { key: SponsorKey; name: string; price: number; max: number; passes: number; table: "standard" | "shared" | "preferredShared" | "exclusive"; benefits: string[] };

export const SPONSOR_TIERS: SponsorTier[] = [
  { key: "corporate", name: "Corporate", price: 2028, max: 100, passes: 2, table: "standard", benefits: [
    "Two All Access passes",
    "Two VIP Legacy Reception invitations",
    "Standard Gala seating for two",
    "Organization name in the Gala program",
    "Website name and link",
    "Collective social media and Gala acknowledgment",
    "Framed appreciation certificate",
    "Standard booth if requested, subject to approved capacity",
  ] },
  { key: "gold", name: "Gold", price: 5828, max: 50, passes: 4, table: "shared", benefits: [
    "Four All Access passes",
    "Four VIP Legacy Reception invitations",
    "Four reserved Gala seats together at a shared sponsor table",
    "Organization identification at the shared table",
    "Logo and quarter-page Gala program recognition",
    "Website logo and link",
    "One dedicated social media feature",
    "Named Gala acknowledgment",
    "Commemorative plaque",
    "Standard booth if requested, subject to capacity",
  ] },
  { key: "platinum", name: "Platinum", price: 10280, max: 10, passes: 6, table: "preferredShared", benefits: [
    "Six All Access passes",
    "Six VIP Legacy Reception invitations",
    "Six reserved Gala seats together at a preferred shared sponsor table",
    "Organization identification at the table",
    "Logo and half-page Gala program recognition",
    "Prominent website logo and link",
    "Two dedicated social media features",
    "Named Gala acknowledgment and screen recognition",
    "Scholarship Impact Award",
    "Preferred booth location, subject to capacity",
    "Major sponsor recognition on primary campaign materials",
  ] },
  { key: "diamond", name: "Diamond", price: 20280, max: 2, passes: 10, table: "exclusive", benefits: [
    "Ten All Access passes",
    "Ten VIP Legacy Reception invitations",
    "One dedicated premium Gala table for ten",
    "Prominent organization identification at the table",
    "Premium full-page Gala program recognition",
    "Top website placement as a presenting sponsor",
    "Three dedicated social media features",
    "Featured Gala acknowledgment and award presentation",
    "Presenting Legacy Sponsor Award",
    "Premium activation space, subject to an approved plan",
    "Presenting sponsor recognition on primary campaign materials",
  ] },
];
export const tierByKey = (k: SponsorKey) => SPONSOR_TIERS.find((t) => t.key === k)!;

export const PRIMARY_CAMPAIGN_MATERIALS = "the event website, principal event flyer, registration page, designated campaign emails, promotional presentation and event signage produced after payment and approved artwork are received";

export type SponsorCounts = Record<SponsorKey, number>;
export const sponsorRevenue = (c: SponsorCounts) => SPONSOR_TIERS.reduce((s, t) => s + t.price * (c[t.key] || 0), 0);
export const sponsorPasses = (c: SponsorCounts) => SPONSOR_TIERS.reduce((s, t) => s + t.passes * (c[t.key] || 0), 0);
export const sponsorCount = (c: SponsorCounts) => SPONSOR_TIERS.reduce((s, t) => s + (c[t.key] || 0), 0);
export const FULL_SPONSOR_INVENTORY: SponsorCounts = { corporate: 100, gold: 50, platinum: 10, diamond: 2 };

// ---------- Goals ----------

export const GOALS = {
  guests: 1000,
  paidByDeadlineShare: 0.8,
  scholarship: 20000,
  nextReserve: 10000,
  vipScholarshipPerPass: 100,
} as const;
export const PUBLIC_GOAL_LINE = "Our goal is to provide $20,000 in scholarship support and reserve $10,000 to help launch the next T-BAR.";

/** Scholarship goal parts: the VIP set-aside is part of the $20,000, never added on top. */
export function scholarshipParts(vipSold: number) {
  const fromVip = Math.min(GOALS.scholarship, Math.max(0, vipSold) * GOALS.vipScholarshipPerPass);
  return { goal: GOALS.scholarship, fromVip, fromProceeds: GOALS.scholarship - fromVip };
}

// ---------- Committee starting budget ----------

export type BudgetAssumptions = {
  vip: number; allAccess: number; general: number; student: number;
  sponsors: SponsorCounts;
  galaTickets: number; galaPrice: number;
  stepShowTickets: number; stepShowPrice: number;
  entertainmentTickets: number; entertainmentPrice: number;
  breakfastTickets: number; breakfastPrice: number;
  boothsSold: number; boothPrice: number;
  expenses: { label: string; amount: number }[];
  /** Approved limits; null until the venue or committee confirms one. */
  capacity: { guests: number | null; gala: number | null; reception: number | null };
};

export const START_BUDGET: BudgetAssumptions = {
  vip: 50, allAccess: 300, general: 482, student: 120,
  sponsors: { corporate: 10, gold: 3, platinum: 1, diamond: 1 },
  galaTickets: 150, galaPrice: 125,
  stepShowTickets: 200, stepShowPrice: 25,
  entertainmentTickets: 200, entertainmentPrice: 20,
  breakfastTickets: 100, breakfastPrice: 25,
  boothsSold: 20, boothPrice: 202.8,
  expenses: [
    { label: "Venues and facilities", amount: 22000 },
    { label: "Food and nonalcoholic beverages", amount: 50000 },
    { label: "Entertainment, step show and production", amount: 25000 },
    { label: "Tents, seating and equipment", amount: 15000 },
    { label: "Security, medical support and insurance", amount: 12000 },
    { label: "Marketing, signage and printing", amount: 8000 },
    { label: "Registration, processing and administration", amount: 7000 },
    { label: "Shirts, badges and keepsakes", amount: 10000 },
    { label: "VIP reception and extras", amount: 4250 },
    { label: "Photography and media", amount: 4000 },
    { label: "Transportation and accessibility", amount: 5000 },
    { label: "Contingency", amount: 17750 },
  ],
  // No limits are confirmed yet; the committee enters them in the dashboard.
  capacity: { guests: null, gala: null, reception: null },
};

const r2 = (n: number) => Math.round(n * 100) / 100;

export function computeBudget(a: BudgetAssumptions) {
  // Individually purchased tickets use the early price: the plan is 80%+ paid by June 30.
  const sponsorDollars = sponsorRevenue(a.sponsors);
  const passes = sponsorPasses(a.sponsors);
  const alaCarte = a.galaTickets * a.galaPrice + a.stepShowTickets * a.stepShowPrice + a.entertainmentTickets * a.entertainmentPrice + a.breakfastTickets * a.breakfastPrice;
  const revenue = [
    { label: `${a.vip} VIP registrations`, amount: r2(a.vip * TICKETS.vip.early) },
    { label: `${a.allAccess} individually purchased All Access passes`, amount: r2(a.allAccess * TICKETS.allAccess.early) },
    { label: `${a.general} General registrations`, amount: r2(a.general * TICKETS.general.early) },
    { label: `${a.student} Student registrations`, amount: r2(a.student * TICKETS.student.early) },
    { label: `Sponsorships (${sponsorCount(a.sponsors)} sponsors)`, amount: r2(sponsorDollars) },
    { label: "A la carte event purchases", amount: r2(alaCarte) },
    { label: `${a.boothsSold} separately sold vendor booths`, amount: r2(a.boothsSold * a.boothPrice) },
  ];
  const totalRevenue = r2(revenue.reduce((s, x) => s + x.amount, 0));
  const totalExpenses = r2(a.expenses.reduce((s, x) => s + x.amount, 0));
  const net = r2(totalRevenue - totalExpenses);
  // Allocations come out of the operating result in order: scholarship first, then the next-reunion reserve.
  const scholarship = Math.max(0, Math.min(GOALS.scholarship, net));
  const reserve = Math.max(0, Math.min(GOALS.nextReserve, net - scholarship));
  const remaining = r2(net - scholarship - reserve);
  const guests = a.vip + a.allAccess + passes + a.general + a.student;
  const galaBundled = a.vip + a.allAccess + passes;
  const receptionGuests = a.vip + passes;
  const fullReception = a.vip + sponsorPasses(FULL_SPONSOR_INVENTORY);
  const warnings: string[] = [];
  if (a.vip > TICKETS.vip.inventory!) warnings.push(`VIP is limited to ${TICKETS.vip.inventory} passes.`);
  if (a.allAccess > TICKETS.allAccess.inventory!) warnings.push(`Individually purchased All Access is limited to ${TICKETS.allAccess.inventory} passes.`);
  for (const t of SPONSOR_TIERS) if (a.sponsors[t.key] > t.max) warnings.push(`${t.name} is limited to ${t.max} packages.`);
  if (a.capacity.guests !== null && guests > a.capacity.guests) warnings.push(`Registered guests (${guests}) exceed the approved capacity of ${a.capacity.guests}.`);
  if (a.capacity.gala !== null && galaBundled + a.galaTickets > a.capacity.gala) warnings.push(`Gala seats (${galaBundled + a.galaTickets}) exceed the Gala capacity of ${a.capacity.gala}.`);
  if (a.capacity.reception !== null && receptionGuests > a.capacity.reception) warnings.push(`VIP Reception guests (${receptionGuests}) exceed the reception capacity of ${a.capacity.reception}.`);
  return {
    revenue, totalRevenue, totalExpenses, net,
    scholarship, reserve, remaining,
    minimumRevenue: r2(totalExpenses + GOALS.scholarship + GOALS.nextReserve),
    scholarshipParts: scholarshipParts(a.vip),
    sponsorPasses: passes, sponsorCount: sponsorCount(a.sponsors),
    guests, galaBundled, galaSeats: galaBundled + a.galaTickets, receptionGuests, fullReception,
    fullSponsorInventoryRevenue: sponsorRevenue(FULL_SPONSOR_INVENTORY),
    paidByDeadlineTarget: Math.ceil((a.vip + a.allAccess + a.general + a.student) * GOALS.paidByDeadlineShare),
    warnings,
  };
}

/** Sponsor inquiry pipeline stages; a form submission is only an inquiry. */
export const SPONSOR_STAGES = ["inquiry", "committed", "paid", "declined"] as const;
export type SponsorStage = (typeof SPONSOR_STAGES)[number];

// ---------- Payment plan terms (set Nov 12, 2026) ----------
/** No plan fee and no interest; a missed installment gets a grace period, then a lower ticket; unpaid by the deadline forfeits. */
export const PLAN_TERMS = { planFee: 0, interestRate: 0, graceDays: 10, forfeitDeadline: COLLECTION_DEADLINE } as const;

export type PlanStatus = "current" | "grace" | "downgrade" | "forfeit" | "paid";

/** Status of a plan on a given New York date ("YYYY-MM-DD"), from its earliest unpaid due date. */
export function planStatus(opts: { balance: number; earliestUnpaidDue: string | null; today: string }): PlanStatus {
  const { balance, earliestUnpaidDue, today } = opts;
  if (balance <= 0) return "paid";
  if (today > PLAN_TERMS.forfeitDeadline) return "forfeit";
  if (!earliestUnpaidDue || today <= earliestUnpaidDue) return "current";
  const d = new Date(`${earliestUnpaidDue}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + PLAN_TERMS.graceDays);
  return today <= d.toISOString().slice(0, 10) ? "grace" : "downgrade";
}
