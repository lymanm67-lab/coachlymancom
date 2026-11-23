import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { EBN_THEME } from "@/lib/ebnLinks";
import {
  DEFAULT_POLICY, cashOnHand, decisionPoints, fundingTotals, sampleData,
  type CashPolicy, type CommitmentRow, type DecisionPoint, type FundingKind, type FundingRow, type FundingStatus,
} from "@/lib/tbarCashPlan";
import { TbarScenarioExplorer, money, type HistoryInfo } from "@/components/ebn/TbarCalculator";

const { GOLD, DARK, CARD } = EBN_THEME;
const POS = "#4ade80";
const NEG = "#f87171";
const field = "w-full rounded-lg border border-emerald-700 bg-black/30 px-3 py-2 text-sm text-emerald-50 outline-none placeholder:text-emerald-400 focus:border-emerald-400";
const KINDS: FundingKind[] = ["corporate", "diamond", "vendor", "affiliate", "university", "ebn", "registration", "other"];
const KIND_LABEL: Record<FundingKind, string> = {
  corporate: "Corporate sponsor", diamond: "Diamond sponsor", vendor: "Vendor", affiliate: "Chapter gift",
  university: "University / OUAA", ebn: "Alumni network", registration: "Registrations", other: "Other",
};
const STATUS: FundingStatus[] = ["targeted", "signed", "received"];
const today = () => new Date().toISOString().slice(0, 10);
const nice = (d: string | null) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "none");
const DECISION_COLOR: Record<string, string> = { Proceed: POS, Hold: GOLD, "Reduce scope": NEG, "Deadline passed": "#94a3b8" };

type Settings = CashPolicy & { history_verified: boolean; history_source: string | null; history_years: string | null; history_basis: string | null; history_average_loss: number };

const num = (v: unknown) => Number(v ?? 0);

function H({ children }: { children: React.ReactNode }) {
  return <h3 className="text-sm font-bold uppercase tracking-widest" style={{ color: GOLD }}>{children}</h3>;
}

