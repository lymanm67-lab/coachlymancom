import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { EBN_THEME } from "@/lib/ebnLinks";
import { nextStage, SIDE_STAGES, stageLabel, VENDOR_STAGES, type VendorStage, type VendorType } from "@/lib/tbarVendors";

const { GOLD, DARK, CARD } = EBN_THEME;
const input = "mt-1 w-full rounded-md border border-emerald-700 bg-emerald-950/60 px-3 py-2 text-sm text-white placeholder:text-emerald-500 focus:border-emerald-400 focus:outline-none";
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

type Form = { business_name: string; contact_name: string; email: string; phone: string; website: string; vendor_type: VendorType; offering: string; alumni_owned: boolean; ou_connection: string; ou_supplier: "yes" | "no" | "unsure"; ack: boolean };
const EMPTY: Form = { business_name: "", contact_name: "", email: "", phone: "", website: "", vendor_type: "food", offering: "", alumni_owned: false, ou_connection: "", ou_supplier: "unsure", ack: false };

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
      alumni_owned: f.alumni_owned, ou_connection: clean(f.ou_connection, 300), ou_supplier: f.ou_supplier, ack: true,
    });
    if (error) { setStatus("idle"); setErr("Something went wrong. Please try again."); return; }
    setStatus("done");
  };
  if (status === "done") return (
    <div className="mt-4 rounded-xl border-2 p-5" style={{ borderColor: GOLD }} role="status">
      <p className="text-lg font-extrabold" style={{ color: GOLD }}>Thank you. You are on our vendor fair interest list.</p>
      <p className="mt-1 text-sm text-emerald-100">This is not an invitation or approval. After the Ohio University Alumni Association approves our event request, we will share the list with them, and their staff will contact vendors about invitations, fees and university policy.</p>
    </div>
  );
  return (
    <form onSubmit={submit} className="mt-4 grid gap-4 rounded-xl border border-emerald-700 p-5 md:grid-cols-2" style={{ backgroundColor: CARD }} noValidate>
      <label className="text-sm font-semibold">Business name *<input className={input} value={f.business_name} onChange={(e) => set("business_name", e.target.value)} maxLength={200} autoComplete="organization" /></label>
      <label className="text-sm font-semibold">Contact name *<input className={input} value={f.contact_name} onChange={(e) => set("contact_name", e.target.value)} maxLength={120} autoComplete="name" /></label>
      <label className="text-sm font-semibold">Business email *<input type="email" className={input} value={f.email} onChange={(e) => set("email", e.target.value)} maxLength={320} autoComplete="email" /></label>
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
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={f.alumni_owned} onChange={(e) => set("alumni_owned", e.target.checked)} />Owned by an Ohio University alum</label>
      <label className="text-sm font-semibold">Ohio University connection<input className={input} value={f.ou_connection} onChange={(e) => set("ou_connection", e.target.value)} maxLength={300} placeholder="Class year, organization, or how you know us" /></label>
      <label className="flex items-start gap-2 text-sm md:col-span-2"><input type="checkbox" className="mt-1" checked={f.ack} onChange={(e) => set("ack", e.target.checked)} />
        <span>I understand this is an interest form, not an invitation or approval. The Ohio University Alumni Association invites, reviews and approves vendors, and all on-campus vendors pay a fee and follow university policy. *</span></label>
      {err && <p className="text-sm font-semibold text-red-300 md:col-span-2" role="alert">{err}</p>}
      <button type="submit" disabled={status === "saving"} className="rounded-md px-5 py-2.5 font-extrabold disabled:opacity-60 md:col-span-2 md:justify-self-start" style={{ backgroundColor: GOLD, color: DARK }}>
        {status === "saving" ? "Sending..." : "Share my interest"}
      </button>
    </form>
  );
}


