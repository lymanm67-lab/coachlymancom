import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { EBN_THEME } from "@/lib/ebnLinks";
import { PRIMARY_CAMPAIGN_MATERIALS, SPONSOR_TIERS, type SponsorKey } from "@/lib/tbar2028";
import { EBN_EMAIL, Fold } from "@/components/ebn/TbarExperiences";

const { GOLD, DARK, CARD } = EBN_THEME;
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const input = "mt-1 w-full rounded-md border border-emerald-700 bg-emerald-950/60 px-3 py-2 text-sm text-white placeholder:text-emerald-500 focus:border-emerald-400 focus:outline-none";

type Form = {
  organization: string; contact_name: string; email: string; phone: string; level: SponsorKey | "undecided";
  website: string; booth_interest: "none" | "booth" | "activation" | "unsure"; guest_names: string; guests_later: boolean;
  private_needs_followup: boolean; agreement_ack: boolean; notes: string;
};
const EMPTY: Form = { organization: "", contact_name: "", email: "", phone: "", level: "undecided", website: "", booth_interest: "none", guest_names: "", guests_later: true, private_needs_followup: false, agreement_ack: false, notes: "" };

function SponsorForm({ initial }: { initial: Form["level"] }) {
  const [f, setF] = useState<Form>({ ...EMPTY, level: initial });
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = f.email.trim();
    if (!f.organization.trim() || !f.contact_name.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setErr("Please enter your organization, name and a valid email."); return; }
    if (!f.agreement_ack) { setErr("Please check the acknowledgment box."); return; }
    setStatus("saving"); setErr("");
    const clean = (s: string, n: number) => (s.trim() ? s.trim().slice(0, n) : null);
    const { error } = await supabase.from("ebn_tbar_sponsor_inquiries").insert({
      organization: f.organization.trim().slice(0, 200), contact_name: f.contact_name.trim().slice(0, 120), email: email.slice(0, 320),
      phone: clean(f.phone, 40), level: f.level, website: clean(f.website, 300), booth_interest: f.booth_interest,
      guest_names: f.guests_later ? null : clean(f.guest_names, 2000), guests_later: f.guests_later,
      private_needs_followup: f.private_needs_followup, agreement_ack: true, notes: clean(f.notes, 2000),
    });
    if (error) { setStatus("error"); setErr("Something went wrong. Please try again or email us."); return; }
    setStatus("done");
  };
  if (status === "done") return (
    <div className="mt-4 rounded-xl border-2 p-5" style={{ borderColor: GOLD }} role="status">
      <p className="text-lg font-extrabold" style={{ color: GOLD }}>Thank you. We received your sponsorship inquiry.</p>
      <p className="mt-1 text-sm text-emerald-100">A committee member will follow up with the sponsorship agreement and next steps. Your sponsorship is confirmed only after the agreement is signed and payment is received. Please email your logo to {EBN_EMAIL}.</p>
    </div>
  );
  return (
    <form onSubmit={submit} className="mt-4 grid gap-4 rounded-xl border border-emerald-700 p-5 md:grid-cols-2" style={{ backgroundColor: CARD }} noValidate>
      <label className="text-sm font-semibold">Organization *<input className={input} value={f.organization} onChange={(e) => set("organization", e.target.value)} maxLength={200} required autoComplete="organization" /></label>
      <label className="text-sm font-semibold">Contact name *<input className={input} value={f.contact_name} onChange={(e) => set("contact_name", e.target.value)} maxLength={120} required autoComplete="name" /></label>
      <label className="text-sm font-semibold">Email *<input type="email" className={input} value={f.email} onChange={(e) => set("email", e.target.value)} maxLength={320} required autoComplete="email" /></label>
      <label className="text-sm font-semibold">Phone<input type="tel" className={input} value={f.phone} onChange={(e) => set("phone", e.target.value)} maxLength={40} autoComplete="tel" /></label>
      <label className="text-sm font-semibold">Sponsorship level of interest
        <select className={input} value={f.level} onChange={(e) => set("level", e.target.value as Form["level"])}>
          <option value="undecided">Not sure yet</option>
          {SPONSOR_TIERS.map((t) => <option key={t.key} value={t.key}>{t.name}, {usd(t.price)}</option>)}
        </select>
      </label>
      <label className="text-sm font-semibold">Website<input type="url" className={input} value={f.website} onChange={(e) => set("website", e.target.value)} maxLength={300} placeholder="https://" autoComplete="url" /></label>
      <label className="text-sm font-semibold">Booth or activation interest
        <select className={input} value={f.booth_interest} onChange={(e) => set("booth_interest", e.target.value as Form["booth_interest"])}>
          <option value="none">No booth</option><option value="booth">Booth</option><option value="activation">Activation space</option><option value="unsure">Not sure</option>
        </select>
      </label>
      <fieldset className="text-sm">
        <legend className="font-semibold">Guest names</legend>
        <label className="mt-2 flex items-center gap-2"><input type="checkbox" checked={f.guests_later} onChange={(e) => set("guests_later", e.target.checked)} />I'll send guest names later</label>
        {!f.guests_later && <textarea className={input} rows={3} value={f.guest_names} onChange={(e) => set("guest_names", e.target.value)} maxLength={2000} placeholder="One name per line" aria-label="Guest names" />}
      </fieldset>
      <label className="text-sm font-semibold md:col-span-2">Anything else?<textarea className={input} rows={3} value={f.notes} onChange={(e) => set("notes", e.target.value)} maxLength={2000} /></label>
      <label className="flex items-start gap-2 text-sm md:col-span-2"><input type="checkbox" className="mt-1" checked={f.private_needs_followup} onChange={(e) => set("private_needs_followup", e.target.checked)} />
        <span>Please contact me privately about accessibility or dietary needs for our guests. (Don't list those needs here; we'll follow up one on one.)</span></label>
      <label className="flex items-start gap-2 text-sm md:col-span-2"><input type="checkbox" className="mt-1" checked={f.agreement_ack} onChange={(e) => set("agreement_ack", e.target.checked)} required />
        <span>I understand this is an inquiry, not a confirmed sponsorship. Benefits are proposed until approved, and a sponsorship is confirmed only after a signed agreement and payment. *</span></label>
      <p className="text-xs text-emerald-300 md:col-span-2">Logo: please email a high-resolution file to {EBN_EMAIL} after you submit.</p>
      {err && <p className="text-sm font-semibold text-red-300 md:col-span-2" role="alert">{err}</p>}
      <button type="submit" disabled={status === "saving"} className="rounded-md px-5 py-2.5 font-extrabold disabled:opacity-60 md:col-span-2 md:justify-self-start" style={{ backgroundColor: GOLD, color: DARK }}>
        {status === "saving" ? "Sending..." : "Send sponsorship inquiry"}
      </button>
    </form>
  );
}

