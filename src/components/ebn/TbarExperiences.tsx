import { useState, type ReactNode } from "react";
import { Check, ChevronDown, Minus } from "lucide-react";
import { EBN_THEME } from "@/lib/ebnLinks";
import { useEbnPrintMode } from "@/lib/ebnPrint";
import {
  DEADLINE_MESSAGE, GOALS, HOTEL_DISCLAIMER, HOTEL_GROUP_LABEL, HOTEL_OFFSET_DAYS, HOTEL_SETTINGS, PLAN_AMOUNTS,
  LAST_START_MONTH, PLAN_TERMS, PUBLIC_GOAL_LINE, START_BUDGET, TICKETS, hotelOpenings, scholarshipParts, type HotelGroup,
} from "@/lib/tbar2028";

const { GOLD, DARK, CARD } = EBN_THEME;
const usd = (n: number) => (Number.isInteger(n) ? `$${n.toLocaleString("en-US")}` : `$${n.toFixed(2)}`);
const monthLabel = (ym: string) => new Date(`${ym}-15T12:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
export const EBN_EMAIL = "ebnakroncanton@gmail.com";
const mail = (subject: string) => `mailto:${EBN_EMAIL}?subject=${encodeURIComponent(subject)}`;
const fmtDate = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

export function Fold({ label, children, defaultOpen = false, tight = false }: { label: string; children: ReactNode; defaultOpen?: boolean; tight?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const P = useEbnPrintMode();
  return (
    <div className={`${tight ? "" : "mt-4 "}rounded-xl border border-emerald-700`}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left font-bold hover:bg-emerald-900/40">
        <span>{label}</span>
        <ChevronDown className={`ebn-no-print h-5 w-5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} style={{ color: GOLD }} />
      </button>
      {(open || P) && <div className="border-t border-emerald-800 px-4 py-3 text-sm text-emerald-100">{children}</div>}
    </div>
  );
}

const ALL_ACCESS_ITEMS = [
  "General registration activities",
  "One Urban Scholars Gala admission and seated dinner",
  "Two tailgate meal vouchers",
  "Two nonalcoholic drink vouchers",
  "One step show admission",
  "One designated paid entertainment admission",
  "One Sunday breakfast",
  "One commemorative shirt, subject to the ordering cutoff",
];
const VIP_EXTRAS = [
  "Pre-Gala VIP Legacy Reception",
  "Preferred seating at the Gala, step show and designated entertainment",
  "Two guest admissions to the step show",
  "Two guest admissions to the designated entertainment event",
  "Express check-in, VIP badge and lanyard",
  "First access to designated hotel room blocks",
  "Reserved shaded VIP tailgate seating",
  "One additional nonalcoholic drink voucher",
  "Numbered VIP keepsake",
  "Program recognition, with an anonymous option",
  "Downloadable professional VIP group portrait",
  "$100 allocated to the scholarship goal",
];
const EXCLUDED = "Lodging, travel, parking, alcohol, dues and unlisted activities are not included in any ticket.";

type Cell = true | false | string;
const COMPARE: [string, Cell, Cell, Cell][] = [
  ["Registration, history, engagement and community activities", true, true, true],
  ["Urban Scholars Gala and seated dinner", "Extra cost", true, "Preferred seating"],
  ["Tailgate meal vouchers", "Extra cost", "2", "2"],
  ["Nonalcoholic drink vouchers", "Extra cost", "2", "3"],
  ["Step show", "Extra cost", true, "Preferred seating + 2 guests"],
  ["Designated paid entertainment", "Extra cost", true, "Preferred seating + 2 guests"],
  ["Sunday breakfast", "Extra cost", true, true],
  ["Commemorative shirt", "Extra cost", true, true],
  ["VIP Legacy Reception", false, false, true],
  ["Hotel priority access", "Opens day 61", "Opens day 31", "First 30 days"],
];

