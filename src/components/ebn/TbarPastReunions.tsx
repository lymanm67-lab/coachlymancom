import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { EBN_THEME } from "@/lib/ebnLinks";
import { computeBudget, START_BUDGET, TICKETS } from "@/lib/tbar2028";
import { summarizeHistory, type PastReunion } from "@/lib/tbarHistory";

const { GOLD } = EBN_THEME;
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const pct = (n: number) => `${Math.round(n * 100)}%`;

type Row = PastReunion & { id: string; source: string | null };

/** Committee only: how the proposed 2028 prices compare with past Black Alumni Reunion budgets. Rows are readable by Hub editors and above. */
export default function TbarPastReunions() {
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    supabase.from("ebn_tbar_past_reunions").select("id,label,kind,revenue,expenses,reported_total,attendance,source").order("sort_order").then(({ data }) => {
      setRows(((data as any[]) ?? []).map((r) => ({ ...r, revenue: Number(r.revenue), expenses: Number(r.expenses), reported_total: r.reported_total === null ? null : Number(r.reported_total) })));
    });
  }, []);
  const b = useMemo(() => computeBudget(START_BUDGET), []);
  const s = useMemo(() => (rows ? summarizeHistory(rows, { revenue: b.totalRevenue, expenses: b.totalExpenses, guests: b.guests, minimumRevenue: b.minimumRevenue }) : null), [rows, b]);
  if (!rows) return <p className="text-sm text-emerald-200">Loading past reunion budgets...</p>;
  if (!s || rows.length === 0) return <p className="text-sm text-emerald-200">No past reunion budgets have been added yet.</p>;

  const tickets = b.revenue.slice(0, 4).reduce((t, r) => t + r.amount, 0);
  const sponsors = b.revenue[4].amount;
  const extras = b.revenue[5].amount + b.revenue[6].amount;
  const max = Math.max(b.totalRevenue, ...rows.map((r) => r.expenses));
  const bars = [...s.lines.map((l) => ({ label: l.label, revenue: l.revenue, expenses: l.expenses })), { label: "T-BAR 2028 plan", revenue: b.totalRevenue, expenses: b.totalExpenses }];
  const sources = Array.from(new Set(rows.map((r) => r.source).filter(Boolean)));

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          [pct(s.coverageRange!.low) + " to " + pct(s.coverageRange!.high), "of costs covered by revenue at past BARs"],
          [usd(s.actualAverage.gap), "average cost not covered by revenue (2016, 2019, 2022)"],
          [pct(s.plan.coverage), "of costs covered in the 2028 starting plan"],
        ].map(([v, l]) => (
          <div key={l} className="rounded-xl border border-emerald-700 p-4 text-center"><p className="text-2xl font-extrabold" style={{ color: GOLD }}>{v}</p><p className="mt-1 text-xs text-emerald-200">{l}</p></div>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <caption className="pb-2 text-left font-bold" style={{ color: GOLD }}>Past Black Alumni Reunion budgets</caption>
          <thead><tr className="text-left text-emerald-300"><th className="py-1.5">Reunion</th><th className="py-1.5 text-right">Revenue</th><th className="py-1.5 text-right">Expenses</th><th className="py-1.5 text-right">Not covered by revenue</th><th className="py-1.5 text-right">Revenue covered</th></tr></thead>
          <tbody>
            {s.lines.map((l) => (
              <tr key={l.label} className="border-t border-emerald-800">
                <td className="py-1.5">{l.label}{l.kind === "budget" && <span className="ml-2 rounded-full border px-1.5 text-[10px] uppercase" style={{ borderColor: GOLD, color: GOLD }}>budget</span>}</td>
                <td className="py-1.5 text-right tabular-nums">{usd(l.revenue)}</td>
                <td className="py-1.5 text-right tabular-nums">{usd(l.expenses)}</td>
                <td className="py-1.5 text-right tabular-nums text-red-200">{usd(l.gap)}</td>
                <td className="py-1.5 text-right tabular-nums">{pct(l.coverage)}</td>
              </tr>
            ))}
            <tr className="border-t-2 border-emerald-600 font-bold">
              <td className="py-1.5">T-BAR 2028 starting plan</td>
              <td className="py-1.5 text-right tabular-nums">{usd(b.totalRevenue)}</td>
              <td className="py-1.5 text-right tabular-nums">{usd(b.totalExpenses)}</td>
              <td className="py-1.5 text-right tabular-nums" style={{ color: GOLD }}>{usd(s.plan.net)} surplus</td>
              <td className="py-1.5 text-right tabular-nums">{pct(s.plan.coverage)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="space-y-2" aria-label="Revenue compared with expenses">
        <p className="text-sm font-bold" style={{ color: GOLD }}>Revenue (gold) against expenses (outline)</p>
        {bars.map((x) => (
          <div key={x.label} className="grid grid-cols-[9rem_1fr] items-center gap-3 text-xs">
            <span className="text-emerald-100">{x.label}</span>
            <div className="relative h-5 rounded border border-emerald-500" style={{ width: `${(x.expenses / max) * 100}%` }}>
              <div className="absolute inset-y-0 left-0 rounded" style={{ width: `${(x.revenue / x.expenses) * 100}%`, maxWidth: `${(max / x.expenses) * 100}%`, backgroundColor: GOLD, opacity: 0.85 }} />
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-emerald-700 p-4 text-sm text-emerald-100">
        <h4 className="font-bold" style={{ color: GOLD }}>How we set the proposed prices</h4>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5">
          <li><b>Costs stay at the 2025 budget.</b> Past reunions spent {usd(Math.min(...rows.filter((r) => r.kind === "actual").map((r) => r.expenses)))} to {usd(Math.max(...rows.filter((r) => r.kind === "actual").map((r) => r.expenses)))}. The 2028 plan holds operating costs at {usd(b.totalExpenses)}, the same as the Spring 2025 budget.</li>
          <li><b>Revenue must cover the whole cost, not a slice of it.</b> Past BARs brought in only {pct(s.coverageRange!.low)} to {pct(s.coverageRange!.high)} of what they spent, leaving an average of {usd(s.actualAverage.gap)} uncovered each time. T-BAR adds the {usd(b.minimumRevenue - b.totalExpenses)} scholarship and next-reunion goals, so it needs at least {usd(b.minimumRevenue)}.</li>
          <li><b>Per guest math.</b> At {b.guests.toLocaleString("en-US")} registered guests, operations cost about {usd(s.plan.costPerGuest)} a person and the full goal needs {usd(s.plan.minimumPerGuest)} a person. All Access at {usd(TICKETS.allAccess.early)} clears that on its own; General ({usd(TICKETS.general.early)}) and Student ({usd(TICKETS.student.early)}) stay affordable because sponsors and a la carte events carry the rest.</li>
          <li><b>Where the {usd(b.totalRevenue)} comes from.</b> Registrations {usd(tickets)} ({pct(tickets / b.totalRevenue)}), sponsors {usd(sponsors)} ({pct(sponsors / b.totalRevenue)}), a la carte events and vendor booths {usd(extras)} ({pct(extras / b.totalRevenue)}). That is about {s.revenueVsLatestBudget!.toFixed(1)} times the revenue in the 2025 budget.</li>
        </ol>
        {rows.every((r) => r.attendance === null) && <p className="mt-3 text-xs text-emerald-300">Past attendance and ticket prices have not been added yet, so a per-person comparison with past reunions is not shown.</p>}
      </div>

      <p className="text-xs text-emerald-300">Source: {sources.join("; ")}. Revenue and expenses are as reported by the Alumni Association; the 2028 figures are the committee's starting forecast, not results.</p>
    </div>
  );
}
