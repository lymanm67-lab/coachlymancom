import { computeTbar, installmentFees, TBAR_CONFIG, type TbarInputs } from "./tbarFinance";
/**
 * T-BAR committee cash planning: compares unrestricted cash with what is due
 * at each cancellation deadline and recommends Proceed, Hold or Reduce scope.
 */

export type FundingStatus = "targeted" | "signed" | "received";
export type FundingKind = "corporate" | "diamond" | "vendor" | "affiliate" | "university" | "ebn" | "registration" | "other";

export type FundingRow = {
  id: string;
  source: string;
  kind: FundingKind;
  amount: number;
  status: FundingStatus;
  restricted: boolean;
  expected_date: string | null;
  received_date: string | null;
  notes?: string | null;
};

export type CommitmentRow = {
  id: string;
  item: string;
  total_amount: number;
  deposit_amount: number;
  deposit_due: string | null;
  balance_due: string | null;
  paid_amount: number;
  cancellation_deadline: string | null;
  status: "planned" | "committed" | "paid";
  smaller_plan_amount: number | null;
  notes?: string | null;
};

export type CashPolicy = {
  reserve_required: number;
  refund_exposure: number;
  hold_days: number;
  count_signed_in_projection: boolean;
  late_payment_days: number;
};

export const DEFAULT_POLICY: CashPolicy = {
  reserve_required: 10000,
  refund_exposure: 0,
  hold_days: 14,
  count_signed_in_projection: true,
  late_payment_days: 60,
};

export type Decision = "Proceed" | "Hold" | "Reduce scope" | "Deadline passed";

export type DecisionPoint = {
  commitmentId: string;
  item: string;
  deadline: string;
  daysLeft: number;
  needed: number;
  actualCash: number;
  projectedCash: number;
  gap: number;
  decision: Decision;
  nextAction: string;
};

const DAY = 86400000;
const toTime = (d: string) => new Date(`${d}T12:00:00`).getTime();
const addDays = (d: string, days: number) => new Date(toTime(d) + days * DAY).toISOString().slice(0, 10);
const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const nice = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export function fundingTotals(rows: FundingRow[]) {
  const t = { targeted: 0, signed: 0, received: 0, restrictedReceived: 0, unrestrictedReceived: 0 };
  for (const r of rows) {
    t[r.status] += r.amount;
    if (r.status === "received") {
      if (r.restricted) t.restrictedReceived += r.amount;
      else t.unrestrictedReceived += r.amount;
    }
  }
  return t;
}

/** Unrestricted cash actually on hand: received, not restricted, less what has been paid out. */
export function cashOnHand(funding: FundingRow[], commitments: CommitmentRow[]) {
  const received = funding.filter((f) => f.status === "received" && !f.restricted).reduce((a, f) => a + f.amount, 0);
  const paid = commitments.reduce((a, c) => a + c.paid_amount, 0);
  return received - paid;
}

/** Amount still owed on a commitment by a date (deposit and balance due dates). */
export function owedBy(c: CommitmentRow, date: string) {
  let due = 0;
  if (c.deposit_due && toTime(c.deposit_due) <= toTime(date)) due += c.deposit_amount;
  if (c.balance_due && toTime(c.balance_due) <= toTime(date)) due += Math.max(0, c.total_amount - c.deposit_amount);
  return Math.max(0, due - c.paid_amount);
}

const remaining = (c: CommitmentRow) => Math.max(0, c.total_amount - c.paid_amount);

/** Signed, unrestricted money expected to arrive by a date (shifted later by `lateDays`). */
export function signedArrivingBy(funding: FundingRow[], date: string, lateDays = 0) {
  return funding
    .filter((f) => f.status === "signed" && !f.restricted && f.expected_date && toTime(addDays(f.expected_date, lateDays)) <= toTime(date))
    .reduce((a, f) => a + f.amount, 0);
}