const FEE_GUIDE = [
  ["Outdoor space and tabling", "$100 to $200", "Ohio University Event Services: $100 for Baker Center outdoor tabling; $200 for outdoor tabling, atriums or lounges for outside customers."],
  ["Vendor parking permit", "$8 to $11 per day", "Ohio University Transportation and Parking: $8 per day for a standard vendor permit; $11 per day for restricted areas."],
  ["City of Athens vending license", "$25 to $200 per month", "City of Athens: $25 per month specialty or special event vendor; $200 per month standard. Proof of liability insurance naming the City of Athens is required."],
  ["Reunion booth fee", "Set by the event", "Event hosts set their own booth fees. The T-BAR booth fee will be set with the Alumni Association."],
] as const;

function VendorFeeGuide() {
  return (
    <details className="mt-4 rounded-xl border border-emerald-700 p-4" style={{ backgroundColor: CARD }}>
      <summary className="cursor-pointer font-bold">Estimated vendor costs and permits (for information only)</summary>
      <div className="mt-3 space-y-2">
        {FEE_GUIDE.map(([t, c, d]) => (
          <div key={t} className="rounded-lg border border-emerald-800 p-3 text-sm">
            <p className="font-bold">{t} <span style={{ color: GOLD }}>· {c}</span></p>
            <p className="text-emerald-100">{d}</p>
          </div>
        ))}
        <p className="text-sm text-emerald-100">The committee plans to propose that the T-BAR booth fee include one or two reunion attendee badges, so vendor staff can enter events and meals.</p>
        <p className="text-xs text-amber-200">Guidance only. Final fees, permits and payment steps come from the Ohio University Alumni Association and the City of Athens after our event request is approved.</p>
      </div>
    </details>
  );
}

const AGENDA = [
  "Revenue: confirm all vendor fair booth fees are credited to the T-BAR reunion account to offset costs.",
  "Bundled passes (proposed): booth fee about $250 to $350 for merchandise and about $150 for nonprofits, each including one or two General attendee badges, so T-BAR captures attendance and revenue in one payment.",
  "Registration: confirm every vendor on site is tied to a T-BAR registration or bundled badge.",
  "Parking and city permits: confirm how the Alumni Association handles vendor parking permits and any City of Athens vending license.",
];

function VendorAgenda() {
  return (
    <div className="mt-3 rounded-xl border-2 p-4" style={{ borderColor: GOLD }}>
      <p className="font-extrabold" style={{ color: GOLD }}>Agenda for our meeting with Jennifer Bowie (OUAA): vendor fair</p>
      <p className="text-xs text-red-300">Proposed, not final.</p>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-emerald-100">{AGENDA.map((a) => <li key={a}>{a}</li>)}</ol>
    </div>
  );
}

