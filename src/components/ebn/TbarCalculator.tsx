import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Slider } from "@/components/ui/slider";
import { EBN_THEME } from "@/lib/ebnLinks";
import {
  BASELINE, HISTORY, MC_DEFAULTS, PRICES, breakEvenAttendees, computeTbar, monteCarlo, sharedCapFor, stressTests,
  type MonteCarloSettings, type TbarInputs,
} from "@/lib/tbarFinance";

const { GOLD, DARK, CARD } = EBN_THEME;
const POS = "#4ade80";
const NEG = "#f87171";

const money = (n: number) => {
  const s = Math.abs(n).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  return n < 0 ? `-${s}` : s;
};
const pct = (n: number) => `${Math.round(n * 100)}%`;

function SliderRow({ label, value, display, min, max, step, onChange, hint }: {
  label: string; value: number; display: string; min: number; max: number; step: number; onChange: (v: number) => void; hint?: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-semibold">{label}</span>
        <span className="text-sm font-extrabold tabular-nums" style={{ color: GOLD }}>{display}</span>
      </div>
      <Slider className="mt-2" value={[value]} min={min} max={max} step={step} onValueChange={([v]) => onChange(v)} aria-label={label} />
      {hint && <p className="mt-1 text-xs text-emerald-300">{hint}</p>}
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "pos" | "neg" }) {
  return (
    <div className="rounded-xl border border-emerald-800 p-3" style={{ backgroundColor: DARK }}>
      <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">{label}</p>
      <p className="mt-1 text-xl font-extrabold tabular-nums" style={{ color: tone === "pos" ? POS : tone === "neg" ? NEG : undefined }}>{value}</p>
    </div>
  );
}

function ResultPanel({ inputs }: { inputs: TbarInputs }) {
  const r = useMemo(() => computeTbar(inputs), [inputs]);
  const be = useMemo(() => breakEvenAttendees(inputs), [inputs]);
  const ok = r.net >= 0;
  return (
    <div className="space-y-3">
      <div className="rounded-xl p-4 text-center" style={{ backgroundColor: ok ? "rgba(74,222,128,0.12)" : "rgba(248,113,113,0.12)", border: `1px solid ${ok ? POS : NEG}` }}>
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: ok ? POS : NEG }}>{ok ? "Projected surplus" : "Projected deficit"}</p>
        <p className="mt-1 text-4xl font-extrabold tabular-nums" style={{ color: ok ? POS : NEG }}>{money(r.net)}</p>
        <p className="mt-1 text-xs text-emerald-200">{pct(r.margin)} margin on {money(r.revenue.total)} in receipts</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Receipts" value={money(r.revenue.total)} />
        <Stat label="Expenses" value={money(r.expenses.total)} />
        <Stat label="Break-even" value={be === null ? "Not reachable" : `${be.toLocaleString()} paid`} tone={be !== null && be <= inputs.attendees ? "pos" : "neg"} />
        <Stat label="From sponsors and vendors" value={pct(r.sponsorShare)} tone={r.sponsorShare > 0.5 ? "neg" : undefined} />
      </div>
      <p className="text-xs text-emerald-300">
        Tickets cover {pct(r.ticketShare)} of receipts. {r.allAccess} All Access, {r.basic} Basic, plus {r.sponsorPasses} sponsor passes.
      </p>
    </div>
  );
}

