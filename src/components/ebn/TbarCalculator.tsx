import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Slider } from "@/components/ui/slider";
import { ChevronDown } from "lucide-react";
import { EBN_THEME } from "@/lib/ebnLinks";
import {
  BASELINE, HISTORY, PRESETS, REDUCED_SCOPE_CUTS, SIM_DEFAULTS, TBAR_CONFIG,
  applyScopeCuts, attendanceScenarios, noBigSponsorInputs, scholarshipGoalCounts, breakEven, computeTbar, vendorCount, describeBreakEven, paidNeededFor, presetInputs, simulate, stressTests, suggestedCapFor,
  type PresetKey, type ScopeCut, type SimSettings, type TbarInputs, type TbarResult,
} from "@/lib/tbarFinance";

const { GOLD, DARK, CARD } = EBN_THEME;
const POS = "#4ade80";
const NEG = "#f87171";
const C = TBAR_CONFIG;

export const money = (n: number, cents = false) => {
  const s = Math.abs(n).toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 });
  return n < 0 ? `-${s}` : s;
};
const pct = (n: number) => `${Math.round(n * 100)}%`;
const tone = (n: number) => (n >= 0 ? POS : NEG);

export type HistoryInfo = { source: string; years: string; basis: string; average_loss: number; verified: boolean };

/* ---------- inputs ---------- */

function NumField({ value, min, max, step, onChange, label, prefix, suffix }: {
  value: number; min: number; max: number; step: number; onChange: (v: number) => void; label: string; prefix?: string; suffix?: string;
}) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  const commit = () => {
    const v = Number(draft.replace(/[$,%\s]/g, ""));
    if (Number.isFinite(v)) onChange(Math.min(max, Math.max(min, Math.round(v / step) * step)));
    else setDraft(String(value));
  };
  return (
    <span className="flex items-center gap-1 rounded-md border border-emerald-700 px-2" style={{ backgroundColor: CARD }}>
      {prefix && <span className="text-xs text-emerald-300">{prefix}</span>}
      <input
        type="number"
        inputMode="decimal"
        aria-label={`${label} (number)`}
        className="w-20 bg-transparent py-1 text-right text-sm font-bold tabular-nums outline-none [appearance:textfield] focus-visible:ring-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        style={{ color: GOLD }}
        value={draft}
        min={min}
        max={max}
        step={step}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === "Enter") commit(); }}
      />
      {suffix && <span className="text-xs text-emerald-300">{suffix}</span>}
    </span>
  );
}

function Control({ label, value, min, max, step, onChange, hint, prefix, suffix, extra }: {
  label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void;
  hint?: string; prefix?: string; suffix?: string; extra?: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold">{label}</span>
        <NumField value={value} min={min} max={max} step={step} onChange={onChange} label={label} prefix={prefix} suffix={suffix} />
      </div>
      <Slider className="mt-2" value={[Math.min(max, Math.max(min, value))]} min={min} max={max} step={step} onValueChange={([v]) => onChange(v)} aria-label={label} />
      {hint && <p className="mt-1 text-xs text-emerald-300">{hint}</p>}
      {extra}
    </div>
  );
}

function Stat({ label, value, color, sub }: { label: string; value: string; color?: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-emerald-800 p-3" style={{ backgroundColor: DARK }}>
      <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">{label}</p>
      <p className="mt-1 text-lg font-extrabold tabular-nums" style={{ color }}>{value}</p>
      {sub && <p className="mt-0.5 text-[11px] text-emerald-300">{sub}</p>}
    </div>
  );
}

const H3 = ({ children }: { children: React.ReactNode }) => (
  <h3 className="text-sm font-bold uppercase tracking-widest" style={{ color: GOLD }}>{children}</h3>
);

function GroupHead({ title, sub, first }: { title: string; sub: string; first?: boolean }) {
  return (
    <div className={first ? "" : "border-t border-emerald-800 pt-5"}>
      <H3>{title}</H3>
      <p className="mt-0.5 text-xs text-emerald-300">{sub}</p>
    </div>
  );
}

/* ---------- results ---------- */

