import EBNSeo from "@/components/ebn/EBNSeo";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import EBNShell from "@/components/ebn/EBNShell";
import { EBN_THEME } from "@/lib/ebnLinks";
import { CheckCircle2, Send } from "lucide-react";

const { GOLD, DARK, CARD } = EBN_THEME;

type Committee = { name: string; description: string };

const COMMITTEES: Committee[] = [
  { name: "Program & Legacy", description: "Shapes the reunion program: the gala, the step show, legacy recognition, and the history behind the Templeton-Blackburn name." },
  { name: "Football Classic & Tailgate", description: "Works the OHIO vs. HBCU Football Classic and the All Decades Tailgate: the visiting team, the marching band, vendors and campus coordination." },
  { name: "Sponsorship & Finance", description: "Builds sponsor levels and funding, tracks the funding reviews, and looks after support for Urban Scholars." },
  { name: "Logistics & Venue", description: "Books event space, vendors, hospitality and staffing for August 25 to 27, 2028." },
  { name: "Communications & Alumni Outreach", description: "Gets the word out: personal invitations, roundtables, marketing, and the registration launch in September 2027." },
  { name: "Membership & Volunteer Coordination", description: "Recruits and welcomes new alumni volunteers, keeps the committee roster current, and runs committee meetings." },
];

export default function EBNTbarCommittee() {
  const [qs] = useSearchParams();
  const invited = qs.get("invite") === "1";
  const [f, setF] = useState({ name: qs.get("name") ?? "", email: qs.get("email") ?? "", phone: "", committee: "", notes: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (f.name.trim().length < 2) return setError("Please tell us your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return setError("Please enter a valid email address.");
    if (f.phone.trim() && f.phone.replace(/\D/g, "").length < 10) return setError("A mobile number needs 10 digits, or leave it blank.");
    setBusy(true);
    const { data, error: err } = await supabase.functions.invoke("ebn-volunteer-signup", {
      body: {
        event_key: "tbar-committee",
        name: f.name.trim(),
        email: f.email.trim(),
        phone: f.phone.trim() || undefined,
        text_reminders: !!f.phone.trim(),
        guests: 0,
        notes: f.notes.trim() || undefined,
        committee: f.committee || undefined,
      },
    });
    setBusy(false);
    if (err || !data?.ok) return setError("We could not send that. Please try again.");
    setDone(true);
  };

  const field = "w-full rounded-xl border border-emerald-700 bg-black/30 px-4 py-3 text-emerald-50 outline-none placeholder:text-emerald-400 focus:border-emerald-400";
  const picked = COMMITTEES.find((c) => c.name === f.committee);

  return (
    <EBNShell title="T-BAR Committee">
      <EBNSeo page="tbarCommittee" />
      <div className="mx-auto max-w-lg">
        <p className="text-center text-xs font-extrabold uppercase tracking-[0.3em]" style={{ color: GOLD }}>T-BAR 2028</p>
        <h1 className="mt-2 text-center text-4xl font-extrabold">{invited ? "Count me in!" : "Join the T-BAR Committee"}</h1>
        {invited && <p className="mt-2 text-center font-semibold" style={{ color: GOLD }}>Thanks for answering the invitation. Pick the area you'd most like to help with.</p>}
        <p className="mt-3 text-center text-emerald-200">
          Help plan the Templeton-Blackburn Alumni Reunion, August 25 to 27, 2028. Takes 30 seconds.
        </p>
        <div className="mt-8 rounded-3xl p-6 shadow-xl" style={{ background: CARD }}>
          {done ? (
            <div className="py-6 text-center">
              <CheckCircle2 className="mx-auto h-14 w-14" style={{ color: GOLD }} />
              <h2 className="mt-3 text-2xl font-extrabold">Thank you, you are in!</h2>
              <p className="mt-2 text-emerald-200">We will reach out before the next committee meeting.</p>
              <Link to="/ebn/tbar" className="mt-5 inline-block font-bold underline" style={{ color: GOLD }}>See the T-BAR plan</Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <input className={field} placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} maxLength={100} aria-label="Name" />
              <input className={field} type="email" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} maxLength={255} aria-label="Email" />
              <input className={field} type="tel" placeholder="Mobile (optional, for text updates)" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} maxLength={30} aria-label="Mobile" />
              <select
                className={field}
                value={f.committee}
                onChange={(e) => setF({ ...f, committee: e.target.value })}
                aria-label="Committee to serve on"
                style={{ colorScheme: "dark" }}
              >
                <option value="">Which committee would you like to serve on? (optional)</option>
                {COMMITTEES.map((c) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
                <option value="No preference">No preference, put me where I am needed</option>
              </select>
              <p className="min-h-[2.5rem] text-sm text-emerald-300">{picked ? picked.description : "Pick a committee to see what it does, or choose no preference and we will find the right fit."}</p>
              <textarea className={field} rows={2} placeholder="How you would like to help (optional)" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} maxLength={1000} aria-label="How you would like to help" />
              {error && <p className="text-sm font-semibold text-red-300">{error}</p>}
              <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-full py-3 font-extrabold disabled:opacity-60" style={{ background: GOLD, color: DARK }}>
                <Send className="h-4 w-4" /> {busy ? "Sending..." : "I'm interested"}
              </button>
            </form>
          )}
        </div>
      </div>
    </EBNShell>
  );
}