function HistoryBars({ inputs }: { inputs: TbarInputs }) {
  const net = computeTbar(inputs).net;
  const rows = [...HISTORY.map((h) => ({ label: h.label, net: h.net, note: h.attendees ? `${h.attendees} attendees` : "budget" })), { label: "T-BAR 2028 (your settings)", net, note: `${inputs.attendees} paid` }];
  const max = Math.max(...rows.map((r) => Math.abs(r.net)), 1);
  return (
    <div>
      <h3 className="text-sm font-bold uppercase tracking-widest" style={{ color: GOLD }}>Compared with past reunions</h3>
      <div className="mt-3 space-y-2">
        {rows.map((row) => (
          <div key={row.label} className="grid grid-cols-[9rem_1fr_6rem] items-center gap-2 text-xs sm:grid-cols-[12rem_1fr_7rem]">
            <span className="font-semibold">{row.label}<span className="block font-normal text-emerald-300">{row.note}</span></span>
            <div className="relative h-4 rounded bg-emerald-950">
              <div className="absolute inset-y-0 left-1/2 w-px bg-emerald-600" />
              <div
                className="absolute inset-y-0 rounded"
                style={{
                  backgroundColor: row.net >= 0 ? POS : NEG,
                  width: `${(Math.abs(row.net) / max) * 50}%`,
                  ...(row.net >= 0 ? { left: "50%" } : { right: "50%" }),
                }}
              />
            </div>
            <span className="text-right font-bold tabular-nums" style={{ color: row.net >= 0 ? POS : NEG }}>{money(row.net)}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-emerald-300">Past figures are listed revenue less expenses from the Ohio University summary. The university absorbed those gaps; they were not EBN debts.</p>
    </div>
  );
}

function useInputs(initial: TbarInputs = BASELINE) {
  const [inputs, setInputs] = useState<TbarInputs>(initial);
  const [customShared, setCustomShared] = useState(false);
  const set = (patch: Partial<TbarInputs>) =>
    setInputs((prev) => {
      const next = { ...prev, ...patch };
      if (!customShared && patch.attendees !== undefined) next.sharedCosts = sharedCapFor(next.attendees);
      return next;
    });
  return { inputs, set, customShared, setCustomShared, reset: () => { setInputs(initial); setCustomShared(false); } };
}

function CoreSliders({ inputs, set }: { inputs: TbarInputs; set: (p: Partial<TbarInputs>) => void }) {
  return (
    <>
      <div>
        <SliderRow label="Paid registrations" value={inputs.attendees} display={inputs.attendees.toLocaleString()} min={100} max={2000} step={10} onChange={(v) => set({ attendees: v })} />
        <div className="mt-2 flex flex-wrap gap-2">
          {[[600, "Planning floor"], [800, "Historical target"], [1000, "Growth"]].map(([n, l]) => (
            <button key={n} type="button" onClick={() => set({ attendees: Number(n) })}
              className="rounded-full border px-3 py-1 text-xs font-semibold transition-colors hover:bg-emerald-900/50"
              style={{ borderColor: inputs.attendees === n ? GOLD : "rgb(4 120 87)", color: inputs.attendees === n ? GOLD : undefined }}>
              {Number(n).toLocaleString()} · {l}
            </button>
          ))}
        </div>
      </div>
      <SliderRow label={`Corporate sponsors (${money(PRICES.corporate)} each)`} value={inputs.corporate} display={String(inputs.corporate)} min={0} max={30} step={1} onChange={(v) => set({ corporate: v })} hint="Plan: 14. Each includes two All Access passes." />
      <SliderRow label={`Diamond sponsors (${money(PRICES.diamond)} each)`} value={inputs.diamond} display={String(inputs.diamond)} min={0} max={5} step={1} onChange={(v) => set({ diamond: v })} hint="Plan: 2. Each includes ten All Access passes." />
      <SliderRow label="Vendor booths ($202.80 each)" value={inputs.vendors} display={String(inputs.vendors)} min={0} max={50} step={1} onChange={(v) => set({ vendors: v })} hint="Plan: 20." />
      <SliderRow label="University or partner cash support" value={inputs.universitySupport} display={money(inputs.universitySupport)} min={0} max={60000} step={1000} onChange={(v) => set({ universitySupport: v })} hint="Plan: $0. Count only written, unrestricted cash." />
    </>
  );
}

/** Simple public version: the main levers, the result, break-even and past reunions. */
export function TbarPublicCalculator() {
  const { inputs, set, reset } = useInputs();
  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5 rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
          <CoreSliders inputs={inputs} set={set} />
          <button type="button" onClick={reset} className="text-xs font-bold uppercase tracking-widest underline" style={{ color: GOLD }}>Reset to the proposal</button>
        </div>
        <ResultPanel inputs={inputs} />
      </div>
      <div className="mt-6"><HistoryBars inputs={inputs} /></div>
      <p className="mt-4 text-xs text-emerald-300">
        Ticket prices: Basic $20.28, All Access $200.28, 60 to 40 mix. Shared costs follow the proposal caps ({money(inputs.sharedCosts)} at this size), plus a 10% contingency and card fees. These are planning estimates, not quotes or secured money.
      </p>
      <Link to="/ebn/my-hub#tbar-simulator" className="mt-4 inline-block rounded-md border px-4 py-2 text-sm font-bold" style={{ borderColor: GOLD, color: GOLD }}>
        Committee members: open the full stress test in My Hub
      </Link>
    </div>
  );
}

/** Full committee version: every lever, stress tests and Monte Carlo. */
export function TbarFullSimulator() {
  const { inputs, set, customShared, setCustomShared, reset } = useInputs();
  const [mc, setMc] = useState<MonteCarloSettings>(MC_DEFAULTS);
  const r = useMemo(() => computeTbar(inputs), [inputs]);
  const tests = useMemo(() => stressTests(inputs), [inputs]);
  const sim = useMemo(() => monteCarlo(inputs, mc), [inputs, mc]);
  const maxBin = Math.max(...sim.histogram.map((b) => b.count), 1);
  const setM = (p: Partial<MonteCarloSettings>) => setMc((prev) => ({ ...prev, ...p }));

  const expenseRows: [string, number][] = [
    ["Shared costs (venue, talent, AV, security, transport, more)", r.expenses.shared],
    ["All Access packages, including sponsor passes", r.expenses.allAccessBundles],
    ["Basic supplies", r.expenses.basicSupplies],
    ["Sponsor fulfillment", r.expenses.sponsorFulfillment],
    ["Vendor booth services", r.expenses.boothServices],
    ["Extra talent show guests", r.expenses.showExtras],
    ["Student and volunteer support", r.expenses.studentVolunteer],
    ["10% contingency", r.expenses.contingency],
    ["Card and processing fees", r.expenses.processing],
  ];

  return (
    <section id="tbar-simulator" className="scroll-mt-24 rounded-2xl border border-emerald-800 p-6" style={{ backgroundColor: CARD }}>
      <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>T-BAR Committee tool</p>
      <h2 className="mt-1 text-xl font-bold">T-BAR financial stress test</h2>
      <p className="mt-1 text-sm text-emerald-100">Change any assumption to see the result, break-even, what-if tests, and the odds of finishing in the black.</p>

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div className="space-y-5 rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
          <CoreSliders inputs={inputs} set={set} />
          <SliderRow label="All Access share of registrations" value={Math.round(inputs.allAccessShare * 100)} display={pct(inputs.allAccessShare)} min={0} max={100} step={5} onChange={(v) => set({ allAccessShare: v / 100 })} hint="Plan: 40%." />
          <SliderRow label="Cost per All Access package" value={inputs.allAccessBundleCost} display={money(inputs.allAccessBundleCost)} min={80} max={220} step={5} onChange={(v) => set({ allAccessBundleCost: v })} hint="Plan: $130 for Gala, meal, step show, breakfast and shirt." />
          <SliderRow label="Gift from each of seven affiliates" value={inputs.affiliateGift} display={money(inputs.affiliateGift)} min={0} max={500} step={50} onChange={(v) => set({ affiliateGift: v })} hint="Plan: $400 each." />
          <div>
            <SliderRow label="Shared costs" value={inputs.sharedCosts} display={money(inputs.sharedCosts)} min={30000} max={120000} step={1000}
              onChange={(v) => { setCustomShared(true); set({ sharedCosts: v }); }}
              hint={customShared ? "Custom amount." : "Follows the proposal cap for this many registrations."} />
            {customShared && (
              <button type="button" className="mt-1 text-xs underline" style={{ color: GOLD }} onClick={() => { setCustomShared(false); set({ sharedCosts: sharedCapFor(inputs.attendees) }); }}>
                Use the proposal cap
              </button>
            )}
          </div>
          <button type="button" onClick={reset} className="text-xs font-bold uppercase tracking-widest underline" style={{ color: GOLD }}>Reset to the proposal</button>
        </div>

        <div className="space-y-5">
          <ResultPanel inputs={inputs} />
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest" style={{ color: GOLD }}>Where the money goes</h3>
            <table className="mt-2 w-full text-xs">
              <tbody>
                {expenseRows.map(([l, v]) => (
                  <tr key={l} className="border-b border-emerald-900"><td className="py-1 pr-2">{l}</td><td className="py-1 text-right tabular-nums">{money(v)}</td></tr>
                ))}
                <tr className="font-bold"><td className="py-1">Total</td><td className="py-1 text-right tabular-nums">{money(r.expenses.total)}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-sm font-bold uppercase tracking-widest" style={{ color: GOLD }}>Profitability tests</h3>
        <p className="mt-1 text-xs text-emerald-300">Each line changes one thing from your settings. A lost sponsor may still leave bills already signed, so real losses can be larger.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {tests.map((t) => (
            <div key={t.label} className="flex items-center justify-between rounded-lg border border-emerald-800 px-3 py-2 text-sm" style={{ backgroundColor: DARK }}>
              <span>{t.label}</span>
              <span className="font-extrabold tabular-nums" style={{ color: t.net >= 0 ? POS : NEG }}>{money(t.net)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-sm font-bold uppercase tracking-widest" style={{ color: GOLD }}>Monte Carlo: {mc.runs.toLocaleString()} simulated reunions</h3>
        <p className="mt-1 text-xs text-emerald-300">Each run rolls the dice on turnout, which sponsors actually pay, booth sales and cost overruns.</p>
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <div className="space-y-5 rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
            <SliderRow label="Turnout could swing by" value={Math.round(mc.turnoutSwing * 100)} display={`± ${pct(mc.turnoutSwing)}`} min={0} max={50} step={5} onChange={(v) => setM({ turnoutSwing: v / 100 })} />
            <SliderRow label="Chance each Corporate sponsor pays" value={Math.round(mc.corporateCloseRate * 100)} display={pct(mc.corporateCloseRate)} min={10} max={100} step={5} onChange={(v) => setM({ corporateCloseRate: v / 100 })} />
            <SliderRow label="Chance each Diamond sponsor pays" value={Math.round(mc.diamondCloseRate * 100)} display={pct(mc.diamondCloseRate)} min={10} max={100} step={5} onChange={(v) => setM({ diamondCloseRate: v / 100 })} />
            <SliderRow label="Share of vendor booths sold" value={Math.round(mc.vendorFillRate * 100)} display={pct(mc.vendorFillRate)} min={10} max={100} step={5} onChange={(v) => setM({ vendorFillRate: v / 100 })} />
            <SliderRow label="Costs could run over by up to" value={Math.round(mc.costOverrunMax * 100)} display={pct(mc.costOverrunMax)} min={0} max={40} step={5} onChange={(v) => setM({ costOverrunMax: v / 100 })} />
            <button type="button" onClick={() => setMc(MC_DEFAULTS)} className="text-xs font-bold uppercase tracking-widest underline" style={{ color: GOLD }}>Reset odds</button>
          </div>
          <div className="space-y-4">
            <div className="rounded-xl p-4 text-center" style={{ border: `1px solid ${sim.probabilityProfit >= 0.5 ? POS : NEG}` }}>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">Chance of breaking even or better</p>
              <p className="mt-1 text-5xl font-extrabold tabular-nums" style={{ color: sim.probabilityProfit >= 0.5 ? POS : NEG }}>{pct(sim.probabilityProfit)}</p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Stat label="Bad year (1 in 10)" value={money(sim.p10)} tone={sim.p10 >= 0 ? "pos" : "neg"} />
              <Stat label="Typical" value={money(sim.p50)} tone={sim.p50 >= 0 ? "pos" : "neg"} />
              <Stat label="Good year (1 in 10)" value={money(sim.p90)} tone={sim.p90 >= 0 ? "pos" : "neg"} />
            </div>
            <div>
              <div className="flex h-28 items-end gap-1" role="img" aria-label="Spread of simulated results">
                {sim.histogram.map((b, idx) => (
                  <div key={idx} className="flex-1 rounded-t" title={`${money(b.from)} to ${money(b.to)}: ${b.count} runs`}
                    style={{ height: `${(b.count / maxBin) * 100}%`, backgroundColor: (b.from + b.to) / 2 >= 0 ? POS : NEG, opacity: 0.85 }} />
                ))}
              </div>
              <div className="mt-1 flex justify-between text-[11px] text-emerald-300"><span>{money(sim.worst)}</span><span>{money(sim.best)}</span></div>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">Biggest risks</p>
              <ol className="mt-2 space-y-1 text-sm">
                {sim.drivers.map((d, idx) => (
                  <li key={d.label} className="flex justify-between"><span>{idx + 1}. {d.label}</span><span className="tabular-nums" style={{ color: d.swing > 0 ? NEG : undefined }}>{d.swing > 0 ? `could cost ${money(d.swing)}` : "low"}</span></li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8"><HistoryBars inputs={inputs} /></div>
    </section>
  );
}
