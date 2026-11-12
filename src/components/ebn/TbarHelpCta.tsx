import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { EBN_THEME } from "@/lib/ebnLinks";
import { SPONSOR_TIERS } from "@/lib/tbar2028";

const { GOLD, DARK, CARD } = EBN_THEME;
const field = "w-full rounded-xl border border-emerald-700 bg-black/30 px-4 py-3 text-emerald-50 outline-none placeholder:text-emerald-400 focus:border-emerald-400";

type Interest = "sponsor" | "volunteer";
const LEVELS = [...SPONSOR_TIERS.map((t) => `${t.name} sponsor ($${t.price.toLocaleString("en-US")})`), "Vendor booth ($202.80)", "Not sure yet"];

/** "Help make T-BAR 2028 possible": sponsor or volunteer interest, sent through the existing sign-up function. */
export default function TbarHelpCta() {
  const [interest, setInterest] = useState<Interest>("sponsor");
  const [f, setF] = useState({ name: "", email: "", phone: "", organization: "", level: LEVELS[0], notes: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [open, setOpen] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (f.name.trim().length < 2) return setError("Please tell us your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return setError("Please enter a valid email address.");
    if (f.phone.trim() && f.phone.replace(/\D/g, "").length < 10) return setError("A phone number needs 10 digits, or leave it blank.");
    setBusy(true);
    const notes = [interest === "sponsor" && f.organization.trim() ? `Organization: ${f.organization.trim()}` : "", f.notes.trim()].filter(Boolean).join(". ");
    const { data, error: err } = await supabase.functions.invoke("ebn-volunteer-signup", {
      body: {
        event_key: interest === "sponsor" ? "tbar-sponsor" : "tbar-volunteer",
        name: f.name.trim(),
        email: f.email.trim(),
        phone: f.phone.trim() || undefined,
        text_reminders: false,
        guests: 0,
        notes: notes || undefined,
        committee: interest === "sponsor" ? f.level : undefined,
      },
    });
    setBusy(false);
    if (err || !data?.ok) return setError("We could not send that. Please try again.");
    setDone(true);
  };

  return (
    <section id="help-tbar" className="mt-8 scroll-mt-24 rounded-2xl border-2 p-6" style={{ borderColor: GOLD, backgroundColor: CARD }}>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>Get involved</p>
          <h2 className="mt-1 text-2xl font-extrabold">Help make T-BAR 2028 possible</h2>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex shrink-0 items-center gap-1 rounded-md border border-emerald-700 px-3 py-1 text-xs font-bold uppercase tracking-widest transition-colors hover:bg-emerald-900/40"
          style={{ color: GOLD }}
        >
          {open ? "Hide" : "Show"}
          <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </button>
      </div>
      {open && (<>
      <p className="mt-1 text-emerald-100">Sponsors and volunteers are what keep this reunion affordable. Tell us how you would like to help and the committee will follow up.</p>

      {done ? (
        <div className="mt-5 rounded-xl border border-emerald-600 p-5" style={{ backgroundColor: DARK }} role="status">
          <p className="text-lg font-bold" style={{ color: GOLD }}>Thank you. We have your information.</p>
          <p className="mt-1 text-sm text-emerald-100">A committee member will reach out soon.{interest === "volunteer" ? " Want a seat on a planning team too?" : ""}</p>
          {interest === "volunteer" && (
            <Link to="/ebn/tbar-committee" className="mt-3 inline-block rounded-md px-4 py-2 font-bold" style={{ backgroundColor: GOLD, color: DARK }}>Join a T-BAR committee</Link>
          )}
        </div>
      ) : (
        <form onSubmit={submit} className="mt-5 space-y-3" noValidate>
          <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="How would you like to help?">
            {([["sponsor", "I'm interested in sponsoring"], ["volunteer", "I'd like to volunteer"]] as const).map(([k, l]) => (
              <button key={k} type="button" role="radio" aria-checked={interest === k} onClick={() => setInterest(k)}
                className="rounded-xl border px-4 py-3 text-sm font-bold transition-colors"
                style={interest === k ? { backgroundColor: GOLD, color: DARK, borderColor: GOLD } : { borderColor: "rgb(4 120 87)" }}>
                {l}
              </button>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input className={field} placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={100} aria-label="Name" />
            <input className={field} type="email" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} maxLength={255} aria-label="Email" />
            <input className={field} type="tel" placeholder="Phone (optional)" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} maxLength={30} aria-label="Phone" />
            {interest === "sponsor" && (
              <input className={field} placeholder="Business or organization" value={f.organization} onChange={(e) => setF({ ...f, organization: e.target.value })} maxLength={120} aria-label="Business or organization" />
            )}
          </div>
          {interest === "sponsor" && (
            <select className={field} value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })} aria-label="Sponsorship level">
              {LEVELS.map((l) => <option key={l} value={l} className="text-stone-900">{l}</option>)}
            </select>
          )}
          <textarea className={field} rows={3} placeholder={interest === "sponsor" ? "Anything we should know? (optional)" : "How would you like to help? (optional)"} value={f.notes}
            onChange={(e) => setF({ ...f, notes: e.target.value })} maxLength={400} aria-label="Notes" />
          {error && <p className="text-sm font-semibold text-red-300" role="alert">{error}</p>}
          <button type="submit" disabled={busy} className="rounded-md px-6 py-3 font-bold disabled:opacity-60" style={{ backgroundColor: GOLD, color: DARK }}>
            {busy ? "Sending..." : interest === "sponsor" ? "Send sponsor interest" : "Send volunteer interest"}
          </button>
        </form>
      )}
      </>)}
    </section>
  );
}
