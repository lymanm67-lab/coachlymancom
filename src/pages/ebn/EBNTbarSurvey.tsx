import { useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, Copy, Facebook, Mail, MessageSquare, Table2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import EBNShell from "@/components/ebn/EBNShell";
import EBNSeo from "@/components/ebn/EBNSeo";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EBN_THEME } from "@/lib/ebnLinks";
import { TBAR_CONFIG, allAccessValue } from "@/lib/tbarFinance";
import {
  MEMORABLE, PRICE_QUESTIONS, SINGLE_QUESTIONS, contactProblem, emptyAnswers, toggleMemorable,
  type PriceKey, type SingleKey, type SurveyAnswers,
} from "@/lib/tbarSurvey";

const { GOLD, DARK, CARD } = EBN_THEME;
const SHARE_URL = "https://akroncantonbobcats.com/ebn/tbar/survey";
const SHARE_TEXT = "Help shape T-BAR 2028, the Templeton-Blackburn Alumni Reunion at Ohio University, marking 200 years since John Newton Templeton graduated in 1828 and honoring Martha Jane Hunley Blackburn, the first Black woman to graduate in 1916. Take the 2 minute survey:";
const DONE_KEY = "ebn-tbar-survey-done";

type Step = { kind: "single"; key: SingleKey } | { kind: "memorable" } | { kind: "pricing" } | { kind: "contact" };
const STEPS: Step[] = [
  { kind: "single", key: "connection" },
  { kind: "single", key: "attended" },
  { kind: "memorable" },
  { kind: "single", key: "daytime" },
  { kind: "single", key: "recognition" },
  { kind: "single", key: "greek" },
  { kind: "single", key: "party" },
  { kind: "single", key: "lodging" },
  { kind: "pricing" },
  { kind: "single", key: "payment_plan" },
  { kind: "contact" },
];
const PRICE_KEYS = Object.keys(PRICE_QUESTIONS) as PriceKey[];
const P = TBAR_CONFIG.prices;
const money = (n: number) => `$${n.toFixed(2)}`;
const SAVE_PCT = Math.round(allAccessValue().windows[0].savingsPct * 1000) / 10;

function Choice({ label, picked, onClick }: { label: string; picked: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={picked}
      className={`w-full rounded-xl border px-4 py-3 text-left font-semibold transition-colors ${picked ? "" : "border-emerald-700 hover:border-emerald-400 hover:bg-emerald-900/40"}`}
      style={picked ? { backgroundColor: GOLD, color: DARK, borderColor: GOLD } : undefined}>
      {label}
    </button>
  );
}

const TIERS = [
  {
    name: "Basic event pass", price: `${money(P.basic.early)} early bird, ${money(P.basic.regular)} regular, ${money(P.basic.onsite)} at the door`,
    items: ["Welcome badge, schedule and information desk", "History sessions, campus tours and mentoring", "Vendor marketplace", "Gala, step show, entertainment, breakfast and shirt are separate tickets"],
  },
  {
    name: "All Access pass", price: `${money(P.allAccess.early)} early bird, ${money(P.allAccess.regular)} regular, ${money(P.allAccess.onsite)} at the door`,
    tag: `Saves ${SAVE_PCT}% vs. buying each item`,
    items: ["Everything in Basic, plus priority check-in", "Urban Scholars Gala admission and seated dinner", "Step show and the designated entertainment event", "Two tailgate meal and two drink vouchers", "Sunday engagement breakfast and a commemorative shirt", "20% vendor discount (being negotiated)"],
  },
  {
    name: "VIP Legacy Pass", price: `$${P.vip}, only ${TBAR_CONFIG.vip.limit} passes, on sale ${TBAR_CONFIG.salesStarts.vip.label}`,
    tag: `$${TBAR_CONFIG.vip.scholarshipPerPass} of each pass goes to the Urban Scholars`,
    items: ["Everything in All Access", "Private VIP Legacy Reception before the Gala", "First access to the hotel room block (hotels TBD)", "Reserved front seating, plus two guest passes to the shows", "Shaded VIP tent at the tailgate, extra drink voucher", "Numbered keepsake and a listing in the program"],
  },
];

