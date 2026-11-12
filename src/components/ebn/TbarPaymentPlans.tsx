import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { EBN_THEME } from "@/lib/ebnLinks";
import { ATTENDANCE_GOALS, computeTbar, installments, planMonths, presetInputs, riskPlan, surplusSplit, TBAR_CONFIG, type PresetKey } from "@/lib/tbarFinance";
import { cashTimeline } from "@/lib/tbarCashPlan";
import { PLAN_TERMS } from "@/lib/tbar2028";
import { money } from "@/components/ebn/TbarCalculator";

const { GOLD, DARK } = EBN_THEME;
const P = TBAR_CONFIG.paymentPlans;
const R = TBAR_CONFIG.riskPlan;
const L = P.longPlan;
const longMonths = planMonths(L.firstMonth, L.months);
const X = P.extendedPlan;
const extMonths = planMonths(X.firstMonth, X.months);
const SPONSOR_TIERS = [
  { label: "Corporate / Alumni Business", price: TBAR_CONFIG.prices.corporate },
  { label: "Gold", price: TBAR_CONFIG.prices.gold },
  { label: "Platinum", price: TBAR_CONFIG.prices.platinum },
  { label: "Diamond", price: TBAR_CONFIG.prices.diamond },
];
const fmtDate = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

const SCENARIOS: { key: PresetKey; label: string }[] = [
  { key: "baseline600", label: "600 Baseline" },
  { key: "breakEvenGoal", label: `${ATTENDANCE_GOALS.breakEven} Break-even` },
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
  const split = useMemo(() => { const r = computeTbar(inputs); return surplusSplit(r.net - timeline.installmentFees, r.vipScholarship); }, [inputs, timeline]);
  const risk = useMemo(() => riskPlan(inputs, planShare), [inputs, planShare]);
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
            price={pr.allAccess.early}
            payments={installments(pr.allAccess.early, P.registrationMonths)}
            schedule="Six monthly payments, starting the day you register."
            note="All Access is $228 through June 30, 2028 and $298 from July 1 (proposed). Six-payment plans must start by January 2028 and three-payment plans by April 2028 so every plan finishes by June 30, 2028. General ($48 / $68) and Student ($28 / $38) are paid in full."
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

        <div className="mt-5 rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
          <p className="font-bold" style={{ color: GOLD }}>18 and 19 month sponsor plans</p>
          <p className="mt-1 text-sm text-emerald-100">
            Sponsors who sign early can spread their gift over 19 months ({extMonths[0]} to {extMonths[extMonths.length - 1]}) or 18 months ({longMonths[0]} to {longMonths[longMonths.length - 1]}), so the last payment lands before all money is due on {fmtDate(R.finalDeadline)}.
          </p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[30rem] text-sm">
              <thead>
                <tr className="text-left text-xs text-emerald-300">
                  <th className="py-1 pr-2 font-semibold">Sponsor level</th>
                  <th className="py-1 text-right font-semibold">Total</th>
                  <th className="py-1 text-right font-semibold">{X.months} monthly</th>
                  <th className="py-1 text-right font-semibold">18 monthly</th>
                  <th className="py-1 text-right font-semibold">6 quarterly</th>
                </tr>
              </thead>
              <tbody>
                {SPONSOR_TIERS.map((t) => (
                  <tr key={t.label} className="border-b border-emerald-900">
                    <td className="py-1.5 pr-2 font-semibold">{t.label}</td>
                    <td className="py-1.5 text-right tabular-nums">{money(t.price)}</td>
                    <td className="py-1.5 text-right font-bold tabular-nums" style={{ color: GOLD }}>{money(installments(t.price, X.months)[0], true)}</td>
                    <td className="py-1.5 text-right font-bold tabular-nums" style={{ color: GOLD }}>{money(installments(t.price, L.months)[0], true)}</td>
                    <td className="py-1.5 text-right font-bold tabular-nums" style={{ color: GOLD }}>{money(installments(t.price, L.quarterlyDates.length)[0], true)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <details className="mt-3">
            <summary className="cursor-pointer text-xs font-bold" style={{ color: GOLD }}>See the payment dates</summary>
            <div className="mt-2 grid gap-3 text-xs text-emerald-100 md:grid-cols-3">
              <p><b>19 monthly (1st of each month):</b> {extMonths.join(", ")}.</p>
              <p><b>18 monthly (1st of each month):</b> {longMonths.join(", ")}.</p>
              <p><b>Quarterly:</b> {L.quarterlyDates.map(fmtDate).join(", ")}.</p>
            </div>
          </details>
          <p className="mt-2 text-xs text-emerald-300">
            Any leftover cents land on the last payment. Sponsors who sign after a plan's first month pay any missed months at signing. Passes and logo placements are delivered once paid in full. Proposed, pending committee and Ohio University approval.
          </p>
        </div>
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
          <li>Staggered launch: VIP Legacy goes on sale March 1, 2027, All Access July 1, 2027, and General and Student September 1, 2027 (proposed). Each sells evenly from its opening day.</li>
          <li>At-the-door money arrives in August 2028, after all money is due on {fmtDate(R.finalDeadline)}, so it cannot cover a bill that comes due earlier.</li>
          <li>Sponsors pay on the four quarterly dates; vendors and affiliate gifts arrive by June 2028.</li>
          <li>Splitting payments adds about {money(timeline.installmentFees)} in card fees, included in the budget above.</li>
          <li>Bill due dates are tracked by the committee as contracts are signed.</li>
        </ul>
      </div>

      {/* 3. Urban Scholarship plan */}
      <div>
        <h3 className="text-lg font-bold">3. Urban Scholarship plan: where a surplus goes</h3>
        <p className="mt-1 text-sm text-emerald-100">
          Any surplus first provides up to $20,000 in scholarship support (the VIP set-aside counts toward it), then reserves up to $10,000 to help launch the next T-BAR.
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
              { label: "Next T-BAR reserve", value: split.reserve, note: "Up to $10,000 so the next reunion starts ahead" },
              { label: "Remaining balance", value: split.remaining, note: "Left after both goals" },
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

      {/* 4. No-show and missed payment plan */}
      <div>
        <h3 className="text-lg font-bold">4. No-show and missed payment plan</h3>
        <p className="mt-1 text-sm text-emerald-100">How T-BAR protects the budget when people do not show up or stop paying.</p>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
            <p className="font-bold" style={{ color: GOLD }}>No-shows</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-emerald-100">
              <li>Meal and venue counts are guaranteed at {Math.round((1 - R.noShowRate) * 100)}% of All Access registrations: <b>{risk.guaranteeCount.toLocaleString()}</b> of {risk.allAccessBuyers.toLocaleString()} in this scenario.</li>
              <li>Reminders go out 30 days, 7 days and 1 day before, with a "Still coming?" check.</li>
              <li>No refunds after {fmtDate(R.finalDeadline)}. Registrations can be transferred to another guest until {fmtDate(R.transferDeadline)}.</li>
              <li>Badges are picked up at check-in, so the committee knows the real attendance for each event.</li>
            </ul>
          </div>
          <div className="rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
            <p className="font-bold" style={{ color: GOLD }}>Missed payments</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-emerald-100">
              <li>Payment plans run on automatic card payments. A failed payment is retried after 3 and 7 days, with an email each time.</li>
              <li>After two missed payments, a committee member calls.</li>
              <li>A missed payment gets a {PLAN_TERMS.graceDays}-day grace period to catch up, with no plan fee and no interest.</li>
              <li>Any pass not paid in full by {fmtDate(PLAN_TERMS.forfeitDeadline)} is released, and the payments already made are kept as a donation to the Urban Scholarship Endowment.</li>
              <li>Sponsors are signed. Their passes and logo placements are delivered once paid in full; a quarter 30 days late gets a call from a Co-Chair.</li>
            </ul>
          </div>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[
            { label: "Expected missed plans", value: `${risk.expectedDefaults} of ${risk.planBuyers}`, note: `${Math.round(R.defaultRate * 100)}% of payment plan buyers` },
            { label: "Unpaid balance lost", value: money(risk.unpaidBalance), note: `Plus ${money(risk.packagesBought)} in packages already bought. ${money(risk.paidKept)} already paid goes to the scholarship` },
            { label: "Net cost to T-BAR", value: money(risk.netLoss), note: "Unpaid balance plus packages bought, covered by the 10% contingency" },
          ].map((b) => (
            <div key={b.label} className="rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-300">{b.label}</p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums" style={{ color: GOLD }}>{b.value}</p>
              <p className="mt-1 text-xs text-emerald-300">{b.note}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-emerald-300">Uses the scenario and plan choices above. The {Math.round(R.noShowRate * 100)}% no-show and {Math.round(R.defaultRate * 100)}% missed payment rates are planning assumptions. Refunds follow Ohio University policy. Proposed, pending committee approval.</p>
      </div>
    </div>
  );
}