export function decisionPoints(
  funding: FundingRow[],
  commitments: CommitmentRow[],
  policy: CashPolicy,
  today: string,
  opts: { lateDays?: number } = {},
): DecisionPoint[] {
  const actual = cashOnHand(funding, commitments);
  const points = commitments
    .filter((c) => c.cancellation_deadline && c.status !== "paid" && remaining(c) > 0)
    .sort((a, b) => toTime(a.cancellation_deadline!) - toTime(b.cancellation_deadline!));

  return points.map((c) => {
    const deadline = c.cancellation_deadline!;
    const daysLeft = Math.round((toTime(deadline) - toTime(today)) / DAY);
    const othersDue = commitments.filter((o) => o.id !== c.id).reduce((a, o) => a + owedBy(o, deadline), 0);
    const needed = othersDue + remaining(c) + policy.refund_exposure + policy.reserve_required;
    const projected = actual + (policy.count_signed_in_projection ? signedArrivingBy(funding, deadline, opts.lateDays ?? 0) : 0);
    const gap = Math.max(0, needed - projected);

    let decision: Decision;
    let nextAction: string;
    if (daysLeft < 0) {
      decision = "Deadline passed";
      nextAction = `The cancellation window closed ${nice(deadline)}. Plan to pay ${money(remaining(c))} on schedule.`;
    } else if (gap <= 0) {
      decision = "Proceed";
      nextAction = `Cash covers this commitment, other bills due, refunds and the reserve. Keep it and pay on schedule.`;
    } else if (daysLeft > policy.hold_days) {
      decision = "Hold";
      const decideBy = addDays(deadline, -policy.hold_days);
      nextAction = `Do not add commitments. Collect ${money(gap)} more in unrestricted cash before ${nice(decideBy)}, then decide.`;
    } else {
      decision = "Reduce scope";
      const saving = c.smaller_plan_amount !== null && c.smaller_plan_amount < c.total_amount ? c.total_amount - c.smaller_plan_amount : 0;
      nextAction = saving > 0
        ? `Switch to the approved smaller plan before ${nice(deadline)}. It saves ${money(saving)}${saving >= gap ? " and closes the gap" : `, leaving ${money(gap - saving)} still short`}.`
        : `Approve a smaller plan or cancel before ${nice(deadline)}. The gap is ${money(gap)}.`;
    }
    return { commitmentId: c.id, item: c.item, deadline, daysLeft, needed, actualCash: actual, projectedCash: projected, gap, decision, nextAction };
  });
}

/** Example rows for testing the planner before real numbers are entered. Never saved. */
export function sampleData(today: string): { funding: FundingRow[]; commitments: CommitmentRow[] } {
  const d = (n: number) => addDays(today, n);
  return {
    funding: [
      { id: "s1", source: "Sample Corporate sponsor A", kind: "corporate", amount: 2228, status: "received", restricted: false, expected_date: d(-20), received_date: d(-18) },
      { id: "s2", source: "Sample Corporate sponsor B", kind: "corporate", amount: 2228, status: "signed", restricted: false, expected_date: d(30), received_date: null },
      { id: "s3", source: "Sample Diamond sponsor", kind: "diamond", amount: 20280, status: "signed", restricted: false, expected_date: d(45), received_date: null },
      { id: "s4", source: "Seven affiliate gifts", kind: "affiliate", amount: 2800, status: "received", restricted: false, expected_date: d(-40), received_date: d(-35) },
      { id: "s5", source: "Urban Scholars gift (restricted)", kind: "other", amount: 5000, status: "received", restricted: true, expected_date: d(-10), received_date: d(-10) },
      { id: "s6", source: "Second Diamond prospect", kind: "diamond", amount: 20280, status: "targeted", restricted: false, expected_date: d(120), received_date: null },
    ],
    commitments: [
      { id: "c1", item: "Gala venue deposit", total_amount: 10000, deposit_amount: 2500, deposit_due: d(10), balance_due: d(200), paid_amount: 0, cancellation_deadline: d(60), status: "planned", smaller_plan_amount: 7000 },
      { id: "c2", item: "Registration platform setup", total_amount: 1200, deposit_amount: 1200, deposit_due: d(-5), balance_due: null, paid_amount: 1200, cancellation_deadline: null, status: "paid", smaller_plan_amount: null },
      { id: "c3", item: "Step show production", total_amount: 6000, deposit_amount: 1500, deposit_due: d(20), balance_due: d(220), paid_amount: 0, cancellation_deadline: d(12), status: "committed", smaller_plan_amount: 4000 },
    ],
  };
}

// ---------- Public cash timeline (money coming in under the payment plans) ----------


