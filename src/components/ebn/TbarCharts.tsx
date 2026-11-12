import { cloneElement, Fragment, useMemo, useState, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { EBN_THEME } from "@/lib/ebnLinks";
import {
  ATTENDANCE_GOALS, PRESETS, SIM_DEFAULTS, TBAR_CONFIG, computeTbar, presetInputs, resultSplit, vendorCount,
  type PresetKey, type ScopeCut, type TbarInputs, type TbarResult,
} from "@/lib/tbarFinance";

const { GOLD, DARK, CARD } = EBN_THEME;
const C = TBAR_CONFIG;

/** Screen palette (dark EBN theme) and print palette (white letter page). */
const SCREEN = { pos: "#4ade80", neg: "#f87171", line: GOLD, text: "#a7f3d0", grid: "#065f46", zero: "#6ee7b7" };
const PRINT = { pos: "#15803d", neg: "#b91c1c", line: "#a16207", text: "#333333", grid: "#dddddd", zero: "#555555" };
const SEGMENTS = [GOLD, "#2dd4bf", "#60a5fa", "#fb923c", "#a3a3a3"];

const usd = (n: number, cents = false) => {
  const s = Math.abs(n).toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
  return n < 0 ? `-${s}` : s;
};
const kUsd = (n: number) => `${n < 0 ? "-" : ""}$${Math.round(Math.abs(n) / 1000)}k`;
const pct = (n: number) => `${Math.round(n * 100)}%`;

/** Fixed size charts for print (ResponsiveContainer cannot measure a page that is not on screen). */
function Frame({ print, height, children }: { print?: boolean; height: number; children: ReactElement }) {
  if (print) return cloneElement(children, { width: 700, height });
  return <ResponsiveContainer width="100%" height={height}>{children}</ResponsiveContainer>;
}

/* ---------- graph 1: break-even curve ---------- */

export function BreakEvenCurve({ inputs, print }: { inputs: TbarInputs; print?: boolean }) {
  const P = print ? PRINT : SCREEN;
  const data = useMemo(() => {
    const out: { paid: number; net: number }[] = [];
    for (let p = C.limits.minPaid; p <= C.limits.maxPaid; p += 20) out.push({ paid: p, net: Math.round(computeTbar({ ...inputs, paid: p }).net) });
    return out;
  }, [inputs]);
  const max = Math.max(...data.map((d) => d.net));
  const min = Math.min(...data.map((d) => d.net));
  const off = max <= 0 ? 0 : min >= 0 ? 1 : max / (max - min);
  const nowNet = Math.round(computeTbar(inputs).net);
  const gid = print ? "tbarCurvePrint" : "tbarCurve";
  return (
    <figure aria-label={`Surplus or deficit from ${C.limits.minPaid} to ${C.limits.maxPaid} paid. At ${inputs.paid} paid the result is ${usd(nowNet)}.`}>
      <Frame print={print} height={260}>
        <LineChart data={data} margin={{ top: 20, right: 16, bottom: 4, left: 4 }}>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
              <stop offset={off} stopColor={P.pos} />
              <stop offset={off} stopColor={P.neg} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={P.grid} strokeDasharray="3 3" />
          <XAxis dataKey="paid" type="number" domain={[C.limits.minPaid, C.limits.maxPaid]} tick={{ fill: P.text, fontSize: 11 }} tickCount={8} />
          <YAxis tickFormatter={kUsd} tick={{ fill: P.text, fontSize: 11 }} width={52} />
          {!print && (
            <Tooltip
              formatter={(v: number) => [usd(v), "Result"]}
              labelFormatter={(l: number) => `${l.toLocaleString()} paid`}
              contentStyle={{ backgroundColor: DARK, border: `1px solid ${GOLD}`, borderRadius: 8, fontSize: 12 }}
            />
          )}
          <ReferenceLine y={0} stroke={P.zero} strokeWidth={1.5} />
          <ReferenceLine x={ATTENDANCE_GOALS.breakEven} stroke={P.line} strokeDasharray="4 4" label={{ value: `${ATTENDANCE_GOALS.breakEven} goal`, position: "top", fill: P.text, fontSize: 10 }} />
          <ReferenceLine x={ATTENDANCE_GOALS.scholarship} stroke={P.line} strokeDasharray="4 4" label={{ value: `${ATTENDANCE_GOALS.scholarship.toLocaleString()} goal`, position: "top", fill: P.text, fontSize: 10 }} />
          <Line type="monotone" dataKey="net" stroke={`url(#${gid})`} strokeWidth={3} dot={false} isAnimationActive={!print} />
          <ReferenceDot x={inputs.paid} y={nowNet} r={6} fill={P.line} stroke={print ? "#fff" : DARK} strokeWidth={2} />
        </LineChart>
      </Frame>
      <figcaption className="mt-1 text-xs" style={{ color: P.text }}>
        Green is a surplus, red is a deficit. The dot is your current setting: {inputs.paid.toLocaleString()} paid, {usd(nowNet)}.
      </figcaption>
    </figure>
  );
}

/* ---------- graph 2: where the money comes from and goes ---------- */

const incomeParts = (r: TbarResult) => [
  { label: "Tickets", value: r.revenue.basic + r.revenue.allAccess + r.revenue.vip },
  { label: "Sponsors", value: r.revenue.corporate + r.revenue.gold + r.revenue.platinum + r.revenue.diamond },
  { label: "Vendor fees", value: r.revenue.vendors },
  { label: "Gifts and university cash", value: r.revenue.affiliates + r.revenue.underwriting },
];
const costParts = (r: TbarResult) => [
  { label: "Shared costs", value: r.expenses.shared },
  { label: "Tailgate spaces", value: r.expenses.tailgateSpace },
  { label: "All Access and VIP packages", value: r.expenses.allAccessPackages + r.expenses.vipPackages },
  { label: "Supplies, sponsors, booths and volunteers", value: r.expenses.basicSupplies + r.expenses.sponsorFulfillment + r.expenses.boothServices + r.expenses.showExtras + r.expenses.studentVolunteer + r.expenses.committedLostSponsors },
  { label: "Contingency and card fees", value: r.expenses.contingency + r.expenses.processing },
];

export function MoneyMix({ r, print }: { r: TbarResult; print?: boolean }) {
  const P = print ? PRINT : SCREEN;
  const max = Math.max(r.revenue.total, r.expenses.total, 1);
  const rows = [
    { title: "Money in", total: r.revenue.total, parts: incomeParts(r) },
    { title: "Money out", total: r.expenses.total, parts: costParts(r) },
  ];
  return (
    <div className="space-y-5">
      {rows.map((row) => (
        <div key={row.title}>
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-bold">{row.title}</span>
            <span className="font-bold tabular-nums">{usd(row.total)}</span>
          </div>
          <div className="mt-1 flex h-6 overflow-hidden rounded" style={{ width: `${(row.total / max) * 100}%`, backgroundColor: print ? "#eee" : "rgb(2 44 34)" }}
            role="img" aria-label={`${row.title}: ${row.parts.map((p) => `${p.label} ${usd(p.value)}`).join(", ")}`}>
            {row.parts.map((p, i) => p.value > 0 && (
              <div key={p.label} title={`${p.label}: ${usd(p.value)}`} style={{ width: `${(p.value / Math.max(row.total, 1)) * 100}%`, backgroundColor: SEGMENTS[i] }} />
            ))}
          </div>
          <ul className="mt-2 grid gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
            {row.parts.map((p, i) => (
              <li key={p.label} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: SEGMENTS[i] }} />{p.label}</span>
                <span className="tabular-nums" style={{ color: P.text }}>{usd(p.value)} · {pct(p.value / Math.max(row.total, 1))}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="text-sm font-bold">
        Difference: <span className="tabular-nums" style={{ color: r.net >= 0 ? P.pos : P.neg }}>{r.net >= 0 ? "ahead " : "short "}{usd(Math.abs(r.net))}</span>
      </p>
    </div>
  );
}

/* ---------- graph 3: six scenarios compared ---------- */

export function ScenarioBars({ cuts, active, onPick, print }: { cuts: ScopeCut[]; active?: PresetKey; onPick?: (k: PresetKey) => void; print?: boolean }) {
  const P = print ? PRINT : SCREEN;
  const data = useMemo(() => PRESETS.map((p) => ({ key: p.key, label: p.label.replace(": Starting Scenario", ": start"), net: Math.round(computeTbar(presetInputs(p.key, cuts)).net) })).map((d) => ({ ...d, label: `${d.label}: ${usd(d.net)}` })), [cuts]);
  return (
    <figure aria-label={`Six scenarios: ${data.map((d) => d.label).join(", ")}`}>
      <Frame print={print} height={280}>
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 4 }}>
          <CartesianGrid stroke={P.grid} strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" tickFormatter={kUsd} tick={{ fill: P.text, fontSize: 11 }} />
          <YAxis type="category" dataKey="label" width={170} tick={{ fill: P.text, fontSize: 11 }} />
          <ReferenceLine x={0} stroke={P.zero} />
          {!print && (
            <Tooltip cursor={{ fill: "rgba(255,255,255,0.05)" }} formatter={(v: number) => [usd(v), "Result"]}
              contentStyle={{ backgroundColor: DARK, border: `1px solid ${GOLD}`, borderRadius: 8, fontSize: 12 }} />
          )}
          <Bar dataKey="net" isAnimationActive={!print} radius={3} cursor={onPick ? "pointer" : undefined}
            onClick={(d: { key?: PresetKey }) => d?.key && onPick?.(d.key)}>
            {data.map((d) => (
              <Cell key={d.key} fill={d.net >= 0 ? P.pos : P.neg} stroke={active === d.key ? P.line : undefined} strokeWidth={active === d.key ? 3 : 0} />
            ))}
          </Bar>
        </BarChart>
      </Frame>
      <figcaption className="mt-1 text-xs" style={{ color: P.text }}>
        Each bar uses that scenario's starting settings, not your slider changes.{onPick && !print ? " Click a bar to load it." : ""}
      </figcaption>
    </figure>
  );
}

/* ---------- table 1: crowd sizes ---------- */

const CROWDS = [600, ATTENDANCE_GOALS.breakEven, 800, ATTENDANCE_GOALS.scholarship, 1200, 1500];
type CrowdRow = { paid: number; income: number; costs: number; result: number; gift: number };
type CrowdKey = keyof CrowdRow;
const CROWD_COLS: { key: CrowdKey; label: string }[] = [
  { key: "paid", label: "Paid" }, { key: "income", label: "Money in" }, { key: "costs", label: "Money out" },
  { key: "result", label: "Result" }, { key: "gift", label: "To scholarship" },
];

export function CrowdTable({ inputs, onPick, print }: { inputs: TbarInputs; onPick?: (paid: number) => void; print?: boolean }) {
  const P = print ? PRINT : SCREEN;
  const [sort, setSort] = useState<{ key: CrowdKey; dir: 1 | -1 }>({ key: "paid", dir: 1 });
  const rows = useMemo<CrowdRow[]>(() => CROWDS.filter((p) => p <= C.limits.maxPaid).map((paid) => {
    const r = computeTbar({ ...inputs, paid });
    return { paid, income: r.revenue.total, costs: r.expenses.total, result: r.net, gift: resultSplit(r).scholarship };
  }), [inputs]);
  const sorted = print ? rows : [...rows].sort((a, b) => (a[sort.key] - b[sort.key]) * sort.dir);
  const clickSort = (key: CrowdKey) => setSort((s) => ({ key, dir: s.key === key ? (s.dir === 1 ? -1 : 1) : key === "paid" ? 1 : -1 }));
  return (
    <div className="overflow-x-auto">
      <table className={`w-full ${print ? "text-sm" : "min-w-[22rem] text-xs"}`}>
        <thead>
          <tr className="text-left" style={{ color: P.text }}>
            {CROWD_COLS.map((c) => (
              <th key={c.key} className={`whitespace-nowrap py-1.5 font-semibold ${c.key === "paid" ? "pr-2" : "pl-2 text-right"}`}
                aria-sort={!print && sort.key === c.key ? (sort.dir === 1 ? "ascending" : "descending") : undefined}>
                {print ? c.label : (
                  <button type="button" onClick={() => clickSort(c.key)} className="inline-flex items-center gap-1 hover:underline">
                    {c.label}<span aria-hidden="true">{sort.key === c.key ? (sort.dir === 1 ? "▲" : "▼") : "↕"}</span>
                  </button>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => {
            const current = row.paid === inputs.paid;
            const label = row.paid === ATTENDANCE_GOALS.breakEven ? "Break-even goal" : row.paid === ATTENDANCE_GOALS.scholarship ? "Scholarship goal" : "";
            return (
              <tr key={row.paid}
                onClick={print ? undefined : () => onPick?.(row.paid)}
                onKeyDown={print ? undefined : (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPick?.(row.paid); } }}
                tabIndex={print ? undefined : 0}
                aria-label={print ? undefined : `Load ${row.paid} paid into the calculator`}
                className={`border-t ${print ? "border-neutral-300" : "cursor-pointer border-emerald-900 transition-colors hover:bg-emerald-900/40 focus-visible:bg-emerald-900/40 focus-visible:outline-none"}`}
                style={current && !print ? { backgroundColor: "rgba(234,179,8,0.12)" } : undefined}>
                <td className="py-1.5 pr-2 font-bold tabular-nums">
                  {row.paid.toLocaleString()}
                  {label && <span className="block text-[10px] font-normal" style={{ color: print ? PRINT.text : GOLD }}>{label}</span>}
                  {current && !print && <span className="block text-[10px] font-normal" style={{ color: GOLD }}>Loaded now</span>}
                </td>
                <td className="py-1.5 pl-2 text-right tabular-nums">{usd(row.income)}</td>
                <td className="py-1.5 pl-2 text-right tabular-nums">{usd(row.costs)}</td>
                <td className="py-1.5 pl-2 text-right font-bold tabular-nums" style={{ color: row.result >= 0 ? P.pos : P.neg }}>{usd(row.result)}</td>
                <td className="py-1.5 pl-2 text-right tabular-nums">{row.gift > 0 ? usd(row.gift) : "none"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-2 text-xs" style={{ color: P.text }}>
        Uses your current sponsors, costs and ticket mix; only the crowd changes. Any surplus first funds the $20,000 scholarship goal (VIP set-aside included), then $10,000 for the next T-BAR.
      </p>
    </div>
  );
}

/* ---------- table 2: full breakdown ---------- */

export const BREAKDOWN: { label: string; get: (r: TbarResult) => number; group: "Revenue" | "Expenses" }[] = [
  { group: "Revenue", label: "Basic registrations", get: (r) => r.revenue.basic },
  { group: "Revenue", label: "All Access registrations", get: (r) => r.revenue.allAccess },
  { group: "Revenue", label: "VIP Passes", get: (r) => r.revenue.vip },
  { group: "Revenue", label: "Corporate sponsors", get: (r) => r.revenue.corporate },
  { group: "Revenue", label: "Gold sponsors", get: (r) => r.revenue.gold },
  { group: "Revenue", label: "Platinum sponsors", get: (r) => r.revenue.platinum },
  { group: "Revenue", label: "Diamond sponsors", get: (r) => r.revenue.diamond },
  { group: "Revenue", label: "Vendor fees (booths, food trucks, tents)", get: (r) => r.revenue.vendors },
  { group: "Revenue", label: "Affiliate gifts", get: (r) => r.revenue.affiliates },
  { group: "Revenue", label: "University or OUAA cash", get: (r) => r.revenue.underwriting },
  { group: "Expenses", label: "Shared costs (after in-kind offsets)", get: (r) => r.expenses.shared },
  { group: "Expenses", label: "Tailgate party spaces (extra to shared costs)", get: (r) => r.expenses.tailgateSpace },
  { group: "Expenses", label: "All Access packages, including sponsor passes", get: (r) => r.expenses.allAccessPackages },
  { group: "Expenses", label: "VIP packages (All Access plus VIP extras)", get: (r) => r.expenses.vipPackages },
  { group: "Expenses", label: "VIP Urban Scholarship gift ($100 per VIP Pass)", get: (r) => r.expenses.vipScholarship },
  { group: "Expenses", label: "Basic supplies", get: (r) => r.expenses.basicSupplies },
  { group: "Expenses", label: "Sponsor fulfillment", get: (r) => r.expenses.sponsorFulfillment },
  { group: "Expenses", label: "Vendor booth services", get: (r) => r.expenses.boothServices },
  { group: "Expenses", label: "Extra talent show guests", get: (r) => r.expenses.showExtras },
  { group: "Expenses", label: "Student and volunteer support", get: (r) => r.expenses.studentVolunteer },
  { group: "Expenses", label: "Costs still owed for lost sponsors", get: (r) => r.expenses.committedLostSponsors },
  { group: "Expenses", label: "10% contingency", get: (r) => r.expenses.contingency },
  { group: "Expenses", label: "Card and processing fees", get: (r) => r.expenses.processing },
];

type BdFilter = "all" | "Revenue" | "Expenses";
type BdSort = "line" | "amount" | "change";

export function BreakdownTable({ r, base, baseLabel, print }: { r: TbarResult; base: TbarResult; baseLabel: string; print?: boolean }) {
  const P = print ? PRINT : SCREEN;
  const [filter, setFilter] = useState<BdFilter>("all");
  const [sort, setSort] = useState<BdSort>("line");
  const groups = (["Revenue", "Expenses"] as const).filter((g) => print || filter === "all" || filter === g);
  const rowsFor = (g: "Revenue" | "Expenses") => {
    const rows = BREAKDOWN.filter((b) => b.group === g).map((b) => ({ label: b.label, now: b.get(r), was: b.get(base) }));
    if (print || sort === "line") return rows;
    return rows.sort((a, b) => sort === "amount" ? b.now - a.now : Math.abs(b.now - b.was) - Math.abs(a.now - a.was));
  };
  const chip = (active: boolean) => `rounded-full border px-3 py-1 text-xs font-bold transition-colors ${active ? "" : "border-emerald-700 hover:bg-emerald-900/40"}`;
  const chipStyle = (active: boolean) => (active ? { borderColor: GOLD, backgroundColor: GOLD, color: DARK } : undefined);
  return (
    <div>
      {!print && (
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1" role="group" aria-label="Show lines">
            {([["all", "All"], ["Revenue", "Money in"], ["Expenses", "Money out"]] as [BdFilter, string][]).map(([k, l]) => (
              <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)} className={chip(filter === k)} style={chipStyle(filter === k)}>{l}</button>
            ))}
          </div>
          <label className="ml-auto flex items-center gap-2 text-xs">
            Sort by
            <select value={sort} onChange={(e) => setSort(e.target.value as BdSort)} className="rounded-md border border-emerald-700 px-2 py-1 text-xs" style={{ backgroundColor: CARD }}>
              <option value="line">Budget order</option>
              <option value="amount">Largest amount</option>
              <option value="change">Biggest change</option>
            </select>
          </label>
        </div>
      )}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[28rem] text-xs">
          <thead>
            <tr className="text-left" style={{ color: P.text }}>
              <th className="py-1 pr-2 font-semibold">Line</th>
              <th className="py-1 text-right font-semibold">This scenario</th>
              <th className="py-1 text-right font-semibold">{baseLabel}</th>
              <th className="py-1 text-right font-semibold">Change</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => (
              <Fragment key={g}>
                <tr><td colSpan={4} className="pb-1 pt-3 font-bold uppercase tracking-widest" style={{ color: print ? PRINT.line : GOLD }}>{g === "Revenue" ? "Money in" : "Money out"}</td></tr>
                {rowsFor(g).map((b) => {
                  const d = b.now - b.was;
                  const same = Math.abs(d) < 0.5;
                  return (
                    <tr key={b.label} className={`border-b ${print ? "border-neutral-200" : "border-emerald-900"}`}>
                      <td className="py-1 pr-2">{b.label}</td>
                      <td className="py-1 text-right tabular-nums">{usd(b.now)}</td>
                      <td className="py-1 text-right tabular-nums" style={{ color: P.text }}>{usd(b.was)}</td>
                      <td className="py-1 text-right font-semibold tabular-nums" style={{ color: same ? undefined : (g === "Revenue" ? d > 0 : d < 0) ? P.pos : P.neg }}>
                        {same ? "none" : `${d > 0 ? "+" : ""}${usd(d)}`}
                      </td>
                    </tr>
                  );
                })}
              </Fragment>
            ))}
            <tr className="font-bold">
              <td className="pt-2">Operating result</td>
              <td className="pt-2 text-right tabular-nums" style={{ color: r.net >= 0 ? P.pos : P.neg }}>{usd(r.net, true)}</td>
              <td className="pt-2 text-right tabular-nums" style={{ color: P.text }}>{usd(base.net, true)}</td>
              <td className="pt-2 text-right tabular-nums">{`${r.net - base.net >= 0 ? "+" : ""}${usd(r.net - base.net)}`}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------- how the numbers are worked out ---------- */

export function HowTheNumbersWork({ print }: { print?: boolean }) {
  const sim = SIM_DEFAULTS;
  const items: [string, ReactNode][] = [
    ["Money in", <>Tickets sold in each buying window times that window's price (early bird, regular, at the door), plus sponsors, vendor fees, affiliate gifts and any university cash. Sponsors are counted at their full level price.</>],
    ["Money out", <>Shared costs and the tailgate spaces, the cost of every All Access package (sponsor passes included), Basic supplies, sponsor, booth and volunteer costs, a {pct(C.costs.contingencyRate)} contingency, and card fees of {pct(C.processing.card.rate)} plus ${C.processing.card.perTransaction.toFixed(2)} for each card payment.</>],
    ["Result and break-even", <>The result is money in minus money out. Break-even is the smallest paid crowd where money in covers every cost, with sponsors, prices and costs held where you set them.</>],
    ["Scholarship gift", <>${C.vip.scholarshipPerPass} of every VIP Pass goes to the scholarship, even if the reunion runs short, and counts toward the ${"$"}{C.paymentPlans.scholarshipGoal.toLocaleString("en-US")} goal. Any surplus tops the scholarship up to that goal, then funds up to ${"$"}{C.paymentPlans.nextReserve.toLocaleString("en-US")} for the next T-BAR. The OHIO Match adds {Math.round(C.paymentPlans.ohioMatchRate * 100)} cents for each surplus scholarship dollar.</>],
    ["Monte Carlo simulation", <>The calculator replays the reunion {sim.trials.toLocaleString()} times. Each time it picks a different crowd, from {pct(sim.demandLow)} to {pct(sim.demandHigh)} of the paid number you set, and a different share of Corporate sponsors who actually sign, from {pct(sim.corporateLow)} to {pct(sim.corporateHigh)}. It then counts how often T-BAR came out ahead, the typical (median) result, and the 1-in-10 worst case. These are odds based on your assumptions, not a promise.</>],
  ];
  return (
    <dl className={`grid gap-3 ${print ? "grid-cols-1" : "md:grid-cols-2"}`}>
      {items.map(([t, d]) => (
        <div key={t} className={`rounded-lg border p-3 ${print ? "border-neutral-300" : "border-emerald-800"}`} style={print ? undefined : { backgroundColor: CARD }}>
          <dt className="text-sm font-bold" style={{ color: print ? PRINT.line : GOLD }}>{t}</dt>
          <dd className="mt-1 text-xs" style={{ color: print ? PRINT.text : "#d1fae5" }}>{d}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- printable scenario report ---------- */

export function TbarPrintReport({ inputs, r, base, baseLabel, adjusted, cuts, breakEvenText }: {
  inputs: TbarInputs; r: TbarResult; base: TbarResult; baseLabel: string; adjusted: boolean; cuts: ScopeCut[]; breakEvenText: string;
}) {
  const split = resultSplit(r);
  const regularShare = Math.max(0, 1 - inputs.earlyShare - inputs.onsiteShare);
  const settings: [string, string][] = [
    ["Paid registrations", `${inputs.paid.toLocaleString()} (${r.basic.toLocaleString()} Basic, ${r.allAccess.toLocaleString()} All Access, ${r.vip.toLocaleString()} VIP)`],
    ["When people buy", `${pct(inputs.earlyShare)} early bird, ${pct(regularShare)} regular, ${pct(inputs.onsiteShare)} at the door`],
    ["Sponsors", `${inputs.corporate} Corporate, ${inputs.gold} Gold, ${inputs.platinum} Platinum, ${inputs.diamond} Diamond`],
    ["University or OUAA cash", usd(inputs.underwriting)],
    ["Shared cost cap", usd(inputs.sharedCap)],
    ["Tailgate party spaces", usd(inputs.tailgateSpace)],
    ["Vendors", `${inputs.foodTrucks} food trucks, ${inputs.merchTents} merchandise tents, ${inputs.vendors} Bobcat-owned booths (${vendorCount(inputs)} total, ${pct(inputs.vendorEarlyShare)} at early bird)`],
    ["Affiliate gifts", `${inputs.affiliateGifts} at ${usd(inputs.affiliateGift)} each`],
    ["In-kind offsets", usd(inputs.inKindOffset)],
    ["Event headcount", `${(r.paid + r.sponsorPasses).toLocaleString()} (${r.paid.toLocaleString()} paid plus ${r.sponsorPasses} sponsor passes)`],
  ];
  const today = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const Block = ({ title, children }: { title: string; children: ReactNode }) => (
    <section className="tbar-print-block mt-5">
      <h2 className="mb-2 border-b border-neutral-300 pb-1 text-sm font-bold uppercase tracking-widest" style={{ color: PRINT.line }}>{title}</h2>
      {children}
    </section>
  );
  return createPortal(
    <div className="tbar-print-root">
      <header className="border-b-2 pb-3" style={{ borderColor: PRINT.line }}>
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: PRINT.line }}>Akron-Canton Ebony Bobcat Network</p>
        <h1 className="mt-1 text-2xl font-extrabold">T-BAR 2028 Scenario Report</h1>
        <p className="text-sm">Templeton-Blackburn Alumni Reunion, proposed August 25 to 27, 2028</p>
        <p className="mt-2 text-sm"><b>Scenario:</b> {baseLabel}{adjusted ? " (adjusted)" : ""} · <b>Prepared:</b> {today}</p>
      </header>

      <section className="tbar-print-block mt-4 grid grid-cols-4 gap-3">
        {[
          ["Result", `${r.net >= 0 ? "Surplus" : "Deficit"} ${usd(r.net, true)}`, r.net >= 0 ? PRINT.pos : PRINT.neg],
          ["Break-even", breakEvenText, undefined],
          ["Operating margin", pct(r.margin), undefined],
          ["To Urban Scholarship", split.scholarship > 0 ? `${usd(split.scholarship)} (+${usd(split.ohioMatch)} match)` : "none", undefined],
        ].map(([l, v, c]) => (
          <div key={l} className="rounded border border-neutral-300 p-2">
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: PRINT.text }}>{l}</p>
            <p className="mt-0.5 text-base font-extrabold tabular-nums" style={{ color: c }}>{v}</p>
          </div>
        ))}
      </section>

      <Block title="Settings used">
        <table className="w-full text-xs">
          <tbody>
            {settings.map(([k, v]) => (
              <tr key={k} className="border-b border-neutral-200">
                <td className="w-48 py-1 pr-3 font-semibold">{k}</td>
                <td className="py-1">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Block>

      <Block title="Break-even curve"><BreakEvenCurve inputs={inputs} print /></Block>
      <Block title="Where the money comes from and goes"><MoneyMix r={r} print /></Block>
      <Block title="Six scenarios compared"><ScenarioBars cuts={cuts} print /></Block>
      <Block title="Crowd size table"><CrowdTable inputs={inputs} print /></Block>
      <Block title="Full breakdown"><BreakdownTable r={r} base={base} baseLabel={baseLabel} print /></Block>
      <Block title="How the numbers are worked out"><HowTheNumbersWork print /></Block>

      <p className="tbar-print-block mt-5 rounded border border-neutral-400 p-3 text-xs">
        <b>Planning estimates only.</b> Prices, dates, sponsor levels, vendor fees and Reduced Scope amounts are proposed and not yet approved by the T-BAR Committee, the Ebony Bobcat Network or Ohio University. Results assume sponsors pay as planned. Not a forecast or a guarantee.
      </p>
    </div>,
    document.body,
  );
}
