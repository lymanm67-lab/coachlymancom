import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { EBN_THEME } from "@/lib/ebnLinks";
import { computeBudget, SPONSOR_STAGES, SPONSOR_TIERS, START_BUDGET, tierByKey, type BudgetAssumptions, type SponsorKey, type SponsorStage } from "@/lib/tbar2028";

const { GOLD, DARK, CARD } = EBN_THEME;
const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const num = "w-24 rounded-md border border-emerald-700 bg-emerald-950/60 px-2 py-1 text-right text-sm tabular-nums text-white";
const field = "w-full rounded-md border border-emerald-700 bg-emerald-950/60 px-2 py-1 text-sm text-white";

function Num({ label, value, onChange, step = 1 }: { label: string; value: number; onChange: (n: number) => void; step?: number }) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm">
      <span className="text-emerald-100">{label}</span>
      <input type="number" min={0} step={step} className={num} value={value} onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))} />
    </label>
  );
}
function Cap({ label, value, onChange }: { label: string; value: number | null; onChange: (n: number | null) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm">
      <span className="text-emerald-100">{label}</span>
      <input type="number" min={0} placeholder="Not set" className={num} value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? null : Math.max(0, Number(e.target.value) || 0))} />
    </label>
  );
}

type Inquiry = {
  id: string; created_at: string; organization: string; contact_name: string; email: string; phone: string | null; level: string; website: string | null;
  booth_interest: string; guest_names: string | null; guests_later: boolean; private_needs_followup: boolean; notes: string | null;
  stage: SponsorStage; agreement_signed_at: string | null; amount_committed: number | null; amount_collected: number;
  artwork_due: string | null; artwork_received: boolean; program_placement: string | null; recognition_items: string | null; guests_assigned: number; fulfillment_notes: string | null;
};