/** Public: vendor fair notice and interest form, until the OUAA approves the Level 2 event request. */
export default function TbarVendors() {
  const [showForm, setShowForm] = useState(false);
  return (
    <div>
      <p className="rounded-md border border-amber-400/60 bg-amber-900/20 px-3 py-2 text-sm font-semibold text-amber-200">
        T-BAR 2028 plans include a vendor fair. The Ohio University Alumni Association (OUAA) invites, reviews and approves every on-campus vendor. All on-campus vendors pay a fee and follow university policy, which the OUAA manages. Please do not contact the university directly. Share your interest below instead.
      </p>
      <h3 className="mt-5 text-lg font-bold">How the vendor fair interest list works</h3>
      <ol className="mt-2 space-y-2">
        {VENDOR_STAGES.map((s, i) => (
          <li key={s.key} className="flex gap-3 rounded-lg border border-emerald-800 p-3" style={{ backgroundColor: CARD }}>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>{i + 1}</span>
            <span className="text-sm"><b>{s.label}</b> <span className="text-emerald-300">({s.who})</span><br /><span className="text-emerald-100">{s.step}</span></span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-sm text-emerald-100">Vendor details are worked out by OUAA staff with the reunion committee once the OUAA approves our Level 2 event request. Being on the list does not guarantee a spot.</p>
      <VendorFeeGuide />
      <button type="button" onClick={() => setShowForm(true)} className="ebn-no-print mt-4 rounded-md px-5 py-2.5 font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>Share vendor interest</button>
      {showForm && <VendorForm />}
    </div>
  );
}

type Row = { id: string; created_at: string; business_name: string; contact_name: string; email: string; phone: string | null; website: string | null; vendor_type: string; offering: string; alumni_owned: boolean; ou_connection: string | null; us_based: boolean; ou_supplier: string; stage: VendorStage; invited_on: string | null; committee_notes: string | null };

/** Committee only: the vendor fair interest list, handed to the OUAA after Level 2 approval. */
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
  const counts = [...VENDOR_STAGES, SIDE_STAGES[0]].map((s) => [s.label, rows.filter((r) => r.stage === s.key).length] as const);
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm text-emerald-200">Vendor fair interest list. Vendor Services keeps it and shares it with the Ohio University Alumni Association after they approve our Level 2 event request. The Alumni Association invites, reviews and approves vendors and handles fees and university policy.</p>
        {msg && <span className="text-xs text-emerald-300" role="status">{msg}</span>}
      </div>
      <VendorAgenda />
      <div className="mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
        {counts.map(([l, n]) => <div key={l} className="rounded-lg border border-emerald-700 p-2"><p className="text-xl font-extrabold" style={{ color: GOLD }}>{n}</p><p className="text-xs text-emerald-200">{l}</p></div>)}
      </div>
      {rows.length === 0 && <p className="mt-3 text-sm text-emerald-300">No vendor requests yet.</p>}
      <div className="mt-3 space-y-3">
        {rows.map((r) => {
          const next = nextStage(r.stage);
          return (
            <details key={r.id} className="rounded-xl border border-emerald-700 p-3">
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2">
                <span className="font-bold">{r.business_name} <span className="font-normal text-emerald-300">· {r.vendor_type}{r.alumni_owned ? " · alumni-owned" : ""}</span></span>
                <span className="flex items-center gap-2">
                  <span className="rounded-full px-2 py-0.5 text-xs font-bold uppercase" style={{ border: `1px solid ${GOLD}`, color: GOLD }}>{stageLabel(r.stage)}</span>
                </span>
              </summary>
              <div className="mt-3 grid gap-3 text-sm md:grid-cols-2">
                <div className="space-y-1 text-emerald-100">
                  <p>{r.contact_name} · <a className="underline" href={`mailto:${r.email}`}>{r.email}</a>{r.phone ? ` · ${r.phone}` : ""}</p>
                  {r.website && <p><a className="underline" href={r.website} target="_blank" rel="noreferrer">{r.website}</a></p>}
                  <p className="whitespace-pre-line">{r.offering}</p>
                  <p>OU supplier already: {r.ou_supplier}.{r.ou_connection ? ` OU connection: ${r.ou_connection}` : ""}</p>
                  <p className="text-xs text-emerald-400">Received {new Date(r.created_at).toLocaleDateString("en-US")}</p>
                </div>
                <div className="space-y-2">
                  <label className="block">Step
                    <select className={input} value={VENDOR_STAGES.some((s) => s.key === r.stage) || r.stage === "declined" ? r.stage : "reviewing"} onChange={(e) => save(r.id, { stage: e.target.value as VendorStage })}>
                      {VENDOR_STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                      {SIDE_STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                    </select></label>
                  <label className="block">Committee notes
                    <textarea className={input} rows={2} defaultValue={r.committee_notes ?? ""} maxLength={4000} onBlur={(e) => e.target.value !== (r.committee_notes ?? "") && save(r.id, { committee_notes: e.target.value || null })} /></label>
                  {next && <button type="button" onClick={() => save(r.id, { stage: next })} className="rounded-md px-3 py-1.5 text-xs font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>Move to: {stageLabel(next)}</button>}
                </div>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
