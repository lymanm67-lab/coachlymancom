import { useEffect, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight, CheckCircle2, Clock, Copy, Facebook, GraduationCap, ListChecks, Mail, MessageSquare, Table2, UserX } from "lucide-react";
import heroAsset from "@/assets/ebn-meeting-cover-cutler-hall.jpg.asset.json";
import videoAsset from "@/assets/ebn-survey/tbar_survey_story_v4.mp4.asset.json";
import posterAsset from "@/assets/ebn-survey/tbar_survey_story_v4_poster.jpg.asset.json";
import { supabase } from "@/integrations/supabase/client";
import EBNShell from "@/components/ebn/EBNShell";
import EBNSeo from "@/components/ebn/EBNSeo";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EBN_THEME } from "@/lib/ebnLinks";
import { SURVEY_PRICES } from "@/lib/tbarSurvey";
import { START_BUDGET, TICKETS } from "@/lib/tbar2028";
import { TBAR_COMMITTEES } from "@/lib/tbarCommittee";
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
const TWO_COL: SingleKey[] = ["connection", "greek"];
const P = SURVEY_PRICES;
const money = (n: number) => `$${n.toFixed(2)}`;
const SAVE_PCT = SURVEY_PRICES.allAccessSavingsPct;

function Choice({ label, picked, onClick }: { label: string; picked: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={picked}
      className={`group flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left font-semibold transition-all duration-200 hover:-translate-y-0.5 ${picked ? "shadow-lg" : "border-emerald-800 bg-black/20 hover:border-emerald-400 hover:bg-emerald-900/40"}`}
      style={picked ? { backgroundColor: GOLD, color: DARK, borderColor: GOLD, boxShadow: `0 10px 30px -12px ${GOLD}` } : undefined}>
      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${picked ? "border-current" : "border-emerald-600 group-hover:border-emerald-300"}`}>
        {picked && <span className="h-2.5 w-2.5 rounded-full bg-current" />}
      </span>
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
    name: "VIP Legacy Pass", price: `$${P.vip}, only ${P.vipLimit} passes, on sale ${P.vipOnSale}`,
    tag: `$${P.vipScholarship} of each pass goes to the Urban Scholars`,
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

const CHEERS = ["Let's start with you", "Great start", "Nice", "Keep going", "You're flying", "Halfway there", "Almost there", "Just a few more", "So close", "Last stretch", "Final step"];
const cheer = (i: number) => CHEERS[Math.min(i, CHEERS.length - 1)];

function Celebrate() {
  const bits = Array.from({ length: 24 }, (_, i) => i);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-6 flex justify-center">
      {bits.map((i) => {
        const angle = (i / bits.length) * Math.PI * 2;
        const dist = 90 + (i % 4) * 30;
        return (
          <motion.span key={i} className="absolute h-2.5 w-2.5 rounded-sm"
            style={{ backgroundColor: i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? GOLD : "#34d399" }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
            animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist + 40, opacity: 0, rotate: 360 }}
            transition={{ duration: 1.6, ease: "easeOut", delay: 0.1 }} />
        );
      })}
    </div>
  );
}

export default function EBNTbarSurvey() {
  const [step, setStep] = useState(0);
  const [a, setA] = useState<SurveyAnswers>(emptyAnswers);
  const [compareOpen, setCompareOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Volunteers who picked no committee get one reminder before the survey sends.
  const [remindCommittee, setRemindCommittee] = useState(false);
  const [done, setDone] = useState(() => typeof window !== "undefined" && localStorage.getItem(DONE_KEY) === "1");

  const s = STEPS[step];
  const last = step === STEPS.length - 1;
  const canNext = s.kind === "single" ? !!a[s.key] : s.kind === "pricing" ? PRICE_KEYS.every((k) => a[k]) : true;
  const go = (d: number) => { setError(null); setStep((n) => Math.min(STEPS.length - 1, Math.max(0, n + d))); document.getElementById("survey")?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const restart = () => { localStorage.removeItem(DONE_KEY); setA(emptyAnswers()); setStep(0); setError(null); setDone(false); };
  const pickSingle = (key: SingleKey, v: string) => {
    setA((x) => ({ ...x, [key]: v }));
    if (!last) setTimeout(() => go(1), 250);
  };

  // Leaving the page after ticking "help on a committee" with no committee picked gets the browser's are-you-sure prompt.
  useEffect(() => {
    if (done || !a.volunteer || a.committees.length > 0) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [done, a.volunteer, a.committees.length]);

  const submit = async () => {
    const problem = contactProblem(a);
    if (problem) return setError(problem);
    if (a.volunteer && a.committees.length === 0 && !remindCommittee) {
      setRemindCommittee(true);
      setError("Pick at least one committee so we can place you. Not sure yet? Tap Submit again and we will email you the list.");
      document.getElementById("committee-picks")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setBusy(true);
    const t = (v: string) => v.trim() || null;
    const id = crypto.randomUUID();
    const { error: err } = await supabase.from("ebn_tbar_surveys").insert({
      id, connection: a.connection!, attended: a.attended!, memorable: a.memorable, change_note: t(a.change_note),
      daytime: a.daytime!, greek: a.greek!, party: a.party!, lodging: a.lodging!,
      basic_view: a.basic_view!, all_access_view: a.all_access_view!, vip_view: a.vip_view!, payment_plan: a.payment_plan!, recognition: a.recognition!,
      name: t(a.name), email: t(a.email), phone: t(a.phone), volunteer: a.volunteer, committees: a.volunteer ? a.committees : [], sponsor: a.sponsor, text_opt_in: a.text_opt_in && !!t(a.phone),
    });
    setBusy(false);
    if (err) return setError("We could not save your answers. Please try again.");
    // Volunteers get a committee invite and Lyman is told; failures never block the thank-you.
    if (a.volunteer && t(a.email)) supabase.functions.invoke("ebn-survey-invite", { body: { action: "submitted", id } }).catch(() => {});
    localStorage.setItem(DONE_KEY, "1");
    setDone(true);
  };

  const field = "w-full rounded-xl border border-emerald-700 bg-black/30 px-4 py-3 text-emerald-50 outline-none placeholder:text-emerald-400 focus:border-emerald-400";

  return (
    <EBNShell title="Templeton-Blackburn Alumni Reunion Interest Survey">
      <EBNSeo page="tbarSurvey" />

      {/* Hero */}
      <section className="relative -mt-4 overflow-hidden rounded-3xl border border-emerald-800 shadow-2xl">
        <img src={heroAsset.url} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-black/90 via-black/75 to-black/40" />
        <div className="absolute inset-0" style={{ background: `radial-gradient(circle at 85% 15%, ${GOLD}33, transparent 45%)` }} />
        <div className="relative grid items-center gap-8 p-6 md:grid-cols-[1.05fr_1fr] md:p-10">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="text-xs font-extrabold uppercase tracking-[0.3em]" style={{ color: GOLD }}>Templeton-Blackburn Alumni Reunion Interest Survey</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight md:text-5xl" style={{ textShadow: "0 3px 14px rgba(0,0,0,.7)" }}>
              200 years. One reunion. <span style={{ color: GOLD }}>Your voice.</span>
            </h1>
            <p className="mt-3 text-emerald-100" style={{ textShadow: "0 2px 8px rgba(0,0,0,.6)" }}>
              Help shape the Templeton-Blackburn Alumni Reunion, known before 2028 as the Black Alumni Reunion (BAR). Your answers guide pricing, lodging and the weekend plan.
            </p>
            <div className="mt-5 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
              {[["1828", "Templeton graduates"], ["1916", "Blackburn graduates"], ["2028", "T-BAR returns"]].map(([y, t], i) => (
                <motion.div key={y} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 + i * 0.15 }}
                  className="rounded-2xl border px-3 py-2 backdrop-blur sm:px-4" style={{ borderColor: `${GOLD}88`, backgroundColor: "rgba(4,35,27,.6)" }}>
                  <p className="text-xl font-extrabold leading-none" style={{ color: GOLD }}>{y}</p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-emerald-200 sm:text-[11px]">{t}</p>
                </motion.div>
              ))}
            </div>
            <a href="#survey" onClick={done ? restart : undefined} className="mt-6 inline-flex items-center gap-2 rounded-full px-7 py-3 text-lg font-extrabold shadow-lg transition-transform hover:scale-105"
              style={{ backgroundColor: GOLD, color: DARK, boxShadow: `0 12px 34px -10px ${GOLD}` }}>
              Take the survey <ArrowDown className="h-5 w-5" />
            </a>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15 }}
            className="overflow-hidden rounded-2xl border-2 shadow-2xl" style={{ borderColor: `${GOLD}aa` }}>
            <video src={videoAsset.url} poster={posterAsset.url} controls playsInline preload="metadata" className="aspect-video w-full bg-black"
              aria-label="Short video about the Templeton-Blackburn Alumni Reunion Interest Survey" />
          </motion.div>
        </div>
        <div className="relative grid grid-cols-3 border-t border-emerald-800/80 text-center" style={{ backgroundColor: "rgba(4,35,27,.85)" }}>
          {[[ListChecks, "11 questions"], [Clock, "About 2 minutes"], [UserX, "No sign up"]].map(([Icon, t]) => {
            const I = Icon as typeof Clock;
            return (
              <div key={t as string} className="flex items-center justify-center gap-2 px-2 py-3 text-sm font-bold">
                <I className="h-4 w-4" style={{ color: GOLD }} /> {t as string}
              </div>
            );
          })}
        </div>
      </section>

      {/* Honorees */}
      <section className="mt-8 grid gap-4 md:grid-cols-2">
        {[
          { y: "Class of 1828", n: "John Newton Templeton", t: "Ohio University's first Black graduate. 2028 marks 200 years since he graduated." },
          { y: "Class of 1916", n: "Martha Jane Hunley Blackburn", t: "The first Black woman to graduate from Ohio University." },
        ].map((h, i) => (
          <motion.div key={h.n} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            className="relative overflow-hidden rounded-2xl border border-emerald-800 p-5" style={{ backgroundColor: CARD }}>
            <div className="absolute inset-y-0 left-0 w-1.5" style={{ backgroundColor: GOLD }} />
            <div className="flex items-start gap-3">
              <GraduationCap className="mt-1 h-7 w-7 shrink-0" style={{ color: GOLD }} />
              <div>
                <p className="text-xs font-extrabold uppercase tracking-widest" style={{ color: GOLD }}>{h.y}</p>
                <p className="text-lg font-extrabold">{h.n}</p>
                <p className="mt-1 text-sm text-emerald-200">{h.t}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </section>
      <p className="mt-3 text-center text-sm text-emerald-300">They are the Templeton and the Blackburn in the reunion's name.</p>
      <blockquote className="mx-auto mt-5 max-w-3xl rounded-2xl border-l-4 border-emerald-800 p-5 text-sm italic text-emerald-50" style={{ borderLeftColor: GOLD, backgroundColor: CARD }}>
        Dr. Patricia Akerman, a founding member of the Ebony Bobcat Network, asked Lyn Charles to ensure that President Robert G. Wilson is also recognized for his role and legacy while President of Ohio University and for sponsoring John Newton Templeton. T-BAR 2028 will include a special tribute to President Wilson.
        <footer className="mt-2 not-italic text-xs font-bold" style={{ color: GOLD }}>Comment from Dr. Patricia Akerman, EBN Founding Member</footer>
      </blockquote>

      <div id="survey" className="mx-auto mt-10 max-w-2xl scroll-mt-24">
        <div className="relative rounded-3xl border border-emerald-700 p-6 shadow-2xl md:p-8" style={{ backgroundColor: CARD, boxShadow: `0 30px 60px -30px ${GOLD}55` }}>
          {done ? (
            <div className="relative py-4 text-center">
              <Celebrate />
              <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 220, damping: 14 }}>
                <CheckCircle2 className="mx-auto h-16 w-16" style={{ color: GOLD }} />
              </motion.div>
              <h2 className="mt-3 text-3xl font-extrabold">Thank you, Bobcat!</h2>
              <p className="mt-2 text-emerald-200">Your answers are in. Help us hear from every decade by sharing the survey.</p>
              <ShareButtons />
              <div className="mt-5 flex flex-wrap justify-center gap-4 text-sm font-bold">
                <Link to="/ebn/tbar" className="underline" style={{ color: GOLD }}>See the T-BAR plan</Link>
                <Link to="/ebn/tbar-committee" className="underline" style={{ color: GOLD }}>Join the committee</Link>
                <button type="button" className="underline text-emerald-300" onClick={restart}>
                  Take the survey again
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs font-bold text-emerald-300">
                <span className="rounded-full px-3 py-1" style={{ backgroundColor: `${GOLD}22`, color: GOLD }}>Question {step + 1} of {STEPS.length}</span>
                <span>{cheer(step)}</span>
              </div>
              <div className="mt-3 flex gap-1" role="progressbar" aria-valuemin={0} aria-valuemax={STEPS.length} aria-valuenow={step + 1}>
                {STEPS.map((_, i) => (
                  <div key={i} className="h-2 flex-1 overflow-hidden rounded-full bg-black/40">
                    <motion.div className="h-full rounded-full" initial={false} animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.35 }} style={{ backgroundColor: GOLD }} />
                  </div>
                ))}
              </div>

              <motion.div key={step} initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
                {s.kind === "single" && (
                  <>
                    <h2 className="mt-6 text-2xl font-extrabold leading-snug">{SINGLE_QUESTIONS[s.key].q}</h2>
                    <div className={`mt-4 grid gap-2 ${TWO_COL.includes(s.key) ? "sm:grid-cols-2" : ""}`}>
                      {SINGLE_QUESTIONS[s.key].options.map((o) => (
                        <Choice key={o} label={o} picked={a[s.key] === o} onClick={() => pickSingle(s.key, o)} />
                      ))}
                    </div>
                  </>
                )}

                {s.kind === "memorable" && (
                  <>
                    <h2 className="mt-6 text-2xl font-extrabold leading-snug">{MEMORABLE.q}</h2>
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
                    <h2 className="mt-6 text-2xl font-extrabold leading-snug">How do you feel about the proposed ticket prices?</h2>
                    <p className="mt-2 text-sm text-emerald-200">Prices in this survey were the first draft. See the <Link to="/ebn/tbar" className="font-semibold underline" style={{ color: GOLD }}>T-BAR page</Link> for current proposed prices.</p>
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
                    <details className="mt-4 rounded-xl border border-emerald-700 p-3" style={{ backgroundColor: CARD }}>
                      <summary className="cursor-pointer font-extrabold" style={{ color: GOLD }}>See a la carte prices</summary>
                      <p className="mt-2 text-sm text-emerald-200">Prefer to pick only what you want? Start with General or Student admission, then add events.</p>
                      <dl className="mt-2 space-y-1 text-sm">
                        {([
                          [TICKETS.general.name, `$${TICKETS.general.early}, $${TICKETS.general.late} from July 1, 2028`],
                          [TICKETS.student.name, `$${TICKETS.student.early}, $${TICKETS.student.late} from July 1, 2028`],
                          ["Urban Scholars Gala", `$${START_BUDGET.galaPrice}`],
                          ["Step show", `$${START_BUDGET.stepShowPrice}`],
                          ["Entertainment event", `$${START_BUDGET.entertainmentPrice}`],
                          ["Sunday breakfast", `$${START_BUDGET.breakfastPrice}`],
                        ] as const).map(([l, v]) => (
                          <div key={l} className="flex justify-between gap-3 border-b border-emerald-800 pb-1"><dt>{l}</dt><dd className="font-semibold">{v}</dd></div>
                        ))}
                      </dl>
                      <p className="mt-2 text-xs text-emerald-300">All prices are proposed.</p>
                    </details>
                    <PriceComparison open={compareOpen} onOpenChange={setCompareOpen} />
                  </>
                )}

                {s.kind === "contact" && (
                  <>
                    <h2 className="mt-6 text-2xl font-extrabold leading-snug">Get early bird ticket news (optional)</h2>
                    <p className="mt-1 text-sm text-emerald-300">Leave this blank to stay anonymous.</p>
                    <div className="mt-4 space-y-3">
                      <input className={field} placeholder="Your name" aria-label="Name" maxLength={100} value={a.name} onChange={(e) => setA((x) => ({ ...x, name: e.target.value }))} />
                      <input className={field} type="email" placeholder="Email" aria-label="Email" maxLength={255} value={a.email} onChange={(e) => setA((x) => ({ ...x, email: e.target.value }))} />
                      <input className={field} type="tel" placeholder="Mobile (optional)" aria-label="Mobile" maxLength={30} value={a.phone} onChange={(e) => setA((x) => ({ ...x, phone: e.target.value }))} />
                      <label className="flex items-start gap-3 text-sm font-semibold">
                        <input type="checkbox" className="mt-1 h-4 w-4" checked={a.text_opt_in} onChange={(e) => setA((x) => ({ ...x, text_opt_in: e.target.checked }))} />
                        <span>
                          Yes, text me T-BAR reminders and updates
                          <span className="mt-0.5 block text-xs font-normal text-emerald-300">Up to a few texts a month. Message and data rates may apply. Reply STOP anytime to stop.</span>
                        </span>
                      </label>
                      <label className="flex items-start gap-3 text-sm font-semibold">
                        <input type="checkbox" className="mt-1 h-4 w-4" checked={a.volunteer} onChange={(e) => setA((x) => ({ ...x, volunteer: e.target.checked }))} />
                        I would like to help on a planning committee
                      </label>
                      {a.volunteer && (
                        <fieldset id="committee-picks" className={`ml-7 rounded-xl border bg-black/20 p-3 ${remindCommittee && a.committees.length === 0 ? "border-amber-400 ring-2 ring-amber-400/60" : "border-emerald-800"}`}>
                          <legend className="px-1 text-xs font-semibold text-emerald-300">Which committees interest you? Pick any.</legend>
                          {remindCommittee && a.committees.length === 0 && (
                            <p role="alert" className="mb-2 text-sm font-semibold text-amber-300">Please pick at least one committee before you submit.</p>
                          )}
                          <div className="grid gap-2 sm:grid-cols-2">
                            {TBAR_COMMITTEES.map((c) => (
                              <label key={c.name} className="flex items-start gap-2 text-sm">
                                <input type="checkbox" className="mt-0.5 h-4 w-4" checked={a.committees.includes(c.name)}
                                  onChange={(e) => setA((x) => ({ ...x, committees: e.target.checked ? [...x.committees, c.name] : x.committees.filter((n) => n !== c.name) }))} />
                                {c.name}
                              </label>
                            ))}
                          </div>
                        </fieldset>
                      )}
                      <label className="flex items-start gap-3 text-sm font-semibold">
                        <input type="checkbox" className="mt-1 h-4 w-4" checked={a.sponsor} onChange={(e) => setA((x) => ({ ...x, sponsor: e.target.checked }))} />
                        My company or business may want to sponsor
                      </label>
                    </div>
                  </>
                )}
              </motion.div>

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