function CellView({ v }: { v: Cell }) {
  if (v === true) return <Check className="mx-auto h-5 w-5" style={{ color: GOLD }} aria-label="Included" />;
  if (v === false) return <Minus className="mx-auto h-4 w-4 text-emerald-600" aria-label="Not included" />;
  return <span className="text-xs text-emerald-100">{v}</span>;
}

/** The three T-BAR 2028 experiences: VIP Legacy, All Access (featured) and Build Your Own Weekend. */
export function TbarExperiences() {
  const vip = TICKETS.vip, aa = TICKETS.allAccess, gen = TICKETS.general, stu = TICKETS.student;
  return (
    <div>
      <p className="text-emerald-100">Choose your T-BAR 2028 experience, from a full weekend pass to a weekend you build yourself. Register by June 30 before prices increase July 1.</p>
      <p className="mt-3 inline-block rounded-md border border-emerald-600 bg-emerald-900/40 px-3 py-1.5 text-sm font-semibold text-amber-200">These are proposed price structures. The committee may change them before registration opens.</p>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <article className="flex flex-col rounded-2xl border border-emerald-700 p-5" style={{ backgroundColor: CARD }}>
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>Limited to {vip.inventory} passes</p>
          <h3 className="mt-1 text-2xl font-extrabold">VIP Legacy</h3>
          <p className="mt-2 text-4xl font-extrabold tabular-nums" style={{ color: GOLD }}>{usd(vip.early)}</p>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">Only {vip.inventory} available</p>
          <p className="text-sm text-emerald-200">One price. Does not increase July 1.</p>
          <p className="mt-3 text-sm text-emerald-100">Everything in All Access, plus the pre-Gala VIP Legacy Reception, preferred seating, guest admissions and first access to hotel blocks.</p>
          <p className="mt-auto pt-4 text-xs text-emerald-300">Proposed sales open {vip.salesOpenLabel}</p>
        </article>

        <article className="relative flex flex-col rounded-2xl border-2 p-5 shadow-lg" style={{ borderColor: GOLD, backgroundColor: CARD }}>
          <span className="absolute -top-3 left-5 rounded-full px-3 py-0.5 text-xs font-extrabold uppercase tracking-widest" style={{ backgroundColor: GOLD, color: DARK }}>Full weekend bundle</span>
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{aa.inventory} passes</p>
          <h3 className="mt-1 text-2xl font-extrabold">All Access</h3>
          <p className="mt-2 text-4xl font-extrabold tabular-nums" style={{ color: GOLD }}>{usd(aa.early)}</p>
          <p className="text-sm text-emerald-200">Through June 30, 2028. {usd(aa.late)} from July 1 (proposed).</p>
          <p className="mt-3 text-sm text-emerald-100">Registration, the Urban Scholars Gala, tailgate meals and drinks, step show, entertainment, Sunday breakfast and a shirt.</p>
          <p className="mt-auto pt-4 text-xs text-emerald-300">Proposed sales open {aa.salesOpenLabel}</p>
        </article>

        <article className="flex flex-col rounded-2xl border border-emerald-700 p-5" style={{ backgroundColor: CARD }}>
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>A la carte</p>
          <h3 className="mt-1 text-2xl font-extrabold">Build Your Own Weekend</h3>
          <dl className="mt-2 space-y-2">
            {[gen, stu].map((t) => (
              <div key={t.key} className="flex items-baseline justify-between gap-3 border-b border-emerald-800 pb-2">
                <dt className="font-bold">{t.name}</dt>
                <dd className="text-right"><span className="text-2xl font-extrabold tabular-nums" style={{ color: GOLD }}>{usd(t.early)}</span><span className="block text-xs text-emerald-300">{usd(t.late)} from July 1 (proposed)</span></dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-emerald-100">Registration and designated history, engagement and community activities. Add the Gala, meals, shirts and ticketed events separately.</p>
          <dl className="mt-3 space-y-2 text-sm">
            {[
              ["Gala", START_BUDGET.galaPrice],
              ["Step show", START_BUDGET.stepShowPrice],
              ["Entertainment", START_BUDGET.entertainmentPrice],
              ["Sunday breakfast", START_BUDGET.breakfastPrice],
            ].map(([label, price]) => (
              <div key={label} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b border-border pb-2">
                <dt>{label}</dt>
                <dd className="font-semibold">{usd(Number(price))} <span className="text-xs font-normal">(proposed)</span></dd>
              </div>
            ))}
          </dl>
          <p className="mt-auto pt-4 text-xs text-emerald-300">Proposed sales open {gen.salesOpenLabel}</p>
        </article>
      </div>

      <div className="mt-5 rounded-xl border-2 p-4 text-center" style={{ borderColor: GOLD }}>
        <p className="text-lg font-extrabold" style={{ color: GOLD }}>{DEADLINE_MESSAGE}</p>
        <p className="mt-1 text-xs text-emerald-300">All dates are Eastern Time. Prices, dates and inclusions are proposed until approved. Registration is not open yet.</p>
      </div>

      <h3 className="mt-6 text-lg font-bold">Compare what's included</h3>
      <div className="mt-2 overflow-x-auto rounded-xl border border-emerald-700">
        <table className="w-full min-w-[34rem] text-sm">
          <thead>
            <tr className="bg-emerald-900/50 text-left">
              <th scope="col" className="p-3">Included</th>
              <th scope="col" className="p-3 text-center">General / Student</th>
              <th scope="col" className="p-3 text-center" style={{ color: GOLD }}>All Access</th>
              <th scope="col" className="p-3 text-center">VIP Legacy</th>
            </tr>
          </thead>
          <tbody>
            {COMPARE.map(([label, a, b, c]) => (
              <tr key={label} className="border-t border-emerald-800">
                <th scope="row" className="p-3 text-left font-normal text-emerald-100">{label}</th>
                <td className="p-3 text-center"><CellView v={a} /></td>
                <td className="p-3 text-center"><CellView v={b} /></td>
                <td className="p-3 text-center"><CellView v={c} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-emerald-300">{EXCLUDED}</p>

      <Fold label="All Access: full list">
        <ul className="list-disc space-y-1 pl-5">{ALL_ACCESS_ITEMS.map((t) => <li key={t}>{t}</li>)}</ul>
      </Fold>
      <Fold label="VIP Legacy: everything in All Access, plus">
        <ul className="list-disc space-y-1 pl-5">{VIP_EXTRAS.map((t) => <li key={t}>{t}</li>)}</ul>
        <p className="mt-3">VIP already includes All Access and registration, so you buy one ticket per person, never several levels. VIP guest admissions cover only the step show and designated entertainment event; they are not full weekend registrations.</p>
      </Fold>
      <Fold label="General and Student Admission: details">
        <p>A la carte registration options. They include registration and designated history, engagement and community activities. Meals, shirts and separately ticketed events cost extra.</p>
      </Fold>

      <h3 className="mt-6 text-lg font-bold">Payment plans (proposed)</h3>
      <div className="mt-2 grid gap-3 md:grid-cols-2">
        {(["vip", "allAccess"] as const).map((k) => {
          const p = PLAN_AMOUNTS[k]!;
          return (
            <div key={k} className="rounded-xl border border-emerald-700 p-4">
              <h4 className="font-bold" style={{ color: GOLD }}>{TICKETS[k].name}</h4>
              <ul className="mt-2 space-y-1 text-sm text-emerald-100">
                <li>Paid in full: {usd(p.full![0])}</li>
                <li>Three payments: {p.three!.every((x) => x === p.three![0]) ? `three monthly payments of ${usd(p.three![0])}` : p.three!.map(usd).join(", ")}</li>
                <li>Six payments: {p.six!.every((x) => x === p.six![0]) ? `six monthly payments of ${usd(p.six![0])}` : `${usd(p.six![0])} first, then five monthly payments of ${usd(p.six![1])}`}</li>
              </ul>
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-sm text-emerald-100">General and Student Admission are paid in full. Every plan finishes by June 30, 2028: six-payment plans must start by January 2028 and three-payment plans by April 2028. Later purchases are paid in full or on an approved shorter schedule.</p>
      <p className="mt-1 text-xs text-emerald-300">Installments depend on the registration provider and are not available for checkout yet.</p>
      <div className="mt-3 rounded-xl border border-emerald-700 p-4">
        <h4 className="font-bold" style={{ color: GOLD }}>Payment plan terms (proposed)</h4>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-emerald-100">
          <li><b>No fee and no interest.</b> {PLAN_TERMS.planFee === 0 && PLAN_TERMS.interestRate === 0 ? "A payment plan costs the same as paying in full." : null}</li>
          <li><b>{PLAN_TERMS.graceDays}-day grace period.</b> If a payment is missed, you have {PLAN_TERMS.graceDays} days after the due date to catch up.</li>
          <li><b>Move to a lower ticket.</b> If a payment is still unpaid after the grace period, what you have paid becomes credit toward a lower ticket level.</li>
          <li><b>June 30, 2028 deadline.</b> Any pass not paid in full by June 30, 2028 is released, and payments already made are kept as a donation to the scholarship fund.</li>
        </ul>
      </div>
      <a href={mail("T-BAR 2028 payment plan question")} className="ebn-no-print mt-3 inline-block rounded-md px-4 py-2 font-bold" style={{ backgroundColor: GOLD, color: DARK }}>Ask about a payment plan</a>
    </div>
  );
}

/** Public scholarship and next-reunion goals. Goals only: no progress is shown until pledges and collections are recorded. */
export function TbarScholarshipGoal() {
  const s = scholarshipParts(TICKETS.vip.inventory!);
  return (
    <div>
      <p className="text-lg font-bold">{PUBLIC_GOAL_LINE}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {[
          [usd(s.fromVip), `$${GOALS.vipScholarshipPerPass} from each of ${TICKETS.vip.inventory} VIP passes`],
          [usd(s.fromProceeds), "Planned from event proceeds"],
          [usd(GOALS.nextReserve), "Reserved to help launch the next T-BAR"],
        ].map(([big, label]) => (
          <div key={label} className="rounded-xl border border-emerald-700 p-4">
            <p className="text-2xl font-extrabold tabular-nums" style={{ color: GOLD }}>{big}</p>
            <p className="mt-1 text-sm text-emerald-100">{label}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-emerald-100">The VIP share is part of the {usd(GOALS.scholarship)} goal, not added on top. Sponsorships pay for the reunion and are not counted as scholarship money unless a sponsor designates a gift.</p>
      <p className="mt-1 text-xs text-emerald-300">These are goals. Pledged and collected amounts will be reported separately once funds are received.</p>
    </div>
  );
}

/** Hotel priority by ticket level. Dates and links stay hidden until a hotel block is confirmed. */
export function TbarHotelPriority() {
  const open = hotelOpenings(HOTEL_SETTINGS.bookableFrom);
  const groups: HotelGroup[] = ["vip", "allAccess", "generalStudent"];
  return (
    <div>
      <p className="text-emerald-100">Your ticket level, not how you pay, sets when you can reserve from the designated hotel room blocks.</p>
      <ol className="mt-4 grid gap-3 md:grid-cols-3">
        {groups.map((g) => (
          <li key={g} className="rounded-xl border border-emerald-700 p-4">
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{g === "vip" ? "Day 1" : `Day ${HOTEL_OFFSET_DAYS[g] + 1}`}</p>
            <p className="mt-1 font-bold">{HOTEL_GROUP_LABEL[g]}</p>
            <p className="mt-1 text-sm text-emerald-100">{open ? `Opens ${fmtDate(open[g])}` : g === "vip" ? "First 30 days of access" : `Access opens on day ${HOTEL_OFFSET_DAYS[g] + 1}`}</p>
          </li>
        ))}
      </ol>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-emerald-100">
        <li>Day 1 starts only once confirmed hotel rooms can be booked. Hotels have not been confirmed yet.</li>
        <li>Earlier groups keep access after later groups open.</li>
        <li>Payment plan buyers qualify once their first payment clears and their plan stays current.</li>
      </ul>
      <p className="mt-3 rounded-lg border-l-4 bg-emerald-900/30 p-3 text-sm" style={{ borderColor: GOLD }}>{HOTEL_DISCLAIMER}</p>
      {HOTEL_SETTINGS.links.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {HOTEL_SETTINGS.links.map((h) => <a key={h.url} href={h.url} target="_blank" rel="noreferrer" className="rounded-md border border-emerald-500 px-3 py-1.5 text-sm font-semibold">{h.name}</a>)}
        </div>
      )}
    </div>
  );
}

const FAQ: [string, string][] = [
  ["Are these prices final?", "No. Prices, July 1 prices, sales dates and inclusions are proposed until the committee and the Ohio University Alumni Association approve them."],
  ["When can I register?", `Registration is not open yet. Proposed opening days: ${TICKETS.vip.name} ${TICKETS.vip.salesOpenLabel}; ${TICKETS.allAccess.name} ${TICKETS.allAccess.salesOpenLabel}; General and Student ${TICKETS.general.salesOpenLabel}. ${DEADLINE_MESSAGE}`],
  ["What are the proposed ticket prices?", `Through June 30, 2028: ${TICKETS.vip.name} ${usd(TICKETS.vip.early)} (only ${TICKETS.vip.inventory} passes), ${TICKETS.allAccess.name} ${usd(TICKETS.allAccess.early)}, General ${usd(TICKETS.general.early)}, Student ${usd(TICKETS.student.early)}. From July 1, 2028: All Access ${usd(TICKETS.allAccess.late)}, General ${usd(TICKETS.general.late)}, Student ${usd(TICKETS.student.late)}. VIP Legacy stays ${usd(TICKETS.vip.late)}.`],
  ["What happens on July 1, 2028?", `All Access, General and Student prices increase. VIP Legacy stays ${usd(TICKETS.vip.late)} while its ${TICKETS.vip.inventory} passes last.`],
  ["When must a payment plan start?", `VIP Legacy and All Access can be paid in 3 or 6 payments, with no fee and no interest. Every plan must finish by June 30, 2028, so a 6 payment plan must start by ${monthLabel(LAST_START_MONTH.six)} and a 3 payment plan by ${monthLabel(LAST_START_MONTH.three)}. After that, tickets are paid in full. General and Student are always paid in full.`],
  ["What if I miss a payment?", `You have a ${PLAN_TERMS.graceDays} day grace period. After that, the money you paid becomes credit toward a lower ticket level. A balance not paid in full by June 30, 2028 releases the pass, and payments are kept as a donation to the scholarship fund.`],
  ["How do sponsors pay?", "Sponsors may pay in full or in four quarterly payments: September 1, 2027, December 1, 2027, March 1, 2028 and June 1, 2028. Sponsors who sign later pay any missed quarters at signing."],
  ["Do I need a registration and a VIP ticket?", "No. VIP Legacy includes All Access and registration. Buy one ticket per person."],
  ["What do VIP guest admissions cover?", "Two guest admissions to the step show and two to the designated entertainment event. They are not full weekend registrations."],
  ["Is my hotel included?", "No. Hotel rooms are purchased separately. Priority access does not guarantee a room, hotel or room type."],
  ["What is not included?", EXCLUDED],
  ["Are tickets or sponsorships tax deductible?", "Tax treatment has not been confirmed. Please check with your tax advisor."],
  ["Who do I contact?", `Email ${EBN_EMAIL}.`],
];

export function TbarFaq() {
  return (
    <div className="space-y-2">
      {FAQ.map(([q, a]) => <Fold key={q} label={q} tight><p>{a}</p></Fold>)}
    </div>
  );
}