function PriceComparison({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto border-emerald-700 text-emerald-50" style={{ backgroundColor: DARK }}>
        <DialogHeader>
          <DialogTitle className="text-2xl font-extrabold" style={{ color: GOLD }}>Compare the proposed tickets</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 md:grid-cols-3">
          {TIERS.map((t) => (
            <div key={t.name} className="rounded-xl border border-emerald-700 p-4" style={{ backgroundColor: CARD }}>
              <p className="text-lg font-extrabold">{t.name}</p>
              <p className="mt-1 text-sm font-bold" style={{ color: GOLD }}>{t.price}</p>
              {t.tag && <p className="mt-2 inline-block rounded-full px-3 py-0.5 text-xs font-bold" style={{ backgroundColor: GOLD, color: DARK }}>{t.tag}</p>}
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-emerald-100">
                {t.items.map((i) => <li key={i}>{i}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <p className="text-xs text-emerald-300">These are proposed prices and benefits. The committee may adjust them after this survey.</p>
        <button type="button" onClick={() => onOpenChange(false)} className="mx-auto rounded-full px-6 py-2 font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>
          Back to the survey
        </button>
      </DialogContent>
    </Dialog>
  );
}

function ShareButtons() {
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent;
  const btn = "flex items-center justify-center gap-2 rounded-full border border-emerald-600 px-4 py-2 text-sm font-bold hover:bg-emerald-900/40";
  const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${enc(SHARE_URL)}`;
  // Facebook refuses to load inside another page, so always open it on its own:
  // phones get the share sheet (pick the Facebook app), computers get a separate window.
  const shareToFacebook = async (e: MouseEvent) => {
    e.preventDefault();
    const isPhone = window.matchMedia("(pointer: coarse)").matches;
    if (isPhone && navigator.share) {
      try { await navigator.share({ title: "Templeton-Blackburn Alumni Reunion Interest Survey", text: SHARE_TEXT, url: SHARE_URL }); return; }
      catch (err) { if ((err as Error)?.name === "AbortError") return; }
    }
    const w = window.open(fbUrl, "_blank", "width=640,height=600");
    if (w) { w.opener = null; return; }
    await navigator.clipboard?.writeText(SHARE_URL);
    setCopied(true);
  };
  return (
    <div className="mt-4 grid grid-cols-2 gap-2">
      <a className={btn} href={fbUrl} target="_blank" rel="noopener noreferrer" onClick={shareToFacebook}><Facebook className="h-4 w-4" /> Facebook</a>
      <a className={btn} href={`sms:?&body=${enc(`${SHARE_TEXT} ${SHARE_URL}`)}`}><MessageSquare className="h-4 w-4" /> Text a friend</a>
      <a className={btn} href={`mailto:?subject=${enc("Help shape T-BAR 2028")}&body=${enc(`${SHARE_TEXT} ${SHARE_URL}`)}`}><Mail className="h-4 w-4" /> Email</a>
      <button type="button" className={btn} onClick={async () => { await navigator.clipboard?.writeText(SHARE_URL); setCopied(true); }}>
        <Copy className="h-4 w-4" /> {copied ? "Link copied" : "Copy link"}
      </button>
    </div>
  );
}

export default function EBNTbarSurvey() {
  const [step, setStep] = useState(0);
  const [a, setA] = useState<SurveyAnswers>(emptyAnswers);
  const [compareOpen, setCompareOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(() => typeof window !== "undefined" && localStorage.getItem(DONE_KEY) === "1");

  const s = STEPS[step];
  const last = step === STEPS.length - 1;
  const canNext = s.kind === "single" ? !!a[s.key] : s.kind === "pricing" ? PRICE_KEYS.every((k) => a[k]) : true;
  const go = (d: number) => { setError(null); setStep((n) => Math.min(STEPS.length - 1, Math.max(0, n + d))); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const pickSingle = (key: SingleKey, v: string) => {
    setA((x) => ({ ...x, [key]: v }));
    if (!last) setTimeout(() => go(1), 250);
  };

  const submit = async () => {
    const problem = contactProblem(a);
    if (problem) return setError(problem);
    setBusy(true);
    const t = (v: string) => v.trim() || null;
    const { error: err } = await supabase.from("ebn_tbar_surveys").insert({
      connection: a.connection!, attended: a.attended!, memorable: a.memorable, change_note: t(a.change_note),
      daytime: a.daytime!, greek: a.greek!, party: a.party!, lodging: a.lodging!,
      basic_view: a.basic_view!, all_access_view: a.all_access_view!, vip_view: a.vip_view!, payment_plan: a.payment_plan!, recognition: a.recognition!,
      name: t(a.name), email: t(a.email), phone: t(a.phone), volunteer: a.volunteer, sponsor: a.sponsor,
    });
    setBusy(false);
    if (err) return setError("We could not save your answers. Please try again.");
    localStorage.setItem(DONE_KEY, "1");
    setDone(true);
  };

  const field = "w-full rounded-xl border border-emerald-700 bg-black/30 px-4 py-3 text-emerald-50 outline-none placeholder:text-emerald-400 focus:border-emerald-400";

  return (
    <EBNShell title="Templeton-Blackburn Alumni Reunion Interest Survey">
      <EBNSeo page="tbarSurvey" />
      <div className="mx-auto max-w-xl">
        <p className="text-center text-xs font-extrabold uppercase tracking-[0.3em]" style={{ color: GOLD }}>Templeton-Blackburn Alumni Reunion Interest Survey</p>
        <h1 className="mt-2 text-center text-3xl font-extrabold md:text-4xl">Help shape the reunion</h1>
        <p className="mt-2 text-center text-emerald-200">2028 marks 200 years since John Newton Templeton graduated from Ohio University in 1828, the University's first Black graduate. The reunion also honors Martha Jane Hunley Blackburn, the first Black woman to graduate from Ohio University in 1916. They are the Templeton and the Blackburn in the reunion's name.</p>
        <p className="mt-2 text-center text-emerald-200">11 quick questions, about 2 minutes. Your answers guide pricing, lodging and the weekend plan for the Templeton-Blackburn Alumni Reunion, known before 2028 as the Black Alumni Reunion (BAR).</p>

        <div className="mt-6 rounded-3xl p-6 shadow-xl" style={{ backgroundColor: CARD }}>
          {done ? (
            <div className="py-4 text-center">
              <CheckCircle2 className="mx-auto h-14 w-14" style={{ color: GOLD }} />
              <h2 className="mt-3 text-2xl font-extrabold">Thank you, Bobcat!</h2>
              <p className="mt-2 text-emerald-200">Your answers are in. Help us hear from every decade by sharing the survey.</p>
              <ShareButtons />
              <div className="mt-5 flex flex-wrap justify-center gap-4 text-sm font-bold">
                <Link to="/ebn/tbar" className="underline" style={{ color: GOLD }}>See the T-BAR plan</Link>
                <Link to="/ebn/tbar-committee" className="underline" style={{ color: GOLD }}>Join the committee</Link>
                <button type="button" className="underline text-emerald-300" onClick={() => { localStorage.removeItem(DONE_KEY); setA(emptyAnswers()); setStep(0); setDone(false); }}>
                  Answer for someone else
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs font-bold text-emerald-300">
                <span>Question {step + 1} of {STEPS.length}</span>
                <span>About {Math.max(1, Math.ceil((STEPS.length - step) * 0.2))} min left</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-black/30" role="progressbar" aria-valuemin={0} aria-valuemax={STEPS.length} aria-valuenow={step + 1}>
                <div className="h-full rounded-full transition-all" style={{ width: `${((step + 1) / STEPS.length) * 100}%`, backgroundColor: GOLD }} />
              </div>

              <div className="mt-6">
                {s.kind === "single" && (
                  <>
                    <h2 className="text-xl font-extrabold">{SINGLE_QUESTIONS[s.key].q}</h2>
                    <div className={`mt-4 grid gap-2 ${s.key === "greek" ? "sm:grid-cols-2" : ""}`}>
                      {SINGLE_QUESTIONS[s.key].options.map((o) => (
                        <Choice key={o} label={o} picked={a[s.key] === o} onClick={() => pickSingle(s.key, o)} />
                      ))}
                    </div>
                  </>
                )}

                {s.kind === "memorable" && (
                  <>
                    <h2 className="text-xl font-extrabold">{MEMORABLE.q}</h2>
                    <p className="mt-1 text-sm text-emerald-300">First reunion? Pick what you are most excited about, or skip.</p>
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {MEMORABLE.options.map((o) => (
                        <Choice key={o} label={o} picked={a.memorable.includes(o)} onClick={() => setA((x) => ({ ...x, memorable: toggleMemorable(x.memorable, o) }))} />
                      ))}
                    </div>
                    <label className="mt-4 block text-sm font-bold" htmlFor="change-note">One thing you would change from past BARs (optional)</label>
                    <textarea id="change-note" className={`${field} mt-2`} rows={2} maxLength={500} value={a.change_note}
                      onChange={(e) => setA((x) => ({ ...x, change_note: e.target.value }))} placeholder="For example: more family activities, better parking" />
                  </>
                )}

                {s.kind === "pricing" && (
                  <>
                    <h2 className="text-xl font-extrabold">How do you feel about the proposed ticket prices?</h2>
                    <button type="button" onClick={() => setCompareOpen(true)}
                      className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border-2 py-3 font-extrabold"
                      style={{ borderColor: GOLD, color: GOLD }}>
                      <Table2 className="h-5 w-5" /> View the ticket comparison
                    </button>
                    <div className="mt-4 space-y-4">
                      {PRICE_KEYS.map((k) => (
                        <div key={k}>
                          <p className="font-bold">{PRICE_QUESTIONS[k].label} <span className="text-sm font-semibold text-emerald-300">· {PRICE_QUESTIONS[k].price}</span></p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {PRICE_QUESTIONS[k].options.map((o) => {
                              const picked = a[k] === o;
                              return (
                                <button key={o} type="button" aria-pressed={picked} onClick={() => setA((x) => ({ ...x, [k]: o }))}
                                  className={`rounded-full border px-4 py-2 text-sm font-bold ${picked ? "" : "border-emerald-700 hover:border-emerald-400"}`}
                                  style={picked ? { backgroundColor: GOLD, color: DARK, borderColor: GOLD } : undefined}>
                                  {o}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                    <PriceComparison open={compareOpen} onOpenChange={setCompareOpen} />
                  </>
                )}

                {s.kind === "contact" && (
                  <>
                    <h2 className="text-xl font-extrabold">Get early bird ticket news (optional)</h2>
                    <p className="mt-1 text-sm text-emerald-300">Leave this blank to stay anonymous.</p>
                    <div className="mt-4 space-y-3">
                      <input className={field} placeholder="Your name" aria-label="Name" maxLength={100} value={a.name} onChange={(e) => setA((x) => ({ ...x, name: e.target.value }))} />
                      <input className={field} type="email" placeholder="Email" aria-label="Email" maxLength={255} value={a.email} onChange={(e) => setA((x) => ({ ...x, email: e.target.value }))} />
                      <input className={field} type="tel" placeholder="Mobile (optional, for text updates)" aria-label="Mobile" maxLength={30} value={a.phone} onChange={(e) => setA((x) => ({ ...x, phone: e.target.value }))} />
                      <label className="flex items-start gap-3 text-sm font-semibold">
                        <input type="checkbox" className="mt-1 h-4 w-4" checked={a.volunteer} onChange={(e) => setA((x) => ({ ...x, volunteer: e.target.checked }))} />
                        I would like to help on a planning committee
                      </label>
                      <label className="flex items-start gap-3 text-sm font-semibold">
                        <input type="checkbox" className="mt-1 h-4 w-4" checked={a.sponsor} onChange={(e) => setA((x) => ({ ...x, sponsor: e.target.checked }))} />
                        My company or business may want to sponsor
                      </label>
                    </div>
                  </>
                )}
              </div>

              {error && <p className="mt-4 text-sm font-semibold text-red-300">{error}</p>}

              <div className="mt-6 flex items-center justify-between gap-3">
                <button type="button" onClick={() => go(-1)} disabled={step === 0}
                  className="flex items-center gap-1 rounded-full border border-emerald-700 px-4 py-2 text-sm font-bold disabled:opacity-40">
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                {last ? (
                  <button type="button" onClick={submit} disabled={busy}
                    className="rounded-full px-6 py-2.5 font-extrabold disabled:opacity-60" style={{ backgroundColor: GOLD, color: DARK }}>
                    {busy ? "Sending..." : "Submit my answers"}
                  </button>
                ) : (
                  <button type="button" onClick={() => go(1)} disabled={!canNext}
                    className="flex items-center gap-1 rounded-full px-6 py-2.5 font-extrabold disabled:opacity-40" style={{ backgroundColor: GOLD, color: DARK }}>
                    {s.kind === "memorable" && !a.memorable.length ? "Skip" : "Next"} <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </EBNShell>
  );
}
