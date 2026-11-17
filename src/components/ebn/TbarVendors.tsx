import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { EBN_THEME } from "@/lib/ebnLinks";
import { INSURANCE_MATRIX_URL, INVITE_WINDOW_DAYS, inviteClockRunning, inviteDaysLeft, SIDE_STAGES, TRACKER_CIRCLES, TRACKER_HOLDUPS, TRACKER_URL, inviteDeadline, nextStage, PAYMENTWORKS_URL, stageLabel, VENDOR_STAGES, vendorRequirements, type VendorStage, type VendorType } from "@/lib/tbarVendors";

const { GOLD, DARK, CARD } = EBN_THEME;
const input = "mt-1 w-full rounded-md border border-emerald-700 bg-emerald-950/60 px-3 py-2 text-sm text-white placeholder:text-emerald-500 focus:border-emerald-400 focus:outline-none";
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

type Form = { business_name: string; contact_name: string; email: string; phone: string; website: string; vendor_type: VendorType; offering: string; alumni_owned: boolean; ou_connection: string; us_based: boolean; ou_supplier: "yes" | "no" | "unsure"; ack: boolean };
const EMPTY: Form = { business_name: "", contact_name: "", email: "", phone: "", website: "", vendor_type: "food", offering: "", alumni_owned: false, ou_connection: "", us_based: true, ou_supplier: "unsure", ack: false };