function SponsorPipeline() {
  const [rows, setRows] = useState<Inquiry[]>([]);
  const [msg, setMsg] = useState("");
  const load = () => supabase.from("ebn_tbar_sponsor_inquiries").select("*").order("created_at", { ascending: false }).then(({ data }) => setRows((data as Inquiry[]) ?? []));
  useEffect(() => { load(); }, []);
  const save = async (id: string, patch: Partial<Inquiry>) => {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    const { error } = await supabase.from("ebn_tbar_sponsor_inquiries").update(patch).eq("id", id);
    setMsg(error ? "Could not save. Please try again." : "Saved");
    setTimeout(() => setMsg(""), 1500);
  };
  const totals = useMemo(() => ({
    inquiries: rows.filter((r) => r.stage === "inquiry").length,
    committed: rows.filter((r) => r.stage === "committed" || r.stage === "paid").reduce((s, r) => s + Number(r.amount_committed || 0), 0),
    collected: rows.reduce((s, r) => s + Number(r.amount_collected || 0), 0),
  }), [rows]);
  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="text-lg font-bold">Sponsor pipeline</h4>
        {msg && <span className="text-xs text-emerald-300" role="status">{msg}</span>}
      </div>
      <p className="text-sm text-emerald-200">A form submission is only an inquiry. Move it to Committed after the agreement is signed, and record payments as they are collected.</p>
      <div className="mt-3 grid grid-cols-3 gap-3 text-center">
        {[["Open inquiries", String(totals.inquiries)], ["Signed commitments", usd(totals.committed)], ["Collected", usd(totals.collected)]].map(([l, v]) => (
          <div key={l} className="rounded-lg border border-emerald-700 p-3"><p className="text-xl font-extrabold" style={{ color: GOLD }}>{v}</p><p className="text-xs text-emerald-200">{l}</p></div>
        ))}
      </div>
      {rows.length === 0 && <p className="mt-3 text-sm text-emerald-300">No sponsor inquiries yet.</p>}
      <div className="mt-3 space-y-3">
        {rows.map((r) => {
          const tier = r.level !== "undecided" ? tierByKey(r.level as SponsorKey) : null;
          return (
            <details key={r.id} className="rounded-xl border border-emerald-700 p-3">
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2">
                <span className="font-bold">{r.organization} <span className="font-normal text-emerald-300">· {tier ? tier.name : "Level undecided"}</span></span>
                <span className="rounded-full px-2 py-0.5 text-xs font-bold uppercase" style={{ backgroundColor: r.stage === "paid" ? GOLD : "transparent", color: r.stage === "paid" ? DARK : GOLD, border: `1px solid ${GOLD}` }}>{r.stage}</span>
              </summary>
              <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
                <div className="space-y-1 text-emerald-100">
                  <p>{r.contact_name} · <a className="underline" href={`mailto:${r.email}`}>{r.email}</a>{r.phone ? ` · ${r.phone}` : ""}</p>
                  {r.website && <p><a className="underline" href={r.website} target="_blank" rel="noreferrer">{r.website}</a></p>}
                  <p>Booth: {r.booth_interest}. Guests: {r.guests_later ? "names to come" : r.guest_names || "none listed"}</p>
                  {r.private_needs_followup && <p className="font-semibold" style={{ color: GOLD }}>Follow up privately about accessibility or dietary needs.</p>}
                  {r.notes && <p className="whitespace-pre-line">{r.notes}</p>}
                  <p className="text-xs text-emerald-400">Received {new Date(r.created_at).toLocaleDateString("en-US")}</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="col-span-2">Stage<select className={field} value={r.stage} onChange={(e) => save(r.id, { stage: e.target.value as SponsorStage })}>{SPONSOR_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}</select></label>
                  <label>Agreement signed<input type="date" className={field} defaultValue={r.agreement_signed_at ?? ""} onBlur={(e) => save(r.id, { agreement_signed_at: e.target.value || null })} /></label>
                  <label>Committed $<input type="number" min={0} className={field} defaultValue={r.amount_committed ?? (tier?.price ?? "")} onBlur={(e) => save(r.id, { amount_committed: e.target.value === "" ? null : Number(e.target.value) })} /></label>
                  <label>Collected $<input type="number" min={0} className={field} defaultValue={r.amount_collected} onBlur={(e) => save(r.id, { amount_collected: Number(e.target.value) || 0 })} /></label>
                  <label>Guests assigned{tier ? ` (of ${tier.passes})` : ""}<input type="number" min={0} className={field} defaultValue={r.guests_assigned} onBlur={(e) => save(r.id, { guests_assigned: Number(e.target.value) || 0 })} /></label>
                  <label>Artwork due<input type="date" className={field} defaultValue={r.artwork_due ?? ""} onBlur={(e) => save(r.id, { artwork_due: e.target.value || null })} /></label>
                  <label className="flex items-end gap-2 pb-1"><input type="checkbox" checked={r.artwork_received} onChange={(e) => save(r.id, { artwork_received: e.target.checked })} />Artwork received</label>
                  <label className="col-span-2">Program placement<input className={field} defaultValue={r.program_placement ?? ""} onBlur={(e) => save(r.id, { program_placement: e.target.value || null })} /></label>
                  <label className="col-span-2">Recognition items<input className={field} defaultValue={r.recognition_items ?? ""} onBlur={(e) => save(r.id, { recognition_items: e.target.value || null })} /></label>
                  <label className="col-span-2">Fulfillment notes<textarea rows={2} className={field} defaultValue={r.fulfillment_notes ?? ""} onBlur={(e) => save(r.id, { fulfillment_notes: e.target.value || null })} /></label>
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}

/** Committee-only budget dashboard for the starting scenario. Every assumption is editable. */
export default function TbarBudgetDashboard() {
  const [a, setA] = useState<BudgetAssumptions>(START_BUDGET);
  const b = useMemo(() => computeBudget(a), [a]);
  const set = <K extends keyof BudgetAssumptions>(k: K, v: BudgetAssumptions[K]) => setA((x) => ({ ...x, [k]: v }));
  const setSponsor = (k: SponsorKey, n: number) => setA((x) => ({ ...x, sponsors: { ...x.sponsors, [k]: n } }));
  const setExpense = (i: number, n: number) => setA((x) => ({ ...x, expenses: x.expenses.map((e, j) => (j === i ? { ...e, amount: n } : e)) }));
  const setCap = (k: keyof BudgetAssumptions["capacity"], n: number | null) => setA((x) => ({ ...x, capacity: { ...x.capacity, [k]: n } }));
  return (
    <section className="rounded-2xl border-2 p-5" style={{ borderColor: GOLD, backgroundColor: CARD }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>Committee only</p>
          <h3 className="text-xl font-bold">T-BAR 2028 budget dashboard</h3>
        </div>
        <button type="button" onClick={() => setA(START_BUDGET)} className="rounded-md border border-emerald-600 px-3 py-1.5 text-sm font-semibold">Reset to starting scenario</button>
      </div>
      <p className="mt-1 text-sm text-emerald-200">Forecast only. Expense lines are planning allocations based on the 2025 total expense benchmark, not verified historical line items. Individually purchased tickets are counted at the June 30 price.</p>

      {b.warnings.length > 0 && (
        <ul className="mt-3 space-y-1 rounded-lg border border-red-400/60 bg-red-950/40 p-3 text-sm text-red-100" role="alert">{b.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="space-y-2 rounded-xl border border-emerald-700 p-4">
          <h4 className="font-bold" style={{ color: GOLD }}>Registrations</h4>
          <Num label="VIP Legacy (max 50)" value={a.vip} onChange={(n) => set("vip", n)} />
          <Num label="All Access, individually bought (max 300)" value={a.allAccess} onChange={(n) => set("allAccess", n)} />
          <Num label="General" value={a.general} onChange={(n) => set("general", n)} />
          <Num label="Student" value={a.student} onChange={(n) => set("student", n)} />
          <h4 className="pt-2 font-bold" style={{ color: GOLD }}>Sponsors</h4>
          {SPONSOR_TIERS.map((t) => <Num key={t.key} label={`${t.name} (max ${t.max})`} value={a.sponsors[t.key]} onChange={(n) => setSponsor(t.key, n)} />)}
        </div>
        <div className="space-y-2 rounded-xl border border-emerald-700 p-4">
          <h4 className="font-bold" style={{ color: GOLD }}>A la carte and vendors</h4>
          <Num label="Gala tickets" value={a.galaTickets} onChange={(n) => set("galaTickets", n)} />
          <Num label="Gala price" value={a.galaPrice} onChange={(n) => set("galaPrice", n)} />
          <Num label="Step show tickets" value={a.stepShowTickets} onChange={(n) => set("stepShowTickets", n)} />
          <Num label="Step show price" value={a.stepShowPrice} onChange={(n) => set("stepShowPrice", n)} />
          <Num label="Entertainment tickets" value={a.entertainmentTickets} onChange={(n) => set("entertainmentTickets", n)} />
          <Num label="Entertainment price" value={a.entertainmentPrice} onChange={(n) => set("entertainmentPrice", n)} />
          <Num label="Breakfast tickets" value={a.breakfastTickets} onChange={(n) => set("breakfastTickets", n)} />
          <Num label="Breakfast price" value={a.breakfastPrice} onChange={(n) => set("breakfastPrice", n)} />
          <Num label="Separately sold booths" value={a.boothsSold} onChange={(n) => set("boothsSold", n)} />
          <Num label="Booth price" value={a.boothPrice} step={0.01} onChange={(n) => set("boothPrice", n)} />
          <p className="text-xs text-emerald-300">Sponsor-included booths are not counted here.</p>
        </div>
        <div className="space-y-2 rounded-xl border border-emerald-700 p-4">
          <h4 className="font-bold" style={{ color: GOLD }}>Operating expenses</h4>
          {a.expenses.map((e, i) => <Num key={e.label} label={e.label} value={e.amount} onChange={(n) => setExpense(i, n)} />)}
          <h4 className="pt-2 font-bold" style={{ color: GOLD }}>Approved capacities</h4>
          <Cap label="Registered guests" value={a.capacity.guests} onChange={(n) => setCap("guests", n)} />
          <Cap label="Gala seats" value={a.capacity.gala} onChange={(n) => setCap("gala", n)} />
          <Cap label="VIP Reception" value={a.capacity.reception} onChange={(n) => setCap("reception", n)} />
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <table className="w-full text-sm">
          <caption className="pb-2 text-left font-bold" style={{ color: GOLD }}>Revenue forecast</caption>
          <tbody>
            {b.revenue.map((r) => <tr key={r.label} className="border-t border-emerald-800"><td className="py-1.5 text-emerald-100">{r.label}</td><td className="py-1.5 text-right tabular-nums">{usd(r.amount)}</td></tr>)}
            <tr className="border-t-2 border-emerald-600 font-bold"><td className="py-1.5">Total revenue</td><td className="py-1.5 text-right tabular-nums">{usd(b.totalRevenue)}</td></tr>
            <tr className="border-t border-emerald-800"><td className="py-1.5 text-emerald-100">Operating expenses</td><td className="py-1.5 text-right tabular-nums">-{usd(b.totalExpenses)}</td></tr>
            <tr className="border-t border-emerald-800 font-bold"><td className="py-1.5">Revenue less operating expenses</td><td className="py-1.5 text-right tabular-nums" style={{ color: b.net < 0 ? "#fca5a5" : GOLD }}>{usd(b.net)}</td></tr>
            <tr className="border-t border-emerald-800"><td className="py-1.5 text-emerald-100">Scholarship allocation (includes {usd(b.scholarshipParts.fromVip)} from VIP)</td><td className="py-1.5 text-right tabular-nums">-{usd(b.scholarship)}</td></tr>
            <tr className="border-t border-emerald-800"><td className="py-1.5 text-emerald-100">Next T-BAR reserve</td><td className="py-1.5 text-right tabular-nums">-{usd(b.reserve)}</td></tr>
            <tr className="border-t-2 border-emerald-600 font-bold"><td className="py-1.5">Remaining projected balance</td><td className="py-1.5 text-right tabular-nums" style={{ color: b.remaining < 0 ? "#fca5a5" : GOLD }}>{usd(b.remaining)}</td></tr>
          </tbody>
        </table>
        <div className="space-y-2 text-sm">
          <p className="font-bold" style={{ color: GOLD }}>Checks</p>
          <p>Minimum revenue for operations and both allocations: <b>{usd(b.minimumRevenue)}</b> ({b.totalRevenue >= b.minimumRevenue ? "met" : `short ${usd(b.minimumRevenue - b.totalRevenue)}`})</p>
          <p>Registered guests: {a.vip} VIP + {a.allAccess} All Access + {b.sponsorPasses} sponsor passes + {a.general} General + {a.student} Student = <b>{b.guests.toLocaleString("en-US")}</b> (goal 1,000)</p>
          <p>Paid by June 30 target (80% of individually purchased): <b>{b.paidByDeadlineTarget.toLocaleString("en-US")}</b> registrations</p>
          <p>Gala: {b.galaBundled} bundled guests + {a.galaTickets} separate = <b>{b.galaSeats}</b> seats before complimentary admissions</p>
          <p>VIP Reception: {a.vip} VIP + {b.sponsorPasses} sponsor guests = <b>{b.receptionGuests}</b> before honorees, speakers and staff</p>
          <p className="rounded-lg border border-emerald-700 p-2 text-emerald-100">If every sponsor package sold ({usd(b.fullSponsorInventoryRevenue)} gross, planning only), sponsor reception invitations would reach 480 and the reception {a.vip + 480} people. That needs a larger venue and more VIP reception budget than this scenario carries.</p>
          <p className="text-xs text-emerald-300">Track signed commitments, collections, refunds, outstanding installments and actual spending in the committee cash tools; this dashboard is the forecast.</p>
        </div>
      </div>

      <SponsorPipeline />
    </section>
  );
}