/** March 2027 (VIP Passes go on sale) through Aug 2028, the reunion month. */
export const TIMELINE_MONTHS = [
  "Mar 2027", "Apr 2027", "May 2027", "Jun 2027", "Jul 2027", "Aug 2027",
  "Sep 2027", "Oct 2027", "Nov 2027", "Dec 2027", "Jan 2028", "Feb 2028", "Mar 2028", "Apr 2028", "May 2028", "Jun 2028", "Jul 2028", "Aug 2028",
];
const M = (label: string) => TIMELINE_MONTHS.indexOf(label);
/** Checkpoints shown publicly: end of 2027, the two funding reviews, and the reunion. */
export const TIMELINE_CHECKPOINTS = [
  { month: M("Dec 2027"), label: "End of 2027" },
  { month: M("Mar 2028"), label: "March 2028 funding review" },
  { month: M("Jun 2028"), label: "June 2028 funding review" },
  { month: M("Aug 2028"), label: "Reunion, August 2028" },
];

export type CashTimeline = {
  monthly: number[];
  cumulative: number[];
  budget: number;
  checkpoints: { label: string; month: number; cashIn: number; share: number }[];
  installmentFees: number;
};

/**
 * Assumptions: early bird tickets sell evenly from each ticket's opening day (VIP March, All Access July, Basic
 * September 2027) to December 2027, and regular tickets January to July 2028; `planShare` of All Access buyers who start by February 2028
 * pay over six months (VIP passes sell during early bird, on the same plan option); sponsors pay on the four quarterly dates; vendors, affiliate gifts and underwriting
 * arrive in June 2028; at-the-door pricing starts July 26, 2028, so that money is counted in August 2028.
 */
export function cashTimeline(i: TbarInputs, planShare: number): CashTimeline {
  const r = computeTbar(i);
  const P = TBAR_CONFIG.paymentPlans;
  const months = TIMELINE_MONTHS.length;
  const win = (k: "early" | "regular" | "onsite") => r.windows.find((w) => w.key === k) ?? { basicMoney: 0, allAccessMoney: 0 };
  const lastStart = M("Feb 2028");
  const share = Math.min(1, Math.max(0, planShare));
  const monthly = Array(months).fill(0);
  /** Spread `amount` evenly from `first` to `last`; `planned` buyers who start by February 2028 pay over six months. */
  const spread = (amount: number, first: number, last: number, planned: boolean) => {
    const n = last - first + 1;
    for (let m = first; m <= last; m++) {
      const per = amount / n;
      const onPlan = planned && m <= lastStart ? per * share : 0;
      monthly[m] += per - onPlan;
      for (let k2 = 0; k2 < P.registrationMonths; k2++) monthly[m + k2] += onPlan / P.registrationMonths;
    }
  };
  const S = TBAR_CONFIG.salesStarts;
  const startOf = (iso: string) => M(new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", year: "numeric" }));
  const early = win("early"), regular = win("regular");
  // Staggered launch: each ticket type sells at early bird from its own opening day to December 2027.
  spread(early.basicMoney, startOf(S.basic.from), M("Dec 2027"), false);
  spread(early.allAccessMoney, startOf(S.allAccess.from), M("Dec 2027"), true);
  spread(r.revenue.vip, startOf(S.vip.from), M("Dec 2027"), true);
  spread(regular.basicMoney, M("Jan 2028"), M("Jul 2028"), false);
  spread(regular.allAccessMoney, M("Jan 2028"), M("Jul 2028"), true);
  const door = win("onsite");
  monthly[months - 1] += door.basicMoney + door.allAccessMoney;
  const sponsors = r.revenue.corporate + r.revenue.gold + r.revenue.platinum + r.revenue.diamond;
  P.sponsorDueDates.forEach((d) => {
    const label = new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "short", year: "numeric" });
    monthly[TIMELINE_MONTHS.indexOf(label)] += sponsors / P.sponsorDueDates.length;
  });
  monthly[M("Jun 2028")] += r.revenue.vendors + r.revenue.affiliates + r.revenue.underwriting;

  const fees = installmentFees(i, share);
  const budget = r.expenses.total + fees;
  const cumulative: number[] = [];
  monthly.reduce((a, v, k) => (cumulative[k] = a + v), 0);
  return {
    monthly,
    cumulative,
    budget,
    checkpoints: TIMELINE_CHECKPOINTS.map((c) => ({ ...c, cashIn: cumulative[c.month], share: budget > 0 ? cumulative[c.month] / budget : 0 })),
    installmentFees: fees,
  };
}