function VendorForm() {
  const [f, setF] = useState<Form>(EMPTY);
  const [status, setStatus] = useState<"idle" | "saving" | "done">("idle");
  const [err, setErr] = useState("");
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = f.email.trim();
    if (!f.business_name.trim() || !f.contact_name.trim() || !EMAIL_RE.test(email) || !f.offering.trim()) { setErr("Please enter your business, your name, a valid email and what you offer."); return; }
    if (!f.ack) { setErr("Please check the acknowledgment box."); return; }
    setStatus("saving"); setErr("");
    const clean = (s: string, n: number) => (s.trim() ? s.trim().slice(0, n) : null);
    const { error } = await supabase.from("ebn_tbar_vendor_requests").insert({
      business_name: f.business_name.trim().slice(0, 200), contact_name: f.contact_name.trim().slice(0, 120), email: email.slice(0, 320),
      phone: clean(f.phone, 40), website: clean(f.website, 300), vendor_type: f.vendor_type, offering: f.offering.trim().slice(0, 2000),
      alumni_owned: f.alumni_owned, ou_connection: clean(f.ou_connection, 300), us_based: f.us_based, ou_supplier: f.ou_supplier, ack: true,
    });
    if (error) { setStatus("idle"); setErr("Something went wrong. Please try again."); return; }
    setStatus("done");
  };
  if (status === "done") return (
    <div className="mt-4 rounded-xl border-2 p-5" style={{ borderColor: GOLD }} role="status">
      <p className="text-lg font-extrabold" style={{ color: GOLD }}>Thank you. We received your vendor request.</p>
      <p className="mt-1 text-sm text-emerald-100">Our Vendor Services Chair will review it and contact you. If you are a fit, we will ask Ohio University to send you a PaymentWorks invitation. Please start gathering the documents listed above.</p>
    </div>
  );
  return (
    <form onSubmit={submit} className="mt-4 grid gap-4 rounded-xl border border-emerald-700 p-5 md:grid-cols-2" style={{ backgroundColor: CARD }} noValidate>
      <label className="text-sm font-semibold">Business name *<input className={input} value={f.business_name} onChange={(e) => set("business_name", e.target.value)} maxLength={200} autoComplete="organization" /></label>
      <label className="text-sm font-semibold">Contact name *<input className={input} value={f.contact_name} onChange={(e) => set("contact_name", e.target.value)} maxLength={120} autoComplete="name" /></label>
      <label className="text-sm font-semibold">Shared business email *<input type="email" className={input} value={f.email} onChange={(e) => set("email", e.target.value)} maxLength={320} autoComplete="email" />
        <span className="mt-1 block text-xs font-normal text-emerald-300">Ohio University sends the PaymentWorks invitation here.</span></label>
      <label className="text-sm font-semibold">Phone<input type="tel" className={input} value={f.phone} onChange={(e) => set("phone", e.target.value)} maxLength={40} autoComplete="tel" /></label>
      <label className="text-sm font-semibold">Type of vendor
        <select className={input} value={f.vendor_type} onChange={(e) => set("vendor_type", e.target.value as VendorType)}>
          <option value="food">Food or food truck</option><option value="merchandise">Merchandise</option><option value="service">Service (DJ, photo, rentals and more)</option><option value="other">Other</option>
        </select></label>
      <label className="text-sm font-semibold">Website or social page<input type="url" className={input} value={f.website} onChange={(e) => set("website", e.target.value)} maxLength={300} placeholder="https://" /></label>
      <label className="text-sm font-semibold md:col-span-2">What would you offer at T-BAR? *<textarea className={input} rows={3} value={f.offering} onChange={(e) => set("offering", e.target.value)} maxLength={2000} /></label>
      <label className="text-sm font-semibold">Already an Ohio University supplier?
        <select className={input} value={f.ou_supplier} onChange={(e) => set("ou_supplier", e.target.value as Form["ou_supplier"])}>
          <option value="unsure">Not sure</option><option value="yes">Yes</option><option value="no">No</option>
        </select></label>
      <label className="text-sm font-semibold">Where is your business based?
        <select className={input} value={f.us_based ? "us" : "foreign"} onChange={(e) => set("us_based", e.target.value === "us")}>
          <option value="us">United States</option><option value="foreign">Outside the United States</option>
        </select></label>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={f.alumni_owned} onChange={(e) => set("alumni_owned", e.target.checked)} />Owned by an Ohio University alum</label>
      <label className="text-sm font-semibold">Ohio University connection<input className={input} value={f.ou_connection} onChange={(e) => set("ou_connection", e.target.value)} maxLength={300} placeholder="Class year, organization, or how you know us" /></label>
      <label className="flex items-start gap-2 text-sm md:col-span-2"><input type="checkbox" className="mt-1" checked={f.ack} onChange={(e) => set("ack", e.target.checked)} />
        <span>I understand this is a request, not approval. Vendors are by invitation only, and I will not provide goods or services without a signed agreement and an Ohio University purchase order. *</span></label>
      {err && <p className="text-sm font-semibold text-red-300 md:col-span-2" role="alert">{err}</p>}
      <button type="submit" disabled={status === "saving"} className="rounded-md px-5 py-2.5 font-extrabold disabled:opacity-60 md:col-span-2 md:justify-self-start" style={{ backgroundColor: GOLD, color: DARK }}>
        {status === "saving" ? "Sending..." : "Request a vendor invitation"}
      </button>
    </form>
  );
}