/** Sponsorship tiers with expandable benefits and the inquiry form. */
export default function TbarSponsorship() {
  const [formFor, setFormFor] = useState<Form["level"] | null>(null);
  const open = (lvl: Form["level"]) => {
    setFormFor(lvl);
    setTimeout(() => document.getElementById("sponsor-form")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  };
  return (
    <div>
      <p className="text-emerald-100">Put your organization beside the Templeton-Blackburn legacy and help fund future scholars. Every package includes All Access passes for your guests.</p>
      <p className="mt-3 inline-block rounded-md border border-emerald-600 bg-emerald-900/40 px-3 py-1.5 text-sm font-semibold text-amber-200">These are proposed price structures. The committee may change them before sponsorships open.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SPONSOR_TIERS.map((t) => (
          <article key={t.key} className="flex flex-col rounded-2xl border border-emerald-700 p-4" style={{ backgroundColor: CARD }}>
            <h3 className="text-xl font-extrabold">{t.name}</h3>
            <p className="mt-1 text-3xl font-extrabold tabular-nums" style={{ color: GOLD }}>{usd(t.price)}</p>
            <p className="text-xs text-emerald-300">Up to {t.max} {t.max === 1 ? "package" : "packages"}</p>
            <p className="mt-2 text-sm text-emerald-100">{t.passes} All Access passes and {t.passes} VIP Legacy Reception invitations. {t.table === "exclusive" ? "Your own premium Gala table for ten." : t.table === "standard" ? "Standard Gala seating for two." : `${t.passes} reserved Gala seats together at a ${t.table === "preferredShared" ? "preferred " : ""}shared sponsor table.`}</p>
            <div className="mt-auto pt-2"><Fold label="All benefits">
              <ul className="list-disc space-y-1 pl-5">{t.benefits.map((b) => <li key={b}>{b}</li>)}</ul>
            </Fold></div>
          </article>
        ))}
      </div>
      <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-emerald-100">
        <li>Reception invitations match each package's included guests. They don't add All Access passes or grant full VIP status.</li>
        <li>Gold and Platinum receive reserved seats at shared tables. Only Diamond receives an exclusive table.</li>
        <li>Primary campaign materials means {PRIMARY_CAMPAIGN_MATERIALS}. Logos do not appear on personal posts, reminders or anything produced earlier.</li>
        <li>Booths and activation spaces are subject to approved capacity.</li>
      </ul>
      <p className="mt-2 text-xs text-emerald-300">Benefits and prices are proposed until approved. Tax treatment has not been confirmed.</p>
      <button type="button" onClick={() => open("undecided")} className="ebn-no-print mt-4 rounded-md px-5 py-2.5 font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>Become a Sponsor</button>
      <div id="sponsor-form" className="scroll-mt-24">{formFor && <SponsorForm key={formFor} initial={formFor} />}</div>
    </div>
  );
}
