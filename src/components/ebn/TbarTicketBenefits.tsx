import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { EBN_THEME } from "@/lib/ebnLinks";
import { useEbnPrintMode } from "@/lib/ebnPrint";
import { TBAR_CONFIG, allAccessValue, vipValueBreakdown } from "@/lib/tbarFinance";

const { GOLD, DARK } = EBN_THEME;
const P = TBAR_CONFIG.prices;
const usd = (n: number) => `$${n.toFixed(2)}`;
const usd0 = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const C = TBAR_CONFIG.costs;
const PLAN = TBAR_CONFIG.paymentPlans;
const VALUE = allAccessValue();
const VIP = vipValueBreakdown();
const WINDOW_LABEL = { early: "Early bird", regular: "Regular", onsite: "At the door" } as const;
const SPONSORS: [string, number, number, string][] = [
  ["Corporate", P.corporate, C.corporatePasses, "Optional standard booth and recognition"],
  ["Gold", P.gold, C.goldPasses, "Other benefits being set by the committee"],
  ["Platinum", P.platinum, C.platinumPasses, "Other benefits being set by the committee"],
  ["Diamond", P.diamond, C.diamondPasses, "Gala table where available, premium activation, recognition and activity underwriting"],
];

/** Attendee package benefits from the revised proposal, plus the proposed VIP Pass extras (not yet approved). */
const IN = "Included";
const BENEFITS: [string, string, string, string][] = [
  ["Welcome and registration", "Badge, schedule and information desk", "Everything in Basic, plus priority check-in", "VIP check-in line, VIP badge and lanyard"],
  ["Legacy and engagement", "History sessions, tours, mentoring, affiliate information and the vendor marketplace", "All Basic activities", IN],
  ["VIP Legacy Reception", "Not included", "Not included", "Private reception before the Gala with honorees, speakers and university leaders, centered on the Templeton and Blackburn legacy; light refreshments"],
  ["Hotel room block", "Book once the block opens to all", "Book once the block opens to all", "First access to the room block at preferred hotels (hotels TBD)"],
  ["Urban Scholars Gala", "Separate ticket if space allows", "One admission and seated dinner", "Reserved front seating, grouped with your listed companion"],
  ["All Decades Tailgate Party", "Buy food directly from vendors; optional meal package if offered", "Two vendor meal vouchers and two nonalcoholic drink vouchers", "Two meal and three drink vouchers, plus reserved seating in the shaded VIP tent"],
  ["Vendor discount", "Not included", "20% off vendor purchases (being negotiated, TBD)", IN],
  ["Step show", "Separate ticket", "One admission", "Reserved front seating, plus two guest passes"],
  ["Weekend entertainment", "Separate ticket for the designated paid event", "One admission to the designated paid event", "Reserved front seating, plus two guest passes"],
  ["Sunday engagement breakfast", "Separate meal ticket", "One breakfast", IN],
  ["Commemorative shirt", "Optional purchase", "One shirt, ordered before the size cutoff", "Shirt plus a numbered T-BAR 2028 VIP keepsake"],
  ["Recognition and photo", "Not included", "Not included", "Listed in the program as a VIP Legacy Supporter (or anonymous, your choice); high-resolution group portrait to download"],
  ["EBN follow-up", "Affiliate information and opt-in outreach", "Same membership support", IN],
];

const LADDER = (t: { early: number; regular: number; onsite: number }) => [
  ["Early bird", "to Dec 31, 2027", t.early],
  ["Regular", "Jan 1 to Jul 25, 2028", t.regular],
  ["At the door", "from Jul 26, 2028", t.onsite],
] as const;

