import { describe, expect, it } from "vitest";
import { summarizeHistory, type PastReunion } from "./tbarHistory";
import { computeBudget, START_BUDGET } from "./tbar2028";

// Figures from the OUAA sheet "Black Alumni Reunion 2025: BAR past-reunion budgets".
const ROWS: PastReunion[] = [
  { label: "Fall 2016", kind: "actual", revenue: 26142, expenses: 185176, reported_total: 159035, attendance: null },
  { label: "Fall 2019", kind: "actual", revenue: 22580, expenses: 121153, reported_total: 98573, attendance: null },
  { label: "Fall 2022", kind: "actual", revenue: 47385, expenses: 160161, reported_total: 112776, attendance: null },
  { label: "Spring 2025 (budget)", kind: "budget", revenue: 65000, expenses: 180000, reported_total: 115000, attendance: null },
];
const b = computeBudget(START_BUDGET);
const s = summarizeHistory(ROWS, { revenue: b.totalRevenue, expenses: b.totalExpenses, guests: b.guests, minimumRevenue: b.minimumRevenue });

describe("past BAR comparison", () => {
  it("uses the sheet's reported totals for each reunion's uncovered cost", () => {
    expect(s.lines.map((l) => l.gap)).toEqual([159035, 98573, 112776, 115000]);
  });
  it("averages only actual reunions, not the 2025 budget", () => {
    expect(s.actualAverage.revenue).toBeCloseTo(32035.67, 2);
    expect(s.actualAverage.expenses).toBeCloseTo(155496.67, 2);
    expect(s.actualAverage.gap).toBeCloseTo(123461.33, 2);
  });
  it("past revenue covered 14% to 30% of costs", () => {
    expect(Math.round(s.coverageRange!.low * 100)).toBe(14);
    expect(Math.round(s.coverageRange!.high * 100)).toBe(30);
  });
  it("the 2028 plan keeps expenses at the 2025 budget and covers them", () => {
    expect(s.plan.expenses).toBe(s.latestBudget!.expenses);
    expect(s.plan.net).toBe(48926);
    expect(Math.round(s.plan.coverage * 100)).toBe(127);
    expect(s.plan.costPerGuest).toBe(180);
    expect(s.plan.minimumPerGuest).toBe(210);
  });
  it("plan revenue is about 3.5x the 2025 budget", () => {
    expect(s.revenueVsLatestBudget!).toBeCloseTo(3.52, 2);
  });
});