function DecisionList({ points, label }: { points: DecisionPoint[]; label: string }) {
  if (!points.length) return <p className="mt-2 text-sm text-emerald-300">No open cancellation deadlines. Add a commitment with a cancellation deadline to see a decision.</p>;
  return (
    <ul className="mt-3 space-y-2" aria-label={label}>
      {points.map((p) => (
        <li key={p.commitmentId} className="rounded-xl border border-emerald-800 p-3" style={{ backgroundColor: DARK }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold">{p.item}</span>
            <span className="rounded-full px-3 py-0.5 text-xs font-extrabold uppercase tracking-widest" style={{ backgroundColor: DECISION_COLOR[p.decision], color: DARK }}>{p.decision}</span>
          </div>
          <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-xs sm:grid-cols-4">
            <div><dt className="text-emerald-300">Deadline</dt><dd>{nice(p.deadline)} ({p.daysLeft >= 0 ? `${p.daysLeft} days` : "passed"})</dd></div>
            <div><dt className="text-emerald-300">Needed</dt><dd className="tabular-nums">{money(p.needed)}</dd></div>
            <div><dt className="text-emerald-300">Cash received now</dt><dd className="tabular-nums">{money(p.actualCash)}</dd></div>
            <div><dt className="text-emerald-300">Projected at deadline</dt><dd className="tabular-nums">{money(p.projectedCash)}</dd></div>
          </dl>
          <p className="mt-2 text-sm">
            {p.gap > 0 && <span className="font-bold" style={{ color: NEG }}>Gap {money(p.gap)}. </span>}
            {p.nextAction}
          </p>
        </li>
      ))}
    </ul>
  );
}

/** Committee-only cash plan plus the full scenario explorer. Server rules limit these tables to editors and above. */
export default function TbarCommitteePlanner() {
  const [funding, setFunding] = useState<FundingRow[]>([]);
  const [commitments, setCommitments] = useState<CommitmentRow[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [useSample, setUseSample] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [nf, setNf] = useState({ source: "", kind: "corporate" as FundingKind, amount: "", status: "targeted" as FundingStatus, restricted: false, expected_date: "" });
  const [nc, setNc] = useState({ item: "", total: "", deposit: "", deposit_due: "", balance_due: "", paid: "", cancel: "", smaller: "" });

  const load = async () => {
    const [f, c, s] = await Promise.all([
      supabase.from("ebn_tbar_funding").select("*").order("expected_date", { ascending: true }),
      supabase.from("ebn_tbar_commitments").select("*").order("cancellation_deadline", { ascending: true }),
      supabase.from("ebn_tbar_settings").select("*").eq("id", 1).maybeSingle(),
    ]);
    const fr = (f.data ?? []).map((r: any) => ({ ...r, amount: num(r.amount) })) as FundingRow[];
    const cr = (c.data ?? []).map((r: any) => ({
      ...r, total_amount: num(r.total_amount), deposit_amount: num(r.deposit_amount), paid_amount: num(r.paid_amount),
      smaller_plan_amount: r.smaller_plan_amount === null ? null : num(r.smaller_plan_amount),
    })) as CommitmentRow[];
    setFunding(fr);
    setCommitments(cr);
    const sd: any = s.data;
    setSettings(sd ? {
      reserve_required: num(sd.reserve_required), refund_exposure: num(sd.refund_exposure), hold_days: num(sd.hold_days),
      count_signed_in_projection: !!sd.count_signed_in_projection, late_payment_days: num(sd.late_payment_days),
      history_verified: !!sd.history_verified, history_source: sd.history_source, history_years: sd.history_years, history_basis: sd.history_basis,
      history_average_loss: num(sd.history_average_loss),
    } : { ...DEFAULT_POLICY, history_verified: false, history_source: null, history_years: null, history_basis: null, history_average_loss: 123000 });
    if (!loaded && !fr.length && !cr.length) setUseSample(true);
    setLoaded(true);
  };
  useEffect(() => { load(); }, []);

  const sample = useMemo(() => sampleData(today()), []);
  const F = useSample ? sample.funding : funding;
  const CM = useSample ? sample.commitments : commitments;
  const policy: CashPolicy = settings ?? DEFAULT_POLICY;
  const totals = fundingTotals(F);
  const onHand = cashOnHand(F, CM);
  const points = useMemo(() => decisionPoints(F, CM, policy, today()), [F, CM, policy]);
  const latePoints = useMemo(() => decisionPoints(F, CM, policy, today(), { lateDays: policy.late_payment_days }), [F, CM, policy]);
  const lateChanged = latePoints.filter((p, i) => points[i] && p.decision !== points[i].decision);
  const corporateReceived = F.filter((f) => f.kind === "corporate" && f.status === "received").length;
  const history: HistoryInfo | null = settings ? {
    source: settings.history_source ?? "", years: settings.history_years ?? "", basis: settings.history_basis ?? "",
    average_loss: settings.history_average_loss,
    verified: settings.history_verified && !!settings.history_source?.trim() && !!settings.history_years?.trim() && !!settings.history_basis?.trim(),
  } : null;

  const flash = (m: string) => { setMsg(m); setTimeout(() => setMsg(null), 3000); };

  const addFunding = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(nf.amount);
    if (!nf.source.trim() || !(amount >= 0)) return flash("Add a source name and an amount.");
    const { error } = await supabase.from("ebn_tbar_funding").insert({
      source: nf.source.trim(), kind: nf.kind, amount, status: nf.status, restricted: nf.restricted,
      expected_date: nf.expected_date || null, received_date: nf.status === "received" ? today() : null,
    });
    if (error) return flash("Could not save. Only committee members (editor level or higher) can add funding.");
    setNf({ ...nf, source: "", amount: "", expected_date: "" });
    load(); flash("Funding saved.");
  };

  const updateFunding = async (id: string, patch: Partial<FundingRow>) => {
    const { error } = await supabase.from("ebn_tbar_funding").update(patch).eq("id", id);
    if (error) return flash("Could not update.");
    load();
  };
  const deleteRow = async (table: "ebn_tbar_funding" | "ebn_tbar_commitments", id: string) => {
    if (!confirm("Delete this row?")) return;
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return flash("Could not delete.");
    load();
  };

  const addCommitment = async (e: React.FormEvent) => {
    e.preventDefault();
    const total = Number(nc.total);
    if (!nc.item.trim() || !(total > 0)) return flash("Add an item and its total cost.");
    const { error } = await supabase.from("ebn_tbar_commitments").insert({
      item: nc.item.trim(), total_amount: total, deposit_amount: Number(nc.deposit || 0),
      deposit_due: nc.deposit_due || null, balance_due: nc.balance_due || null, paid_amount: Number(nc.paid || 0),
      cancellation_deadline: nc.cancel || null, smaller_plan_amount: nc.smaller ? Number(nc.smaller) : null,
      status: Number(nc.paid || 0) >= total ? "paid" : "planned",
    });
    if (error) return flash("Could not save the commitment.");
    setNc({ item: "", total: "", deposit: "", deposit_due: "", balance_due: "", paid: "", cancel: "", smaller: "" });
    load(); flash("Commitment saved.");
  };

  const updateCommitment = async (id: string, patch: Partial<CommitmentRow>) => {
    const { error } = await supabase.from("ebn_tbar_commitments").update(patch).eq("id", id);
    if (error) return flash("Could not update.");
    load();
  };

  const saveSettings = async () => {
    if (!settings) return;
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from("ebn_tbar_settings").upsert({ id: 1, ...settings, updated_by: u.user?.id ?? null });
    flash(error ? "Could not save the policy." : "Policy saved.");
    if (!error) load();
  };

  const sset = (p: Partial<Settings>) => setSettings((prev) => (prev ? { ...prev, ...p } : prev));

  return (
    <section id="tbar-simulator" className="scroll-mt-24 space-y-8 rounded-2xl border border-emerald-800 p-6" style={{ backgroundColor: CARD }}>
      <div>
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>T-BAR Committee only</p>
        <h2 className="mt-1 text-2xl font-extrabold">T-BAR cash plan and simulator</h2>
        <p className="mt-1 text-sm text-emerald-100">Track money promised, signed and received, see what is due at each deadline, and decide when it is safe to commit spending.</p>
        {msg && <p className="mt-2 text-sm font-semibold" style={{ color: GOLD }} role="status">{msg}</p>}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3" style={{ borderColor: useSample ? GOLD : "rgb(6 95 70)", backgroundColor: DARK }}>
        <p className="text-sm">
          {useSample ? <><b style={{ color: GOLD }}>Showing sample data.</b> Nothing here is real or saved. Turn it off to enter the committee's numbers.</> : "Showing the committee's saved numbers."}
        </p>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={useSample} onChange={(e) => setUseSample(e.target.checked)} /> Sample data
        </label>
      </div>

      {/* Funding */}
      <div>
        <H>Funding: targeted, signed and received</H>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            ["Targeted", totals.targeted], ["Signed", totals.signed], ["Received", totals.received],
            ["Unrestricted on hand", onHand], ["Restricted (scholarships)", totals.restrictedReceived],
          ].map(([l, v]) => (
            <div key={l as string} className="rounded-xl border border-emerald-800 p-3" style={{ backgroundColor: DARK }}>
              <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">{l}</p>
              <p className="mt-1 text-lg font-extrabold tabular-nums">{money(v as number)}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-emerald-300">Unrestricted on hand is received unrestricted cash less what has been paid out. Restricted scholarship gifts never count toward operations or the reserve.</p>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-xs">
            <thead><tr className="text-left text-emerald-300">
              <th className="py-1 pr-2">Source</th><th>Type</th><th className="text-right">Amount</th><th>Status</th><th>Expected</th><th>Restricted</th><th />
            </tr></thead>
            <tbody>
              {F.map((r) => (
                <tr key={r.id} className="border-b border-emerald-900">
                  <td className="py-1.5 pr-2 font-semibold">{r.source}</td>
                  <td>{KIND_LABEL[r.kind]}</td>
                  <td className="text-right tabular-nums">{money(r.amount)}</td>
                  <td>
                    {useSample ? r.status : (
                      <select className="rounded bg-black/30 px-1 py-0.5" value={r.status} aria-label={`Status for ${r.source}`}
                        onChange={(e) => updateFunding(r.id, { status: e.target.value as FundingStatus, received_date: e.target.value === "received" ? today() : null })}>
                        {STATUS.map((s) => <option key={s} value={s} className="text-stone-900">{s}</option>)}
                      </select>
                    )}
                  </td>
                  <td>{nice(r.expected_date)}</td>
                  <td>{r.restricted ? "Yes" : "No"}</td>
                  <td className="text-right">{!useSample && <button type="button" className="text-red-300 underline" onClick={() => deleteRow("ebn_tbar_funding", r.id)}>Delete</button>}</td>
                </tr>
              ))}
              {!F.length && <tr><td colSpan={7} className="py-2 text-emerald-300">No funding entered yet.</td></tr>}
            </tbody>
          </table>
        </div>

        {!useSample && (
          <form onSubmit={addFunding} className="mt-3 grid gap-2 sm:grid-cols-6">
            <input className={`${field} sm:col-span-2`} placeholder="Source (sponsor or donor)" value={nf.source} onChange={(e) => setNf({ ...nf, source: e.target.value })} aria-label="Funding source" maxLength={120} />
            <select className={field} value={nf.kind} onChange={(e) => setNf({ ...nf, kind: e.target.value as FundingKind })} aria-label="Funding type">
              {KINDS.map((k) => <option key={k} value={k} className="text-stone-900">{KIND_LABEL[k]}</option>)}
            </select>
            <input className={field} type="number" min={0} placeholder="Amount" value={nf.amount} onChange={(e) => setNf({ ...nf, amount: e.target.value })} aria-label="Amount" />
            <select className={field} value={nf.status} onChange={(e) => setNf({ ...nf, status: e.target.value as FundingStatus })} aria-label="Funding status">
              {STATUS.map((s) => <option key={s} value={s} className="text-stone-900">{s}</option>)}
            </select>
            <input className={field} type="date" value={nf.expected_date} onChange={(e) => setNf({ ...nf, expected_date: e.target.value })} aria-label="Expected receipt date" />
            <label className="flex items-center gap-2 text-xs sm:col-span-3"><input type="checkbox" checked={nf.restricted} onChange={(e) => setNf({ ...nf, restricted: e.target.checked })} /> Restricted (for example Urban Scholars gifts)</label>
            <button type="submit" className="rounded-md px-4 py-2 text-sm font-bold sm:col-span-3" style={{ backgroundColor: GOLD, color: DARK }}>Add funding</button>
          </form>
        )}
      </div>

      {/* Commitments */}
      <div>
        <H>Spending commitments, deposits and deadlines</H>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[44rem] text-xs">
            <thead><tr className="text-left text-emerald-300">
              <th className="py-1 pr-2">Item</th><th className="text-right">Total</th><th className="text-right">Deposit</th><th>Deposit due</th><th>Balance due</th><th className="text-right">Paid</th><th>Cancel by</th><th className="text-right">Smaller plan</th><th />
            </tr></thead>
            <tbody>
              {CM.map((c) => (
                <tr key={c.id} className="border-b border-emerald-900">
                  <td className="py-1.5 pr-2 font-semibold">{c.item}</td>
                  <td className="text-right tabular-nums">{money(c.total_amount)}</td>
                  <td className="text-right tabular-nums">{money(c.deposit_amount)}</td>
                  <td>{nice(c.deposit_due)}</td>
                  <td>{nice(c.balance_due)}</td>
                  <td className="text-right tabular-nums">
                    {useSample ? money(c.paid_amount) : (
                      <input type="number" min={0} className="w-20 rounded bg-black/30 px-1 text-right" defaultValue={c.paid_amount} aria-label={`Paid so far for ${c.item}`}
                        onBlur={(e) => { const v = Number(e.target.value); if (v !== c.paid_amount) updateCommitment(c.id, { paid_amount: v, status: v >= c.total_amount ? "paid" : c.status === "paid" ? "committed" : c.status }); }} />
                    )}
                  </td>
                  <td>{nice(c.cancellation_deadline)}</td>
                  <td className="text-right tabular-nums">{c.smaller_plan_amount === null ? "none" : money(c.smaller_plan_amount)}</td>
                  <td className="text-right">{!useSample && <button type="button" className="text-red-300 underline" onClick={() => deleteRow("ebn_tbar_commitments", c.id)}>Delete</button>}</td>
                </tr>
              ))}
              {!CM.length && <tr><td colSpan={9} className="py-2 text-emerald-300">No commitments entered yet.</td></tr>}
            </tbody>
          </table>
        </div>
        {!useSample && (
          <form onSubmit={addCommitment} className="mt-3 grid gap-2 sm:grid-cols-4">
            <input className={`${field} sm:col-span-2`} placeholder="Item (for example Gala venue)" value={nc.item} onChange={(e) => setNc({ ...nc, item: e.target.value })} aria-label="Commitment item" maxLength={120} />
            <input className={field} type="number" min={0} placeholder="Total cost" value={nc.total} onChange={(e) => setNc({ ...nc, total: e.target.value })} aria-label="Total cost" />
            <input className={field} type="number" min={0} placeholder="Deposit" value={nc.deposit} onChange={(e) => setNc({ ...nc, deposit: e.target.value })} aria-label="Deposit amount" />
            <label className="text-xs text-emerald-300">Deposit due<input className={field} type="date" value={nc.deposit_due} onChange={(e) => setNc({ ...nc, deposit_due: e.target.value })} /></label>
            <label className="text-xs text-emerald-300">Balance due<input className={field} type="date" value={nc.balance_due} onChange={(e) => setNc({ ...nc, balance_due: e.target.value })} /></label>
            <label className="text-xs text-emerald-300">Cancellation deadline<input className={field} type="date" value={nc.cancel} onChange={(e) => setNc({ ...nc, cancel: e.target.value })} /></label>
            <label className="text-xs text-emerald-300">Paid so far<input className={field} type="number" min={0} value={nc.paid} onChange={(e) => setNc({ ...nc, paid: e.target.value })} /></label>
            <label className="text-xs text-emerald-300 sm:col-span-2">Approved smaller plan cost (optional)<input className={field} type="number" min={0} value={nc.smaller} onChange={(e) => setNc({ ...nc, smaller: e.target.value })} /></label>
            <button type="submit" className="self-end rounded-md px-4 py-2 text-sm font-bold sm:col-span-2" style={{ backgroundColor: GOLD, color: DARK }}>Add commitment</button>
          </form>
        )}
      </div>

      {/* Decisions */}
      <div>
        <H>Decision at each deadline</H>
        <p className="mt-1 text-xs text-emerald-300">
          Proceed when unrestricted cash covers the commitment, other bills due by then, refund exposure and the reserve.
          Hold when short but more than {policy.hold_days} days remain. Reduce scope when the gap remains at the deadline.
        </p>
        <DecisionList points={points} label="Decisions" />
      </div>

      <div className="rounded-xl border p-4" style={{ borderColor: NEG, backgroundColor: DARK }}>
        <H>Stress test: signed sponsor payment arrives late</H>
        <p className="mt-1 text-xs text-emerald-300">Every signed payment arrives {policy.late_payment_days} days after its expected date. The event can still show a surplus while a deposit comes up short.</p>
        {lateChanged.length ? (
          <ul className="mt-2 space-y-1 text-sm">
            {lateChanged.map((p) => (
              <li key={p.commitmentId}><b>{p.item}</b>: {points.find((q) => q.commitmentId === p.commitmentId)?.decision} becomes <b style={{ color: DECISION_COLOR[p.decision] }}>{p.decision}</b>, gap {money(p.gap)}.</li>
            ))}
          </ul>
        ) : <p className="mt-2 text-sm">No decision changes when signed payments run late.</p>}
        <details className="mt-2"><summary className="cursor-pointer text-xs font-bold" style={{ color: GOLD }}>See every deadline with late payments</summary><DecisionList points={latePoints} label="Decisions with late payments" /></details>
      </div>

      {/* Policy */}
      {settings && (
        <div>
          <H>Committee policy</H>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <label className="text-xs text-emerald-300">Required reserve ($)<input className={field} type="number" min={0} value={settings.reserve_required} onChange={(e) => sset({ reserve_required: Number(e.target.value) })} /></label>
            <label className="text-xs text-emerald-300">Refund exposure ($)<input className={field} type="number" min={0} value={settings.refund_exposure} onChange={(e) => sset({ refund_exposure: Number(e.target.value) })} /></label>
            <label className="text-xs text-emerald-300">Hold if more than this many days remain<input className={field} type="number" min={0} value={settings.hold_days} onChange={(e) => sset({ hold_days: Number(e.target.value) })} /></label>
            <label className="text-xs text-emerald-300">Late payment test (days late)<input className={field} type="number" min={0} value={settings.late_payment_days} onChange={(e) => sset({ late_payment_days: Number(e.target.value) })} /></label>
            <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={settings.count_signed_in_projection} onChange={(e) => sset({ count_signed_in_projection: e.target.checked })} /> Count signed payments expected before a deadline</label>
          </div>

          <div className="mt-5 rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: DARK }}>
            <p className="text-sm font-bold">Historical BAR comparison for the public page</p>
            <p className="mt-1 text-xs text-emerald-300">The {money(settings.history_average_loss)} average historical loss stays hidden from visitors until a source, the event years and a comparable accounting basis are recorded and this box is checked.</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <input className={field} placeholder="Source (for example OUAA accounting summary, 2025)" value={settings.history_source ?? ""} onChange={(e) => sset({ history_source: e.target.value })} aria-label="History source" maxLength={300} />
              <input className={field} placeholder="Event years included (for example 2016, 2019, 2022)" value={settings.history_years ?? ""} onChange={(e) => sset({ history_years: e.target.value })} aria-label="Event years" maxLength={200} />
              <input className={field} placeholder="Accounting basis (for example cash receipts less direct expenses)" value={settings.history_basis ?? ""} onChange={(e) => sset({ history_basis: e.target.value })} aria-label="Accounting basis" maxLength={300} />
              <input className={field} type="number" min={0} value={settings.history_average_loss} onChange={(e) => sset({ history_average_loss: Number(e.target.value) })} aria-label="Average historical loss" />
              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input type="checkbox" checked={settings.history_verified} onChange={(e) => sset({ history_verified: e.target.checked })} />
                Verified: show the comparison on the public T-BAR page
              </label>
            </div>
          </div>
          <button type="button" onClick={saveSettings} className="mt-3 rounded-md px-4 py-2 text-sm font-bold" style={{ backgroundColor: GOLD, color: DARK }}>Save policy</button>
        </div>
      )}

      {loaded && (
        <div>
          <H>Full scenario explorer</H>
          <p className="mt-1 mb-4 text-xs text-emerald-300">Uses the same math as the public calculator. Corporate sponsors marked received in the funding list are held fixed in the simulation.</p>
          <TbarScenarioExplorer mode="committee" corporateReceived={corporateReceived} history={history} reserveDefault={policy.reserve_required} />
        </div>
      )}
    </section>
  );
}
