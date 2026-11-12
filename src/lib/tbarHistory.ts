/** Past Black Alumni Reunion (BAR) budgets compared with the T-BAR 2028 plan. Pure math, no data. */
export type PastReunion = {
  label: string;
  kind: "actual" | "budget";
  revenue: number;
  expenses: number;
  /** "Grand Total" exactly as the source sheet shows it (expenses not covered by revenue). */
  reported_total: number | null;
  attendance: number | null;
};

const r2 = (n: number) => Math.round(n * 100) / 100;
const ratio = (a: number, b: number) => (b > 0 ? a / b : 0);

export function summarizeHistory(rows: PastReunion[], plan: { revenue: number; expenses: number; guests: number; minimumRevenue: number }) {
  const lines = rows.map((r) => {
    const gap = r2(r.expenses - r.revenue);
    return { ...r, gap: r.reported_total ?? gap, coverage: ratio(r.revenue, r.expenses), perGuestRevenue: r.attendance ? r2(r.revenue / r.attendance) : null };
  });
  const actual = lines.filter((l) => l.kind === "actual");
  const avg = (f: (l: (typeof lines)[number]) => number) => (actual.length ? r2(actual.reduce((s, l) => s + f(l), 0) / actual.length) : 0);
  const actualAverage = { revenue: avg((l) => l.revenue), expenses: avg((l) => l.expenses), gap: avg((l) => l.gap) };
  const coverageRange = actual.length ? { low: Math.min(...actual.map((l) => l.coverage)), high: Math.max(...actual.map((l) => l.coverage)) } : null;
  const latestBudget = [...lines].reverse().find((l) => l.kind === "budget") ?? null;
  return {
    lines,
    actualAverage: { ...actualAverage, coverage: ratio(actualAverage.revenue, actualAverage.expenses) },
    coverageRange,
    latestBudget,
    plan: {
      ...plan,
      net: r2(plan.revenue - plan.expenses),
      coverage: ratio(plan.revenue, plan.expenses),
      costPerGuest: plan.guests ? r2(plan.expenses / plan.guests) : 0,
      minimumPerGuest: plan.guests ? r2(plan.minimumRevenue / plan.guests) : 0,
    },
    revenueVsActualAverage: ratio(plan.revenue, actualAverage.revenue),
    revenueVsLatestBudget: latestBudget ? ratio(plan.revenue, latestBudget.revenue) : null,
  };
}
