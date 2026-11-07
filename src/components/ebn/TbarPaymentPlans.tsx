import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { EBN_THEME } from "@/lib/ebnLinks";
import { computeTbar, installments, presetInputs, surplusSplit, TBAR_CONFIG, type PresetKey } from "@/lib/tbarFinance";
import { cashTimeline } from "@/lib/tbarCashPlan";
import { money } from "@/components/ebn/TbarCalculator";

const { GOLD, DARK, CARD } = EBN_THEME;
const P = TBAR_CONFIG.paymentPlans;
const fmtDate = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

const SCENARIOS: { key: PresetKey; label: string }[] = [
  { key: "baseline600", label: "600 Baseline" },
  { key: "target800", label: "800 Target" },
  { key: "diamondLost", label: "One Diamond lost" },
];
const PLAN_USE = [
  { v: 0, label: "Nobody" },
  { v: 0.5, label: "Half" },
  { v: 1, label: "Everyone" },
];

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="rounded-full border px-3 py-1 text-xs font-bold transition-colors"
      style={active ? { backgroundColor: GOLD, color: DARK, borderColor: GOLD } : { borderColor: "#047857", color: "#a7f3d0" }}
    >
      {children}
    </button>
  );
}

function PlanCard({ title, price, payments, schedule, note }: { title: string; price: number; payments: number[]; schedule: string; note: string }) {
  return (
    <div className="rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
      <p className="text-sm font-bold">{title}</p>
      <p className="mt-1 text-2xl font-extrabold tabular-nums" style={{ color: GOLD }}>
        {payments.length} × {money(payments[0], true)}
      </p>
      <p className="text-xs text-emerald-300">Total {money(price, true)}</p>
      <p className="mt-2 text-sm text-emerald-100">{schedule}</p>
      <p className="mt-2 text-xs text-emerald-300">{note}</p>
    </div>
  );
}

export default function TbarPaymentPlans() {
  const [scenario, setScenario] = useState<PresetKey>("baseline600");
  const [planShare, setPlanShare] = useState(0.5);
  const inputs = useMemo(() => presetInputs(scenario), [scenario]);
  const timeline = useMemo(() => cashTimeline(inputs, planShare), [inputs, planShare]);
  const split = useMemo(() => surplusSplit(computeTbar(inputs).net - timeline.installmentFees), [inputs, timeline]);
  const pr = TBAR_CONFIG.prices;
  const quarters = P.sponsorDueDates.map(fmtDate).join(", ");

  return (
    <div className="space-y-8">
      {/* 1. Payment plans */}
      <div>
        <h3 className="text-lg font-bold">1. Payment plans</h3>
        <p className="mt-1 text-sm text-emerald-100">Spread the cost so more alumni can say yes early.</p>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          <PlanCard
            title="All Access registration"
            price={pr.allAccess}
            payments={installments(pr.allAccess, P.registrationMonths)}
            schedule="Six monthly payments, starting the day you register."
            note="Start by February 2028 so the last payment lands by July 2028. After that, pay in full. Basic ($20.28) is paid in full."
          />
          <PlanCard
            title="Corporate sponsor"
            price={pr.corporate}
            payments={installments(pr.corporate, P.sponsorDueDates.length)}
            schedule={`Four quarterly payments: ${quarters}.`}
            note="Sponsors who sign later pay any missed quarters at signing."
          />
          <PlanCard
            title="Diamond sponsor"
            price={pr.diamond}
            payments={installments(pr.diamond, P.sponsorDueDates.length)}
            schedule={`Four quarterly payments: ${quarters}.`}
            note="The last two payments line up with the March and June 2028 funding reviews."
          />
        </div>
        <p className="mt-2 text-xs text-emerald-300">
          Proposed. The Ohio University Alumni Association is still confirming whether its registration system supports installments.
        </p>
      </div>

      {/* Scenario controls for 2 and 3 */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">Scenario</span>
          {SCENARIOS.map((s) => <Pill key={s.key} active={scenario === s.key} onClick={() => setScenario(s.key)}>{s.label}</Pill>)}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">All Access buyers on the plan</span>
          {PLAN_USE.map((p) => <Pill key={p.v} active={planShare === p.v} onClick={() => setPlanShare(p.v)}>{p.label}</Pill>)}
        </div>
      </div>

      {/* 2. Cash timeline */}
      <div>
        <h3 className="text-lg font-bold">2. Cash plan: when the money comes in</h3>
        <p className="mt-1 text-sm text-emerald-100">
          Total budget {money(timeline.budget)}. Each bar shows how much of it is in hand by that point.
        </p>
        <div className="mt-3 space-y-3">
          {timeline.checkpoints.map((c) => (
            <div key={c.label}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-bold">{c.label}</span>
                <span className="tabular-nums" style={{ color: GOLD }}>
                  {money(c.cashIn)} <span className="text-emerald-300">({Math.round(c.share * 100)}%)</span>
                </span>
              </div>
              <div className="mt-1 h-3 overflow-hidden rounded-full bg-emerald-950">
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(100, c.share * 100)}%`, backgroundColor: GOLD }} />
              </div>
            </div>
          ))}
        </div>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-emerald-300">
          <li>Assumes registrations sell evenly from September 2027 to July 2028.</li>
          <li>Sponsors pay on the four quarterly dates; vendors and affiliate gifts arrive by June 2028.</li>
          <li>Splitting payments adds about {money(timeline.installmentFees)} in card fees, included in the budget above.</li>
          <li>Bill due dates are tracked by the committee as contracts are signed.</li>
        </ul>
      </div>

      {/* 3. Urban Scholarship plan */}
      <div>
        <h3 className="text-lg font-bold">3. Urban Scholarship plan: where a surplus goes</h3>
        <p className="mt-1 text-sm text-emerald-100">
          Any surplus is split in half: 50% to the EBN Urban Scholarship Endowment and 50% to an operating reserve for the next reunion.
        </p>
        {split.loss > 0 ? (
          <div className="mt-3 rounded-xl border border-red-400/60 p-4" style={{ backgroundColor: DARK }}>
            <p className="font-bold text-red-300">This scenario loses {money(split.loss)}.</p>
            <p className="mt-1 text-sm text-emerald-100">No scholarship gift. The committee would need more sponsors, more registrations or a smaller scope before signing contracts.</p>
          </div>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {[
              { label: "Surplus", value: split.net, note: "After all costs and card fees" },
              { label: "To the Urban Scholarship", value: split.scholarship, note: `OHIO Match could add ${money(split.ohioMatch)} more` },
              { label: "To the operating reserve", value: split.reserve, note: "Seed money so the next reunion starts ahead" },
            ].map((b) => (
              <div key={b.label} className="rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">{b.label}</p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums" style={{ color: GOLD }}>{money(b.value)}</p>
                <p className="mt-1 text-xs text-emerald-300">{b.note}</p>
              </div>
            ))}
          </div>
        )}
        <Link to="/ebn/scholarship" className="mt-3 inline-block text-sm font-bold underline" style={{ color: GOLD }}>
          About the Urban Scholarship Endowment
        </Link>
      </div>
    </div>
  );
}

export { CARD as TBAR_PLAN_CARD };