function RevenueExpenseChart({ r }: { r: TbarResult }) {
  const max = Math.max(r.revenue.total, r.expenses.total, 1);
  const rows = [
    { label: "Revenue", value: r.revenue.total, color: POS },
    { label: "Expenses", value: r.expenses.total, color: NEG },
  ];
  return (
    <figure aria-label={`Revenue ${money(r.revenue.total)} compared with expenses ${money(r.expenses.total)}`}>
      <div className="space-y-2">
        {rows.map((row) => (
          <div key={row.label} className="grid grid-cols-[5rem_1fr_6rem] items-center gap-2 text-xs">
            <span className="font-semibold">{row.label}</span>
            <div className="h-5 rounded bg-emerald-950">
              <div className="h-5 rounded" style={{ width: `${(row.value / max) * 100}%`, backgroundColor: row.color }} />
            </div>
            <span className="text-right font-bold tabular-nums">{money(row.value)}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}

function TailgateSwitch({ inputs, onPick }: { inputs: TbarInputs; onPick: (v: number) => void }) {
  const options = [
    { v: C.costs.tailgateSpace, label: "Tailgate area", sub: "University spaces" },
    { v: C.costs.tailgateAlternative, label: "Lower-cost option", sub: "If we can't get the tailgate area" },
  ];
  return (
    <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Tailgate space options">
      {options.map((o) => {
        const active = inputs.tailgateSpace === o.v;
        const net = computeTbar({ ...inputs, tailgateSpace: o.v }).net;
        return (
          <button key={o.v} type="button" onClick={() => onPick(o.v)} aria-pressed={active}
            className="rounded-lg border p-2 text-left transition-colors hover:bg-emerald-900/40"
            style={{ borderColor: active ? GOLD : "rgb(6 95 70)", backgroundColor: CARD }}>
            <span className="block text-xs font-bold" style={{ color: active ? GOLD : undefined }}>{o.label}: {money(o.v)}</span>
            <span className="block text-[11px] text-emerald-300">{o.sub}</span>
            <span className="mt-1 block text-sm font-extrabold tabular-nums" style={{ color: tone(net) }}>{net >= 0 ? "Ahead " : "Short "}{money(Math.abs(net))}</span>
          </button>
        );
      })}
    </div>
  );
}

const BREAKDOWN: { label: string; get: (r: TbarResult) => number; group: "Revenue" | "Expenses" }[] = [
  { group: "Revenue", label: "Basic registrations", get: (r) => r.revenue.basic },
  { group: "Revenue", label: "All Access registrations", get: (r) => r.revenue.allAccess },
  { group: "Revenue", label: "Corporate sponsors", get: (r) => r.revenue.corporate },
  { group: "Revenue", label: "Gold sponsors ($5,228)", get: (r) => r.revenue.gold },
  { group: "Revenue", label: "Platinum sponsors ($10,228)", get: (r) => r.revenue.platinum },
  { group: "Revenue", label: "Diamond sponsors", get: (r) => r.revenue.diamond },
  { group: "Revenue", label: "Vendor fees (booths, food trucks, tents)", get: (r) => r.revenue.vendors },
  { group: "Revenue", label: "Affiliate gifts", get: (r) => r.revenue.affiliates },
  { group: "Revenue", label: "University or OUAA cash", get: (r) => r.revenue.underwriting },
  { group: "Expenses", label: "Shared costs (after in-kind offsets)", get: (r) => r.expenses.shared },
  { group: "Expenses", label: "Tailgate party spaces (extra to shared costs)", get: (r) => r.expenses.tailgateSpace },
  { group: "Expenses", label: "All Access packages, including sponsor passes", get: (r) => r.expenses.allAccessPackages },
  { group: "Expenses", label: "Basic supplies", get: (r) => r.expenses.basicSupplies },
  { group: "Expenses", label: "Sponsor fulfillment", get: (r) => r.expenses.sponsorFulfillment },
  { group: "Expenses", label: "Vendor booth services", get: (r) => r.expenses.boothServices },
  { group: "Expenses", label: "Extra talent show guests", get: (r) => r.expenses.showExtras },
  { group: "Expenses", label: "Student and volunteer support", get: (r) => r.expenses.studentVolunteer },
  { group: "Expenses", label: "Costs still owed for lost sponsors", get: (r) => r.expenses.committedLostSponsors },
  { group: "Expenses", label: "10% contingency", get: (r) => r.expenses.contingency },
  { group: "Expenses", label: "Card and processing fees", get: (r) => r.expenses.processing },
];

function Breakdown({ r, base, baseLabel }: { r: TbarResult; base: TbarResult; baseLabel: string }) {
  return (
    <details className="rounded-xl border border-emerald-800 p-3" style={{ backgroundColor: DARK }}>
      <summary className="cursor-pointer text-sm font-bold" style={{ color: GOLD }}>See the full breakdown and what changed</summary>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[28rem] text-xs">
          <thead>
            <tr className="text-left text-emerald-300">
              <th className="py-1 pr-2 font-semibold">Line</th>
              <th className="py-1 text-right font-semibold">This scenario</th>
              <th className="py-1 text-right font-semibold">{baseLabel}</th>
              <th className="py-1 text-right font-semibold">Change</th>
            </tr>
          </thead>
          <tbody>
            {(["Revenue", "Expenses"] as const).map((g) => (
              <Fragment key={g}>
                <tr><td colSpan={4} className="pt-3 pb-1 font-bold uppercase tracking-widest" style={{ color: GOLD }}>{g}</td></tr>
                {BREAKDOWN.filter((b) => b.group === g).map((b) => {
                  const now = b.get(r), was = b.get(base), d = now - was;
                  return (
                    <tr key={b.label} className="border-b border-emerald-900">
                      <td className="py-1 pr-2">{b.label}</td>
                      <td className="py-1 text-right tabular-nums">{money(now)}</td>
                      <td className="py-1 text-right tabular-nums text-emerald-300">{money(was)}</td>
                      <td className="py-1 text-right font-semibold tabular-nums" style={{ color: Math.abs(d) < 0.5 ? undefined : (g === "Revenue" ? d > 0 : d < 0) ? POS : NEG }}>
                        {Math.abs(d) < 0.5 ? "none" : `${d > 0 ? "+" : ""}${money(d)}`}
                      </td>
                    </tr>
                  );
                })}
              </Fragment>
            ))}
            <tr className="font-bold">
              <td className="pt-2">Operating result</td>
              <td className="pt-2 text-right tabular-nums" style={{ color: tone(r.net) }}>{money(r.net, true)}</td>
              <td className="pt-2 text-right tabular-nums text-emerald-300">{money(base.net, true)}</td>
              <td className="pt-2 text-right tabular-nums">{`${r.net - base.net >= 0 ? "+" : ""}${money(r.net - base.net)}`}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </details>
  );
}

function PriceLadder({ r }: { r: TbarResult }) {
  return (
    <div className="rounded-lg border border-emerald-800 p-3" style={{ backgroundColor: CARD }}>
      <p className="text-sm font-bold" style={{ color: GOLD }}>Ticket prices by when people buy</p>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[24rem] text-xs">
          <thead>
            <tr className="text-left text-emerald-300">
              <th className="py-1 pr-2 font-semibold">When bought</th>
              <th className="py-1 text-right font-semibold">Basic</th>
              <th className="py-1 text-right font-semibold">All Access</th>
              <th className="py-1 text-right font-semibold">Tickets</th>
              <th className="py-1 text-right font-semibold">Money</th>
            </tr>
          </thead>
          <tbody>
            {r.windows.map((w) => (
              <tr key={w.key} className="border-b border-emerald-900">
                <td className="py-1.5 pr-2 font-semibold">{w.label}<span className="block text-[11px] font-normal text-emerald-300">{w.dates}</span></td>
                <td className="py-1.5 text-right tabular-nums">{money(w.basicPrice, true)}</td>
                <td className="py-1.5 text-right tabular-nums">{money(w.allAccessPrice, true)}</td>
                <td className="py-1.5 text-right tabular-nums">{(w.basicCount + w.allAccessCount).toLocaleString()}</td>
                <td className="py-1.5 text-right font-bold tabular-nums" style={{ color: GOLD }}>{money(w.money)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-emerald-300">
        At-the-door pricing starts July 26, 2028, the day all money is due, so that money cannot pay a bill that comes due earlier.
      </p>
    </div>
  );
}

function ScenarioCompare({ cuts }: { cuts: ScopeCut[] }) {
  const cols = [
    { label: "600 Baseline", inputs: presetInputs("baseline600") },
    { label: "One Diamond Sponsor Lost", inputs: presetInputs("diamondLost") },
    { label: "Reduced Scope", inputs: presetInputs("reducedScope", cuts) },
  ].map((c) => ({ ...c, r: computeTbar(c.inputs), be: breakEven(c.inputs) }));
  return (
    <div>
      <H3>Three T-BAR scenarios side by side</H3>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        {cols.map((c) => (
          <div key={c.label} className="rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
            <p className="font-bold">{c.label}</p>
            <dl className="mt-2 space-y-1 text-sm">
              <div className="flex justify-between"><dt className="text-emerald-300">Revenue</dt><dd className="tabular-nums">{money(c.r.revenue.total)}</dd></div>
              <div className="flex justify-between"><dt className="text-emerald-300">Expenses</dt><dd className="tabular-nums">{money(c.r.expenses.total)}</dd></div>
              <div className="flex justify-between font-bold"><dt>Result</dt><dd className="tabular-nums" style={{ color: tone(c.r.net) }}>{money(c.r.net)}</dd></div>
              <div className="flex justify-between"><dt className="text-emerald-300">Break-even</dt><dd className="tabular-nums">{c.be.kind === "count" ? `${c.be.paid} paid` : describeBreakEven(c.be, c.inputs.salesCapacity)}</dd></div>
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}

function AttendanceScenarios() {
  const cols = attendanceScenarios().map((c) => ({ ...c, r: computeTbar(c.inputs) }));
  return (
    <div>
      <H3>Break even, 800 and 1,200 registered</H3>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        {cols.map((c) => (
          <div key={c.key} className="rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
            <p className="font-bold">{c.label}</p>
            <p className="mt-1 text-xs text-emerald-300">{c.note}</p>
            <dl className="mt-2 space-y-1 text-sm">
              <div className="flex justify-between"><dt className="text-emerald-300">Paid registrations</dt><dd className="tabular-nums">{c.inputs.paid.toLocaleString()}</dd></div>
              <div className="flex justify-between"><dt className="text-emerald-300">Revenue</dt><dd className="tabular-nums">{money(c.r.revenue.total)}</dd></div>
              <div className="flex justify-between"><dt className="text-emerald-300">Expenses</dt><dd className="tabular-nums">{money(c.r.expenses.total)}</dd></div>
              <div className="flex justify-between font-bold"><dt>Result</dt><dd className="tabular-nums" style={{ color: tone(c.r.net) }}>{money(c.r.net)}</dd></div>
            </dl>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-emerald-300">All three keep 14 Corporate and 2 Diamond sponsors, 20 vendors and the seven affiliate gifts, with every ticket at early bird. The committee reports sponsors are signed.</p>
    </div>
  );
}

function HistoryCompare({ inputs, info }: { inputs: TbarInputs; info: HistoryInfo }) {
  const net = computeTbar(inputs).net;
  const rows = [...HISTORY.map((h) => ({ label: h.label, net: h.net, note: h.attendees ? `${h.attendees} attendees` : "budget" })), { label: "T-BAR 2028 (your settings)", net, note: `${inputs.paid} paid` }];
  const max = Math.max(...rows.map((r) => Math.abs(r.net)), info.average_loss, 1);
  return (
    <div>
      <H3>Compared with past Black Alumni Reunions</H3>
      {!info.verified && <p className="mt-1 text-xs font-bold" style={{ color: NEG }}>Committee only. Hidden from the public until a source, the years and the accounting basis are recorded below.</p>}
      <div className="mt-3 space-y-2">
        {rows.map((row) => (
          <div key={row.label} className="grid grid-cols-[8rem_1fr_6rem] items-center gap-2 text-xs sm:grid-cols-[12rem_1fr_7rem]">
            <span className="font-semibold">{row.label}<span className="block font-normal text-emerald-300">{row.note}</span></span>
            <div className="relative h-4 rounded bg-emerald-950">
              <div className="absolute inset-y-0 left-1/2 w-px bg-emerald-600" />
              <div className="absolute inset-y-0 rounded" style={{ backgroundColor: tone(row.net), width: `${(Math.abs(row.net) / max) * 50}%`, ...(row.net >= 0 ? { left: "50%" } : { right: "50%" }) }} />
            </div>
            <span className="text-right font-bold tabular-nums" style={{ color: tone(row.net) }}>{money(row.net)}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-emerald-300">
        Average historical loss: {money(-info.average_loss)}.
        {info.verified ? ` Source: ${info.source}. Years: ${info.years}. Basis: ${info.basis}.` : ""} Past figures are listed revenue less expenses, not amounts EBN owed.
      </p>
    </div>
  );
}

/* ---------- simulation ---------- */

function SimulationPanel({ inputs, committee, corporateReceived }: { inputs: TbarInputs; committee: boolean; corporateReceived: number }) {
  const [settings, setSettings] = useState<SimSettings>(SIM_DEFAULTS);
  const [useDiamond, setUseDiamond] = useState(false);
  const [diamondP, setDiamondP] = useState(0.6);
  const s: SimSettings = { ...settings, corporateReceived, diamondProbability: committee && useDiamond ? diamondP : null };
  const sim = useMemo(() => simulate(inputs, s), [inputs, s.seed, s.demandLow, s.demandHigh, s.corporateLow, s.corporateHigh, s.corporateReceived, s.diamondProbability]);
  const maxBin = Math.max(...sim.histogram.map((b) => b.count), 1);
  const set = (p: Partial<SimSettings>) => setSettings((prev) => ({ ...prev, ...p }));

  return (
    <div>
      <H3>Scenario simulation: {s.trials.toLocaleString()} trials</H3>
      <p className="mt-1 text-xs text-emerald-300">Each trial draws a registration count and a Corporate sponsor result from the ranges shown. The same draw is reused as you move sliders, so changes come from your assumptions. Use Run again for a new draw.</p>
      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">Assumptions used</p>
          {committee ? (
            <>
              <Control label="Lowest registration demand" value={Math.round(s.demandLow * 100)} min={50} max={100} step={5} suffix="%" onChange={(v) => set({ demandLow: v / 100 })} />
              <Control label="Highest registration demand" value={Math.round(s.demandHigh * 100)} min={100} max={150} step={5} suffix="%" onChange={(v) => set({ demandHigh: v / 100 })} />
              <Control label="Lowest Corporate pipeline close rate" value={Math.round(s.corporateLow * 100)} min={0} max={100} step={5} suffix="%" onChange={(v) => set({ corporateLow: Math.min(v / 100, s.corporateHigh) })} />
              <Control label="Highest Corporate pipeline close rate" value={Math.round(s.corporateHigh * 100)} min={0} max={100} step={5} suffix="%" onChange={(v) => set({ corporateHigh: Math.max(v / 100, s.corporateLow) })} />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={useDiamond} onChange={(e) => setUseDiamond(e.target.checked)} />
                Include Diamond uncertainty (committee per-sponsor estimate)
              </label>
              {useDiamond && <Control label="Chance each Diamond sponsor pays" value={Math.round(diamondP * 100)} min={0} max={100} step={5} suffix="%" onChange={(v) => setDiamondP(v / 100)} />}
            </>
          ) : (
            <ul className="space-y-1 text-sm">
              <li>Paid registrations: {pct(s.demandLow)} to {pct(s.demandHigh)} of {inputs.paid.toLocaleString()}, capped at {inputs.salesCapacity.toLocaleString()}</li>
              <li>Corporate sponsors: {pct(s.corporateLow)} to {pct(s.corporateHigh)} of the {inputs.corporate} in the pipeline close</li>
              <li>Diamond sponsors: held at {inputs.diamond}. Losing one is tested separately above.</li>
            </ul>
          )}
          <ul className="space-y-1 text-xs text-emerald-300">
            <li>Corporate cash already received and fixed: {Math.min(corporateReceived, inputs.corporate)}</li>
            <li>Late payments on signed commitments are tested in the committee cash plan.</li>
          </ul>
          <button type="button" onClick={() => set({ seed: Math.floor(Math.random() * 2 ** 31) })}
            className="rounded-md px-4 py-2 text-sm font-bold" style={{ backgroundColor: GOLD, color: DARK }}>
            Run again
          </button>
        </div>
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Trials with a surplus" value={pct(sim.shareSurplus)} color={sim.shareSurplus >= 0.5 ? POS : NEG} />
            <Stat label="Median result" value={money(sim.median)} color={tone(sim.median)} />
            <Stat label="10th percentile" value={money(sim.p10)} color={tone(sim.p10)} sub="1 in 10 trials did worse" />
          </div>
          <figure>
            <div className="flex h-24 items-end gap-1" aria-hidden="true">
              {sim.histogram.map((b, idx) => (
                <div key={idx} className="flex-1 rounded-t" style={{ height: `${(b.count / maxBin) * 100}%`, backgroundColor: tone((b.from + b.to) / 2), opacity: 0.85 }} />
              ))}
            </div>
            <div className="mt-1 flex justify-between text-[11px] text-emerald-300"><span>{money(sim.worst)}</span><span>{money(sim.best)}</span></div>
            <figcaption className="sr-only">
              Spread of {s.trials} trial results from {money(sim.worst)} to {money(sim.best)}.
              {sim.histogram.map((b) => ` ${money(b.from)} to ${money(b.to)}: ${b.count} trials.`).join("")}
            </figcaption>
          </figure>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">Largest tested downside</p>
            <ol className="mt-2 space-y-1 text-sm">
              {sim.drivers.map((d, idx) => (
                <li key={d.label} className="flex justify-between gap-2">
                  <span>{idx + 1}. {d.label}</span>
                  <span className="tabular-nums" style={{ color: d.change < 0 ? NEG : undefined }}>{d.change < 0 ? money(d.change) : "no loss"}</span>
                </li>
              ))}
            </ol>
          </div>
          <p className="text-xs text-emerald-300">These percentages describe outcomes under the ranges and funding assumptions shown. They are not a forecast or a guarantee.</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- explorer ---------- */

function NoBigSponsorGoals() {
  const goals = useMemo(() => scholarshipGoalCounts(noBigSponsorInputs()), []);
  const fmt = (n: number | null) => (n === null ? "Not reachable" : `${n.toLocaleString("en-US")} paid`);
  const rows: [string, number | null][] = [
    ["Break even", goals.breakEven],
    ["$5,000 scholarship gift", goals.gift5k],
    ["$10,000 scholarship gift", goals.gift10k],
  ];
  return (
    <div className="mt-3 rounded-xl border p-4" style={{ borderColor: GOLD, backgroundColor: DARK }} aria-label="Goals without Diamond or Platinum sponsors">
      <p className="text-sm font-bold" style={{ color: GOLD }}>Without Diamond or Platinum sponsors</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        {rows.map(([label, n]) => (
          <div key={label} className="rounded-lg border border-emerald-800 p-3">
            <span className="block text-[11px] uppercase tracking-wider text-emerald-300">{label}</span>
            <span className="mt-1 block text-lg font-bold">{fmt(n)}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-emerald-300">
        14 Corporate sponsors, $25,000 tailgate area, 70% early bird, 20% regular, 10% at the door. Try the $5,000 tailgate switch below to see how much it helps.
      </p>
    </div>
  );
}

export function TbarScenarioExplorer({ mode, corporateReceived = 0, history = null, reserveDefault = 10000 }: {
  mode: "public" | "committee"; corporateReceived?: number; history?: HistoryInfo | null; reserveDefault?: number;
}) {
  const committee = mode === "committee";
  const [inputs, setInputs] = useState<TbarInputs>(BASELINE);
  const [baseKey, setBaseKey] = useState<PresetKey>("baseline600");
  const [cuts, setCuts] = useState<ScopeCut[]>(REDUCED_SCOPE_CUTS);
  const [reserve, setReserve] = useState(reserveDefault);
  useEffect(() => setReserve(reserveDefault), [reserveDefault]);

  const set = (p: Partial<TbarInputs>) => setInputs((prev) => ({ ...prev, ...p }));
  const base = useMemo(() => presetInputs(baseKey, cuts), [baseKey, cuts]);
  const r = useMemo(() => computeTbar(inputs), [inputs]);
  const baseR = useMemo(() => computeTbar(base), [base]);
  const be = useMemo(() => breakEven(inputs), [inputs]);
  const reservePaid = useMemo(() => paidNeededFor(inputs, reserve), [inputs, reserve]);
  const tests = useMemo(() => stressTests(inputs, cuts), [inputs, cuts]);
  const suggested = suggestedCapFor(inputs.paid);
  const status = Math.abs(r.net) < 1 ? "Break-even" : r.net > 0 ? "Surplus" : "Deficit";
  const baseLabel = PRESETS.find((p) => p.key === baseKey)?.label ?? "Start";

  const loadPreset = (k: PresetKey) => { setBaseKey(k); setInputs(presetInputs(k, cuts)); };
  // A small result bar follows the visitor while the sliders are on screen but the result box is not.
  const resultRef = useRef<HTMLDivElement>(null);
  const slidersRef = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  useEffect(() => {
    const s = slidersRef.current, res = resultRef.current;
    if (!s || !res || typeof IntersectionObserver === "undefined") return;
    const vis = { sliders: false, result: true };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.target === s) vis.sliders = e.isIntersecting; else vis.result = e.isIntersecting; });
      setShowBar(vis.sliders && !vis.result);
    });
    io.observe(s); io.observe(res);
    return () => io.disconnect();
  }, []);
  const reset = () => { setCuts(REDUCED_SCOPE_CUTS); setBaseKey("baseline600"); setInputs(presetInputs("baseline600", REDUCED_SCOPE_CUTS)); setReserve(reserveDefault); };

  return (
    <div className="space-y-8">
      <ol className="grid gap-2 sm:grid-cols-3" aria-label="How to use this calculator">
        {[
          ["Pick a scenario", "Start from one of the six buttons below."],
          ["Move the sliders", "Change tickets, sponsors, costs or vendors. You can also type a number."],
          ["Read the result", "The green or red box shows whether T-BAR comes out ahead or short."],
        ].map(([t, d], i) => (
          <li key={t} className="flex gap-3 rounded-xl border border-emerald-800 p-3" style={{ backgroundColor: DARK }}>
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>{i + 1}</span>
            <span><span className="block text-sm font-bold">{t}</span><span className="block text-xs text-emerald-300">{d}</span></span>
          </li>
        ))}
      </ol>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="inline-block rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-widest" style={{ borderColor: GOLD, color: GOLD }}>
            Step 1: illustrative planning scenarios
          </p>
          <button type="button" onClick={reset} className="rounded-md border border-emerald-600 px-3 py-1 text-xs font-bold uppercase tracking-widest transition-colors hover:bg-emerald-900/40">
            Reset to start
          </button>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3" role="group" aria-label="Scenario presets">
          {PRESETS.map((p) => (
            <button key={p.key} type="button" onClick={() => loadPreset(p.key)} aria-pressed={baseKey === p.key}
              className="rounded-xl border p-3 text-left transition-colors hover:bg-emerald-900/40"
              style={{ borderColor: baseKey === p.key ? GOLD : "rgb(6 95 70)", backgroundColor: DARK }}>
              <span className="block text-sm font-bold" style={{ color: baseKey === p.key ? GOLD : undefined }}>{p.label}</span>
              <span className="mt-0.5 block text-[11px] text-emerald-300">{p.note}</span>
            </button>
          ))}
        </div>
        {baseKey === "noBigSponsors" && <NoBigSponsorGoals />}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div ref={slidersRef} className="space-y-5 rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">Step 2: move the sliders</p>
          <GroupHead title="Tickets" sub="How many people pay, and when they buy" first />
          <Control label="Paid registrations" value={inputs.paid} min={C.limits.minPaid} max={C.limits.maxPaid} step={10} onChange={(v) => set({ paid: v })}
            hint={`Planning floor ${C.limits.planningFloor}. Historical target ${C.limits.target}.`} />
          <PriceLadder r={r} />
          <Control label="Bought at early bird" value={Math.round(inputs.earlyShare * 100)} min={0} max={100} step={5} suffix="%"
            onChange={(v) => set({ earlyShare: v / 100, onsiteShare: Math.min(inputs.onsiteShare, 1 - v / 100) })}
            hint="The revised proposal priced every ticket at early bird, so the model starts there. Lower it to see what a normal sales curve adds." />
          <Control label="Bought at the door" value={Math.round(inputs.onsiteShare * 100)} min={0} max={100} step={5} suffix="%"
            onChange={(v) => set({ onsiteShare: v / 100, earlyShare: Math.min(inputs.earlyShare, 1 - v / 100) })}
            hint="Basic $60.00, All Access $350.80. Whatever is left between the two buys at regular price: Basic $40.80, All Access $300.80." />
          <GroupHead title="Sponsors and support" sub="Sponsor levels and any cash from the university" />
          <Control label="Corporate sponsors" value={inputs.corporate} min={0} max={C.sliders.corporateMax} step={1} onChange={(v) => set({ corporate: v })}
            hint={`${money(C.prices.corporate)} each, with two All Access passes. Full funding scenario: 14.`} />
          <Control label="Gold sponsors" value={inputs.gold} min={0} max={C.sliders.goldMax} step={1} onChange={(v) => set({ gold: v })}
            hint={`${money(C.prices.gold)} each, with ${C.costs.goldPasses} All Access passes. New tier, start: 0.`} />
          <Control label="Platinum sponsors" value={inputs.platinum} min={0} max={C.sliders.platinumMax} step={1} onChange={(v) => set({ platinum: v })}
            hint={`${money(C.prices.platinum)} each, with ${C.costs.platinumPasses} All Access passes. New tier, start: 0. Two Platinum net about the same as one Diamond.`} />
          <Control label="Diamond sponsors" value={inputs.diamond} min={0} max={C.sliders.diamondMax} step={1} onChange={(v) => set({ diamond: v })}
            hint={`${money(C.prices.diamond)} each, with ten All Access passes. Full funding scenario: 2.`} />
          <Control label="University or OUAA cash underwriting" value={inputs.underwriting} min={0} max={C.sliders.underwritingMax} step={1000} prefix="$" onChange={(v) => set({ underwriting: v })}
            hint="Unrestricted cash only. Campus space or services go under in-kind offsets." />
          <GroupHead title="Costs" sub="The main bills T-BAR has to cover" />
          <Control label="Shared fixed cost cap" value={inputs.sharedCap} min={C.sliders.sharedMin} max={C.sliders.sharedMax} step={1000} prefix="$" onChange={(v) => set({ sharedCap: v })}
            hint="Venue, talent, AV, security, transport, accessibility, signage, speakers and admin."
            extra={suggested && suggested !== inputs.sharedCap ? (
              <button type="button" onClick={() => set({ sharedCap: suggested })} className="mt-2 rounded-md border px-3 py-1 text-xs font-bold" style={{ borderColor: GOLD, color: GOLD }}>
                The proposal suggests {money(suggested)} at {inputs.paid.toLocaleString()} paid. Apply it
              </button>
            ) : null} />

          <Control label="Tailgate party spaces" value={inputs.tailgateSpace} min={0} max={60000} step={1000} prefix="$" onChange={(v) => set({ tailgateSpace: v })}
            hint="Extra to the shared cost cap. Being negotiated with the university at about $25,000; the lower-cost option is a planning estimate."
            extra={<TailgateSwitch inputs={inputs} onPick={(v) => set({ tailgateSpace: v })} />} />

          <GroupHead title="Vendors" sub="Food trucks, merchandise tents and Bobcat-owned business booths" />
          <div className="space-y-5 rounded-lg border border-emerald-800 p-3">
            <Control label="Food trucks" value={inputs.foodTrucks} min={0} max={20} step={1} onChange={(v) => set({ foodTrucks: v })}
              hint={`${money(C.prices.foodTruck.early)} early bird, ${money(C.prices.foodTruck.regular)} regular. Suggested fees, not yet approved.`} />
            <Control label="Merchandise tents (10 by 10)" value={inputs.merchTents} min={0} max={40} step={1} onChange={(v) => set({ merchTents: v })}
              hint={`${money(C.prices.merchTent.early)} early bird, ${money(C.prices.merchTent.regular)} regular. Suggested fees, not yet approved.`} />
            <Control label="Bobcat-owned business booths" value={inputs.vendors} min={0} max={60} step={1} onChange={(v) => set({ vendors: v })}
              hint={`${money(C.prices.vendor, true)} each all year. The proposal's 20 booths start here.`} />
            <Control label="Vendors booking at early bird" value={Math.round(inputs.vendorEarlyShare * 100)} min={0} max={100} step={5} suffix="%"
              onChange={(v) => set({ vendorEarlyShare: v / 100 })} hint="Food trucks and tents only. Early bird runs through December 31, 2027." />
            <p className="text-xs text-emerald-300">Every booth costs about {money(C.costs.booth)} to set up. Vendor fees total <b className="tabular-nums" style={{ color: GOLD }}>{money(r.revenue.vendors)}</b> from {vendorCount(inputs)} booths.</p>
          </div>

          <GroupHead title="Advanced" sub="Optional. Most people can leave these alone." />
          <details className="rounded-lg border border-emerald-800 p-3">
            <summary className="cursor-pointer text-sm font-bold" style={{ color: GOLD }}>Show advanced assumptions</summary>
            <div className="mt-4 space-y-5">
              <Control label="All Access share of paid registrations" value={Math.round(inputs.allAccessShare * 100)} min={0} max={100} step={5} suffix="%"
                onChange={(v) => set({ allAccessShare: v / 100 })} hint={`${r.basic} Basic and ${r.allAccess} All Access. Start: 60% Basic, 40% All Access.`} />
              <Control label="Affiliates giving" value={inputs.affiliateGifts} min={0} max={C.affiliates.count} step={1} onChange={(v) => set({ affiliateGifts: v })} hint="Start: all seven." />
              <Control label="Gift per affiliate" value={inputs.affiliateGift} min={0} max={1000} step={50} prefix="$" onChange={(v) => set({ affiliateGift: v })} hint="Start: $400." />
              <Control label="In-kind offsets (campus space or services)" value={inputs.inKindOffset} min={0} max={30000} step={500} prefix="$" onChange={(v) => set({ inKindOffset: v })}
                hint="Counts only when it replaces a budgeted shared cost. Never added to revenue." />
              <Control label="Direct cost per All Access package" value={inputs.allAccessCost} min={60} max={250} step={5} prefix="$" onChange={(v) => set({ allAccessCost: v })} hint="Start: $130." />
              <Control label="Direct cost per Basic registration" value={inputs.basicCost} min={0} max={30} step={1} prefix="$" onChange={(v) => set({ basicCost: v })} hint="Start: $5." />
              <Control label="Paid by card" value={Math.round(inputs.cardShare * 100)} min={0} max={100} step={5} suffix="%" onChange={(v) => set({ cardShare: v / 100 })}
                hint="Card: 3% plus $0.30 per transaction. Check or transfer: no fee. Start: 100%." />
              <Control label="Sales capacity (most paid registrations we can sell)" value={inputs.salesCapacity} min={200} max={3000} step={50} onChange={(v) => set({ salesCapacity: v })} />
              <Control label="Operating reserve target" value={reserve} min={0} max={50000} step={500} prefix="$" onChange={setReserve}
                hint="Unrestricted cash to have left over. Scholarship gifts stay separate and never count." />
            </div>
          </details>
        </div>

        <div className="space-y-4" aria-live="polite">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">Step 3: read the result</p>
          <div ref={resultRef} className="rounded-xl p-4 text-center" style={{ backgroundColor: r.net >= 0 ? "rgba(74,222,128,0.12)" : "rgba(248,113,113,0.12)", border: `1px solid ${tone(r.net)}` }}>
            <span className="inline-block rounded-full px-3 py-0.5 text-xs font-extrabold uppercase tracking-widest" style={{ backgroundColor: tone(r.net), color: DARK }}>
              Status: {status}
            </span>
            <p className="mt-2 text-4xl font-extrabold tabular-nums" style={{ color: tone(r.net) }}>{money(r.net, true)}</p>
            <p className="mt-1 text-xs text-emerald-200">Operating margin {pct(r.margin)}</p>
          </div>
          <RevenueExpenseChart r={r} />
          <div className="grid grid-cols-2 gap-3">
            <Stat label="Break-even paid attendance" value={be.kind === "count" ? be.paid.toLocaleString() : describeBreakEven(be, inputs.salesCapacity)}
              color={be.kind === "zero" || (be.kind === "count" && be.paid <= inputs.paid) ? POS : NEG}
              sub={`Planning floor stays ${C.limits.planningFloor} paid`} />
            <Stat label={`Paid needed for a ${money(reserve)} reserve`} value={reservePaid === null ? "Not reachable" : reservePaid.toLocaleString()}
              color={reservePaid !== null && reservePaid <= inputs.paid ? POS : NEG} />
            <Stat label="From sponsors and vendors" value={pct(r.sponsorShare)} color={r.sponsorShare > 0.5 ? NEG : undefined} sub="Fundraising goals, not secured cash" />
            <Stat label="Event headcount" value={(r.paid + r.sponsorPasses).toLocaleString()} sub={`${r.paid} paid plus ${r.sponsorPasses} sponsor passes`} />
          </div>
          {r.showOverCapacity && (
            <p className="rounded-lg border px-3 py-2 text-xs font-semibold" style={{ borderColor: NEG, color: NEG }}>
              Paid guests and sponsor passes exceed the {C.show.capacity.toLocaleString()} person talent show capacity. Cap admissions or get a larger venue quote.
            </p>
          )}
          <p className="text-xs text-emerald-300">
            Break-even uses the funding, ticket mix and costs set here. The committee reports sponsors are signed. Affiliate gifts are still planning assumptions.
          </p>
          <Breakdown r={r} base={baseR} baseLabel={baseLabel} />
        </div>
      </div>

      <details className="group rounded-xl border border-emerald-800 p-4" open={committee}>
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
          <span>
            <span className="block text-sm font-bold uppercase tracking-widest" style={{ color: GOLD }}>Deeper analysis</span>
            <span className="block text-xs text-emerald-300">Reduced Scope cuts, scenarios side by side, stress tests and risk simulation</span>
          </span>
          <span className="flex shrink-0 items-center gap-1 rounded-md border border-emerald-700 px-3 py-1 text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>
            <span className="group-open:hidden">Show</span><span className="hidden group-open:inline">Hide</span>
            <ChevronDown className="h-4 w-4 transition-transform duration-200 group-open:rotate-180" />
          </span>
        </summary>
        <div className="mt-6 space-y-8">
      <div className="rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
        <H3>Reduced Scope: what was cut</H3>
        <p className="mt-1 text-xs text-emerald-300">Illustrative amounts until the committee approves a real smaller plan.{committee ? " Edit them here." : ""}</p>
        <ul className="mt-3 space-y-2 text-sm">
          {cuts.map((c, idx) => (
            <li key={c.label} className="flex items-center justify-between gap-3">
              <span>{c.label}</span>
              {committee ? (
                <NumField value={c.amount} min={0} max={50000} step={c.kind === "allAccess" ? 1 : 100} prefix="-$" label={c.label}
                  onChange={(v) => setCuts((prev) => prev.map((p, j) => (j === idx ? { ...p, amount: v } : p)))} />
              ) : (
                <span className="font-bold tabular-nums">-{money(c.amount)}</span>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-emerald-300">
          Shared costs fall {money(cuts.filter((c) => c.kind === "shared").reduce((a, c) => a + c.amount, 0))}. Result at the 600 baseline: {money(computeTbar(applyScopeCuts(BASELINE, cuts)).net)}.
        </p>
      </div>

      <AttendanceScenarios />

      <ScenarioCompare cuts={cuts} />

      <div>
        <H3>Stress tests on your settings</H3>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {tests.map((t) => (
            <div key={t.label} className="flex items-center justify-between gap-3 rounded-lg border border-emerald-800 px-3 py-2 text-sm" style={{ backgroundColor: DARK }}>
              <span><span className="font-semibold">{t.label}</span><span className="block text-[11px] text-emerald-300">{t.detail}</span></span>
              <span className="shrink-0 font-extrabold tabular-nums" style={{ color: tone(t.net) }}>{money(t.net)}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-emerald-300">A lost sponsor can leave bills already signed, so the committed-cost line shows the larger loss.</p>
      </div>

      <SimulationPanel inputs={inputs} committee={committee} corporateReceived={corporateReceived} />

      {history && <HistoryCompare inputs={inputs} info={history} />}
        </div>
      </details>

      {showBar && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t-2 px-4 py-3 backdrop-blur" style={{ backgroundColor: `${DARK}f2`, borderColor: tone(r.net) }} aria-hidden="true" data-testid="tbar-result-bar">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">Your result</span>
            <span className="text-lg font-extrabold tabular-nums" style={{ color: tone(r.net) }}>{status}: {money(r.net, true)}</span>
            <span className="text-xs text-emerald-200">Break-even: {be.kind === "count" ? `${be.paid.toLocaleString()} paid` : describeBreakEven(be, inputs.salesCapacity)}</span>
          </div>
        </div>
      )}

      {!committee && (
        <Link to="/ebn/my-hub#tbar-simulator" className="inline-block rounded-md border px-4 py-2 text-sm font-bold" style={{ borderColor: GOLD, color: GOLD }}>
          Committee members: open the cash plan in My Hub
        </Link>
      )}
    </div>
  );
}

/** Public T-BAR page version. The historical comparison appears only once verified. */
export function TbarPublicCalculator({ history }: { history: HistoryInfo | null }) {
  return <TbarScenarioExplorer mode="public" history={history} />;
}