/** VIP sub-box with a Show/Hide chevron; closed by default like the other T-BAR sections. */
function VipPanel({ title, children }: { title: string; children: ReactNode }) {
  const [openState, setOpen] = useState(false);
  const printing = useEbnPrintMode();
  const open = openState || printing;
  return (
    <div className="rounded-lg border border-emerald-800 p-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 text-left text-sm font-bold"
        style={{ color: GOLD }}
      >
        {title}
        <span className="flex shrink-0 items-center gap-1 rounded-md border border-emerald-700 px-2 py-0.5 text-[11px] uppercase tracking-widest">
          {open ? "Hide" : "Show"}
          <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </span>
      </button>
      {open && <div className="mt-2">{children}</div>}
    </div>
  );
}

export default function TbarTicketBenefits() {
  return (
    <div>
      <p className="mb-3 rounded-lg border px-4 py-2 text-sm font-semibold text-emerald-50" style={{ borderColor: GOLD }}>
        <span style={{ color: GOLD }}>Tentative pricing:</span> All ticket prices shown are proposed and may change before tickets go on sale.
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        {([
          ["Basic", P.basic, TBAR_CONFIG.salesStarts.basic.label, "Affordable access to the history, engagement and community side of the weekend."],
          ["All Access", P.allAccess, TBAR_CONFIG.salesStarts.allAccess.label, "The full weekend bundle: Gala, two tailgate meals and two drinks, step show, entertainment, breakfast and a shirt. Replaces Basic; it is not an added charge."],
        ] as const).map(([name, prices, opens, blurb]) => (
          <div key={name} className="rounded-xl border p-4" style={{ borderColor: name === "All Access" ? GOLD : "rgb(6 95 70)", backgroundColor: DARK }}>
            <p className="text-lg font-extrabold" style={{ color: name === "All Access" ? GOLD : undefined }}>{name}</p>
            <p className="mt-1 text-xs text-emerald-200">{blurb}</p>
            <p className="mt-1 text-[11px] font-bold" style={{ color: GOLD }}>On sale {opens}</p>
            <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
              {LADDER(prices).map(([label, when, price]) => (
                <div key={label} className="rounded-lg border border-emerald-800 p-2">
                  <dt className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">{label}</dt>
                  <dd className="mt-0.5 text-base font-extrabold tabular-nums">{usd(price)}</dd>
                  <dd className="text-[10px] text-emerald-300">{when}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      <div className="mt-3 rounded-xl border-2 p-4" style={{ borderColor: GOLD, backgroundColor: DARK }}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-lg font-extrabold" style={{ color: GOLD }}>VIP Pass</p>
            <p className="mt-1 max-w-xl text-xs text-emerald-200">Everything in All Access, plus VIP extras. One ticket per person; it replaces All Access, not an added charge.</p>
          </div>
          <div className="rounded-lg border border-emerald-800 px-4 py-2 text-center">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">One price all year</p>
            <p className="text-xl font-extrabold tabular-nums">{usd(P.vip)}</p>
            <p className="text-[10px] font-bold" style={{ color: GOLD }}>Limited to {TBAR_CONFIG.vip.limit}</p>
            <p className="text-[10px] text-emerald-300">On sale {TBAR_CONFIG.salesStarts.vip.label}</p>
          </div>
        </div>
        <ul className="mt-3 grid gap-x-6 gap-y-1 text-sm text-emerald-100 sm:grid-cols-2">
          {[
            "VIP Legacy Reception before the Gala, with honorees and the Templeton and Blackburn story",
            "Reserved front seating at the Gala, step show and designated entertainment event",
            "Two guest passes to the step show and the designated entertainment event",
            "Express VIP check-in line, badge and lanyard",
            "First access to the hotel room block at preferred hotels (hotels TBD)",
            "Reserved seats in the shaded VIP tent at the tailgate, plus an extra drink voucher",
            "Numbered T-BAR 2028 VIP keepsake",
            "Program recognition and a downloadable professional group portrait",
            `${usd0(VIP.scholarship)} of every VIP Pass goes to the Urban Scholarship`,
          ].map((x) => <li key={x} className="flex gap-2"><span style={{ color: GOLD }}>★</span>{x}</li>)}
        </ul>

        <div className="mt-4 grid items-start gap-3 lg:grid-cols-2">
          <VipPanel title={`Where your ${usd(VIP.price)} goes`}>
            <table className="w-full text-sm">
              <tbody>
                {([
                  [usd(VIP.base), "All Access at the regular price: Gala, tailgate meals and drinks, step show, entertainment, breakfast and shirt"],
                  [usd(VIP.scholarship), "Direct gift to the EBN Urban Scholarship Endowment (tax treatment to be confirmed by the university)"],
                  [usd(VIP.extras), "VIP Legacy Reception refreshments, downloadable group portrait and numbered keepsake"],
                  [usd(VIP.premium), "Reserved front seating at three events, two guest passes to the step show and entertainment, shaded VIP tent seats at the tailgate, extra drink voucher and express check-in"],
                ] as const).map(([amt, what]) => (
                  <tr key={what} className="border-t border-emerald-900 align-top first:border-0">
                    <td className="py-1.5 pr-3 font-bold tabular-nums">{amt}</td>
                    <td className="py-1.5 text-emerald-100">{what}</td>
                  </tr>
                ))}
                <tr className="border-t-2 border-emerald-700 font-bold">
                  <td className="py-1.5 pr-3 tabular-nums" style={{ color: GOLD }}>{usd(VIP.price)}</td>
                  <td className="py-1.5">VIP Pass total</td>
                </tr>
              </tbody>
            </table>
            <p className="mt-2 text-[11px] text-emerald-300">
              That is {usd(VIP.overRegular)} more than regular All Access, or {usd(VIP.overEarly)} more than early bird. A 50-pass sellout sends {usd0(VIP.selloutScholarship)} straight to the scholarship, whether or not the weekend ends with a surplus.
            </p>
          </VipPanel>
          <VipPanel title="VIP terms (proposed)">
            <ul className="space-y-2 text-sm text-emerald-100">
              <li><span className="font-bold text-emerald-50">Payment plan holds your pass.</span> Your first of {PLAN.registrationMonths} payments (about {usd(VIP.monthly)} a month) holds one of the {TBAR_CONFIG.vip.limit} passes while payments stay current. A payment more than 30 days late releases the pass to the next buyer.</li>
              <li><span className="font-bold text-emerald-50">Sit together.</span> List your spouse or companion at checkout so your reserved seats are grouped. Your two guest passes cover the step show and entertainment; for other events, each guest needs their own ticket.</li>
              <li><span className="font-bold text-emerald-50">Recognition is your choice.</span> At signup, choose to be listed in the program as a VIP Legacy Supporter or stay anonymous.</li>
            </ul>
          </VipPanel>
        </div>
        <p className="mt-2 text-[11px] text-emerald-300">VIP extras and terms are proposed and need committee approval. The {usd(VIP.extras)} extras figure is a planning estimate until costs are confirmed.</p>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[44rem] text-sm">
          <thead>
            <tr className="text-left text-emerald-300">
              <th className="py-2 pr-3 font-semibold">What you get</th>
              <th className="py-2 pr-3 font-semibold">Basic</th>
              <th className="py-2 pr-3 font-semibold" style={{ color: GOLD }}>All Access</th>
              <th className="py-2 font-semibold" style={{ color: GOLD }}>VIP</th>
            </tr>
          </thead>
          <tbody>
            {BENEFITS.map(([benefit, basic, all, vip]) => (
              <tr key={benefit} className="border-t border-emerald-900 align-top">
                <td className="py-2 pr-3 font-semibold">{benefit}</td>
                <td className="py-2 pr-3 text-emerald-100">{basic}</td>
                <td className="py-2 pr-3 text-emerald-100">{all}</td>
                <td className="py-2" style={{ color: vip === IN ? undefined : GOLD }}>{vip === IN ? <span className="text-emerald-300">Included</span> : vip}</td>
              </tr>
            ))}
            <tr className="border-t border-emerald-900 align-top">
              <td className="py-2 pr-3 font-semibold">Not included</td>
              <td className="py-2 pr-3 text-emerald-300">Lodging, travel, parking, alcohol, dues, meals and separately ticketed events</td>
              <td className="py-2 pr-3 text-emerald-300">Lodging, travel, parking, alcohol, dues, optional excursions and unlisted events</td>
              <td className="py-2 text-emerald-300">Same as All Access</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
          <p className="text-sm font-bold" style={{ color: GOLD }}>All Access vs. buying each item separately</p>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[20rem] text-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-emerald-300">
                  <th className="py-1 pr-2 text-left font-bold">Bought alone</th>
                  {VALUE.windows.map((w) => <th key={w.window} className="py-1 pl-2 text-right font-bold">{WINDOW_LABEL[w.window]}</th>)}
                </tr>
              </thead>
              <tbody>
                {P.alaCarte.map((x) => (
                  <tr key={x.item} className="border-t border-emerald-900">
                    <td className="py-1.5 pr-2 text-emerald-100">{x.item}</td>
                    {VALUE.windows.map((w) => <td key={w.window} className="py-1.5 pl-2 text-right tabular-nums">{usd(x[w.window])}</td>)}
                  </tr>
                ))}
                <tr className="border-t-2 border-emerald-700 font-bold">
                  <td className="py-1.5 pr-2">Total bought separately</td>
                  {VALUE.windows.map((w) => <td key={w.window} className="py-1.5 pl-2 text-right tabular-nums">{usd(w.separate)}</td>)}
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {VALUE.windows.map((w) => (
              <div key={w.window} className="rounded-lg border p-2" style={{ borderColor: w.savings > 0 ? GOLD : "rgb(6 95 70)" }}>
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">All Access {WINDOW_LABEL[w.window].toLowerCase()}</p>
                <p className="text-base font-extrabold tabular-nums">{usd(w.price)}</p>
                {w.savings > 0
                  ? <p className="text-xs font-bold" style={{ color: GOLD }}>You save {usd(w.savings)} ({(w.savingsPct * 100).toFixed(1)}%)</p>
                  : <p className="text-[11px] text-emerald-300">No bundle savings at this price</p>}
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-emerald-300">Separate prices are proposed and need committee approval. Like tickets, they go up after December 31, 2027 and again at the door.</p>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
            <p className="text-sm font-bold" style={{ color: GOLD }}>Pay over time</p>
            <p className="mt-1 text-sm text-emerald-100">
              All Access can be paid in {PLAN.registrationMonths} monthly payments, about {usd(P.allAccess.early / PLAN.registrationMonths)} a month at the early bird price.
              All Access plans open July 1, 2027 and VIP plans March 1, 2027; the last plan starts in February 2028 so every payment is in by July 2028.
            </p>
            <p className="mt-1 text-xs text-emerald-300">Basic is paid in full. Payment plans are proposed and depend on the university registration system.</p>
          </div>
          <div className="rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
            <p className="text-sm font-bold" style={{ color: GOLD }}>What sponsors get</p>
            <ul className="mt-2 space-y-2 text-sm">
              {SPONSORS.map(([name, price, passes, extra]) => (
                <li key={name} className="border-t border-emerald-900 pt-2 first:border-0 first:pt-0">
                  <span className="font-bold">{name} {usd0(price)}</span>
                  <span className="text-emerald-100">: {passes} All Access passes (worth {usd0(passes * P.allAccess.early)} at early bird). {extra}.</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-emerald-300">Sponsor packages are subject to approval and capacity.</p>
          </div>
        </div>
      </div>

      <p className="mt-2 text-xs text-emerald-300">
        From the revised proposal. Benefits, capacity and refund terms are proposed and still need committee approval. Football tickets are separate.
      </p>
    </div>
  );
}
