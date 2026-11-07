import { EBN_THEME } from "@/lib/ebnLinks";
import { TBAR_CONFIG } from "@/lib/tbarFinance";

const { GOLD, DARK } = EBN_THEME;
const P = TBAR_CONFIG.prices;
const usd = (n: number) => `$${n.toFixed(2)}`;

/** Attendee package benefits from the revised proposal's "Recommended attendee packages and value" table. */
const BENEFITS: [string, string, string][] = [
  ["Welcome and registration", "Badge, schedule and information desk", "Everything in Basic, plus priority check-in"],
  ["Legacy and engagement", "History sessions, tours, mentoring, affiliate information and the vendor marketplace", "All Basic activities"],
  ["Urban Scholars Gala", "Separate ticket if space allows", "One admission and seated dinner"],
  ["All Decades Tailgate Party", "Buy food directly from vendors; optional meal package if offered", "Two vendor meal vouchers and two nonalcoholic drink vouchers"],
  ["Vendor discount", "Not included", "20% off vendor purchases (being negotiated, TBD)"],
  ["Step show", "Separate ticket", "One admission"],
  ["Weekend entertainment", "Separate ticket for the designated paid event", "One admission to the designated paid event"],
  ["Sunday engagement breakfast", "Separate meal ticket", "One breakfast"],
  ["Commemorative shirt", "Optional purchase", "One shirt, ordered before the size cutoff"],
  ["EBN follow-up", "Affiliate information and opt-in outreach", "Same membership support"],
];

const LADDER = (t: { early: number; regular: number; onsite: number }) => [
  ["Early bird", "to Dec 31, 2027", t.early],
  ["Regular", "Jan 1 to Jul 25, 2028", t.regular],
  ["At the door", "from Jul 26, 2028", t.onsite],
] as const;

export default function TbarTicketBenefits() {
  return (
    <div>
      <div className="grid gap-3 md:grid-cols-2">
        {([
          ["Basic", P.basic, "Affordable access to the history, engagement and community side of the weekend."],
          ["All Access", P.allAccess, "The full weekend bundle: Gala, two tailgate meals and two drinks, step show, entertainment, breakfast and a shirt. Replaces Basic; it is not an added charge."],
        ] as const).map(([name, prices, blurb]) => (
          <div key={name} className="rounded-xl border p-4" style={{ borderColor: name === "All Access" ? GOLD : "rgb(6 95 70)", backgroundColor: DARK }}>
            <p className="text-lg font-extrabold" style={{ color: name === "All Access" ? GOLD : undefined }}>{name}</p>
            <p className="mt-1 text-xs text-emerald-200">{blurb}</p>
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

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[34rem] text-sm">
          <thead>
            <tr className="text-left text-emerald-300">
              <th className="py-2 pr-3 font-semibold">What you get</th>
              <th className="py-2 pr-3 font-semibold">Basic</th>
              <th className="py-2 font-semibold" style={{ color: GOLD }}>All Access</th>
            </tr>
          </thead>
          <tbody>
            {BENEFITS.map(([benefit, basic, all]) => (
              <tr key={benefit} className="border-t border-emerald-900 align-top">
                <td className="py-2 pr-3 font-semibold">{benefit}</td>
                <td className="py-2 pr-3 text-emerald-100">{basic}</td>
                <td className="py-2 text-emerald-100">{all}</td>
              </tr>
            ))}
            <tr className="border-t border-emerald-900 align-top">
              <td className="py-2 pr-3 font-semibold">Not included</td>
              <td className="py-2 pr-3 text-emerald-300">Lodging, travel, parking, alcohol, dues, meals and separately ticketed events</td>
              <td className="py-2 text-emerald-300">Lodging, travel, parking, alcohol, dues, optional excursions and unlisted events</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-emerald-300">
        From the revised proposal. Benefits, capacity and refund terms are proposed and still need committee approval. Football tickets are separate.
      </p>
    </div>
  );
}