/** Public: invitation-only notice, the path to becoming a vendor, requirements and the request form. */
export default function TbarVendors() {
  const [showForm, setShowForm] = useState(false);
  const [type, setType] = useState<VendorType>("food");
  const [usBased, setUsBased] = useState(true);
  return (
    <div>
      <p className="rounded-md border border-amber-400/60 bg-amber-900/20 px-3 py-2 text-sm font-semibold text-amber-200">
        Vendors are by invitation only. Ohio University does not accept unsolicited supplier requests, so please do not contact the university directly. Ask us first using the form below.
      </p>
      <h3 className="mt-5 text-lg font-bold">How to become a T-BAR vendor</h3>
      <ol className="mt-2 space-y-2">
        {VENDOR_STAGES.map((s, i) => (
          <li key={s.key} className="flex gap-3 rounded-lg border border-emerald-800 p-3" style={{ backgroundColor: CARD }}>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>{i + 1}</span>
            <span className="text-sm"><b>{s.label}</b> <span className="text-emerald-300">({s.who})</span>{s.circle && <span className="ml-2 rounded-full border border-emerald-600 px-2 py-0.5 text-xs text-emerald-200">OU tracker circle {s.circle}</span>}<br /><span className="text-emerald-100">{s.step}</span></span>
          </li>
        ))}
      </ol>
      <h3 className="mt-6 text-lg font-bold">Reading your PaymentWorks tracker</h3>
      <p className="mt-1 text-sm text-emerald-100">Once you are invited, PaymentWorks shows your progress as six circles. Here is what each one means.</p>
      <div className="mt-2 grid gap-2 md:grid-cols-2">
        {TRACKER_CIRCLES.map((c) => (
          <div key={c.n} className="flex gap-3 rounded-lg border border-emerald-800 p-3 text-sm" style={{ backgroundColor: CARD }}>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-sm font-extrabold" style={{ borderColor: GOLD, color: GOLD }}>{c.n}</span>
            <span><b>{c.name}</b><br /><span className="text-emerald-100">{c.means}</span></span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm font-bold" style={{ color: GOLD }}>If your tracker seems stuck</p>
      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-emerald-100">{TRACKER_HOLDUPS.map((h) => <li key={h}>{h}</li>)}</ul>
      <p className="mt-2 text-xs text-emerald-300">From Ohio University's <a className="underline" href={TRACKER_URL} target="_blank" rel="noreferrer">PaymentWorks Onboarding Tracker steps and statuses</a>.</p>
      <h3 className="mt-6 text-lg font-bold">What you will need</h3>
      <div className="mt-2 flex flex-wrap gap-3 text-sm">
        <label>I am a
          <select className="ml-2 rounded-md border border-emerald-700 bg-emerald-950/60 px-2 py-1 text-white" value={type} onChange={(e) => setType(e.target.value as VendorType)}>
            <option value="food">food vendor</option><option value="merchandise">merchandise seller</option><option value="service">service provider</option><option value="other">other vendor</option>
          </select></label>
        <label>based
          <select className="ml-2 rounded-md border border-emerald-700 bg-emerald-950/60 px-2 py-1 text-white" value={usBased ? "us" : "foreign"} onChange={(e) => setUsBased(e.target.value === "us")}>
            <option value="us">in the United States</option><option value="foreign">outside the United States</option>
          </select></label>
      </div>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-emerald-100">{vendorRequirements({ type, usBased }).map((r) => <li key={r}>{r}</li>)}</ul>
      <p className="mt-3 text-xs text-emerald-300">
        From Ohio University's <a className="underline" href={PAYMENTWORKS_URL} target="_blank" rel="noreferrer">PaymentWorks supplier resources</a> and <a className="underline" href={INSURANCE_MATRIX_URL} target="_blank" rel="noreferrer">Contract and Insurance Matrix</a>. Finishing registration does not guarantee a purchase. Vendor fees and terms are proposed until the committee approves them.
      </p>
      <button type="button" onClick={() => setShowForm(true)} className="ebn-no-print mt-4 rounded-md px-5 py-2.5 font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>Request a vendor invitation</button>
      {showForm && <VendorForm />}
    </div>
  );
}

type Row = { id: string; created_at: string; business_name: string; contact_name: string; email: string; phone: string | null; website: string | null; vendor_type: string; offering: string; alumni_owned: boolean; ou_connection: string | null; us_based: boolean; ou_supplier: string; stage: VendorStage; invited_on: string | null; committee_notes: string | null };

/** Committee only: move each vendor request through the invitation workflow. */
export function TbarVendorPipeline() {
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState("");
  const load = () => supabase.from("ebn_tbar_vendor_requests").select("*").order("created_at", { ascending: false }).then(({ data }) => setRows((data as Row[]) ?? []));
  useEffect(() => { load(); }, []);
  const save = async (id: string, patch: Partial<Row>) => {
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    const { error } = await supabase.from("ebn_tbar_vendor_requests").update(patch).eq("id", id);
    setMsg(error ? "Could not save. Please try again." : "Saved");
    setTimeout(() => setMsg(""), 1500);
  };
  const today = new Date().toISOString().slice(0, 10);
  const counts = [...VENDOR_STAGES, SIDE_STAGES[0]].map((s) => [s.label, rows.filter((r) => r.stage === s.key).length] as const);
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm text-emerald-200">Vendor Services reviews each request, then sends the shared email to the Alumni Association to start the PaymentWorks invitation. Steps 3 to 8 match the six circles on Ohio University's PaymentWorks tracker. Record the invite date to track the {INVITE_WINDOW_DAYS}-day deadline.</p>
        {msg && <span className="text-xs text-emerald-300" role="status">{msg}</span>}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-5">
        {counts.map(([l, n]) => <div key={l} className="rounded-lg border border-emerald-700 p-2"><p className="text-xl font-extrabold" style={{ color: GOLD }}>{n}</p><p className="text-xs text-emerald-200">{l}</p></div>)}
      </div>
      {rows.length === 0 && <p className="mt-3 text-sm text-emerald-300">No vendor requests yet.</p>}
      <div className="mt-3 space-y-3">
        {rows.map((r) => {
          const next = nextStage(r.stage);
          const left = inviteClockRunning(r.stage) && r.invited_on ? inviteDaysLeft(r.invited_on, today) : null;
          return (
            <details key={r.id} className="rounded-xl border border-emerald-700 p-3">
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2">
                <span className="font-bold">{r.business_name} <span className="font-normal text-emerald-300">· {r.vendor_type}{r.alumni_owned ? " · alumni-owned" : ""}</span></span>
                <span className="flex items-center gap-2">
                  {left !== null && <span className={`text-xs font-bold ${left <= 7 ? "text-red-300" : "text-emerald-300"}`}>{left < 0 ? "Invite expired" : `${left} days left`}</span>}
                  <span className="rounded-full px-2 py-0.5 text-xs font-bold uppercase" style={{ border: `1px solid ${GOLD}`, color: GOLD }}>{stageLabel(r.stage)}</span>
                </span>
              </summary>
              <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
                <div className="space-y-1 text-emerald-100">
                  <p>{r.contact_name} · <a className="underline" href={`mailto:${r.email}`}>{r.email}</a>{r.phone ? ` · ${r.phone}` : ""}</p>
                  {r.website && <p><a className="underline" href={r.website} target="_blank" rel="noreferrer">{r.website}</a></p>}
                  <p className="whitespace-pre-line">{r.offering}</p>
                  <p>OU supplier already: {r.ou_supplier}. Based {r.us_based ? "in the United States" : "outside the United States"}.{r.ou_connection ? ` OU connection: ${r.ou_connection}` : ""}</p>
                  <p className="text-xs text-emerald-400">Received {new Date(r.created_at).toLocaleDateString("en-US")}</p>
                </div>
                <div className="space-y-2">
                  <label className="block">Step
                    <select className={input} value={r.stage} onChange={(e) => save(r.id, { stage: e.target.value as VendorStage })}>
                      {VENDOR_STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                      {SIDE_STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                    </select></label>
                  <label className="block">PaymentWorks invite sent on
                    <input type="date" className={input} value={r.invited_on ?? ""} onChange={(e) => save(r.id, { invited_on: e.target.value || null })} /></label>
                  {r.invited_on && <p className="text-xs text-emerald-300">Must finish by {new Date(inviteDeadline(r.invited_on) + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}.</p>}
                  <label className="block">Committee notes
                    <textarea className={input} rows={2} defaultValue={r.committee_notes ?? ""} maxLength={4000} onBlur={(e) => e.target.value !== (r.committee_notes ?? "") && save(r.id, { committee_notes: e.target.value || null })} /></label>
                  {next && <button type="button" onClick={() => save(r.id, { stage: next, ...(next === "invited" && !r.invited_on ? { invited_on: today } : {}) })} className="rounded-md px-3 py-1.5 text-xs font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>Move to: {stageLabel(next)}</button>}
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
