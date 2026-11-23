import EBNSeo from "@/components/ebn/EBNSeo";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import EBNShell from "@/components/ebn/EBNShell";
import { EBN_THEME } from "@/lib/ebnLinks";
import { motion } from "framer-motion";
import {
  CalendarDays, CheckCircle2, HeartHandshake, Mail, MapPin, MessageSquare,
  Minus, Plus, Send, Sparkles, Users,
} from "lucide-react";
import foodDrive from "@/assets/ebn-people-feeding-people.jpg";
import dadsImg from "@/assets/ebn-dads-3.jpg.asset.json";
import cleanupImg from "@/assets/ebn-cleanup-1.jpg.asset.json";

const { GOLD, DARK, CARD } = EBN_THEME;

type Key = "people-feeding-people" | "dads-of-distinction" | "keep-akron-beautiful";

const EVENTS: {
  key: Key; title: string; when: string; where: string; img: string; blurb: string; help: string[];
}[] = [
  {
    key: "people-feeding-people",
    title: "Thanksgiving: People Feeding People",
    when: "Wednesday, November 18, 2026 at 3:30 PM",
    where: "Akron Urban League, Akron, Ohio",
    img: foodDrive,
    blurb: "Our holiday food drive. Bobcats collect, pack and hand out groceries so neighbors have a full table on Thanksgiving.",
    help: ["Sort and pack food bags", "Hand out groceries to families", "Help with setup and cleanup"],
  },
  {
    key: "dads-of-distinction",
    title: "Dads of Distinction Luncheon",
    when: "Date to be announced for the next luncheon",
    where: "Summit County, Ohio",
    img: dadsImg.url,
    blurb: "Our signature event of the year. We honor the fathers, grandfathers and mentor figures who show up for our kids.",
    help: ["Greet and seat guests", "Help run the award program", "Set up, decorate and break down"],
  },
  {
    key: "keep-akron-beautiful",
    title: "Keep Akron Beautiful Clean Up",
    when: "April 2027, date to be announced",
    where: "Akron, Ohio",
    img: cleanupImg.url,
    blurb: "Our city litter cleanup with Keep Akron Beautiful during Clean Up Akron Month. Bags, gloves and a cleaner street or park.",
    help: ["Pick up litter in an assigned block", "Hand out bags and gloves to neighbors", "Bring a team from work or your chapter"],
  },
];

export default function EBNVolunteer() {
  const [picked, setPicked] = useState<Key | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", text_reminders: true, guests: 0, notes: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [level, setLevel] = useState<string | null>(null);

  // Signed-in hub members get tagged as members on their sign-up.
  useEffect(() => {
    (async () => {
      const { data } = await supabase.rpc("ebn_my_level");
      if (data) setLevel(String(data));
    })();
  }, []);

  const ev = EVENTS.find((e) => e.key === picked);

  const submit = async () => {
    setError(null);
    if (!picked) return setError("Pick the event you want to help with.");
    if (form.name.trim().length < 2) return setError("Please tell us your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return setError("Please enter a valid email address.");
    if (form.phone.trim() && form.phone.replace(/\D/g, "").length < 10) return setError("A mobile number needs 10 digits, or leave it blank.");
    setBusy(true);
    const { data, error: fnError } = await supabase.functions.invoke("ebn-volunteer-signup", {
      body: {
        event_key: picked,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || undefined,
        text_reminders: !!form.phone.trim() && form.text_reminders,
        guests: form.guests,
        notes: form.notes.trim() || undefined,
      },
    });
    setBusy(false);
    if (fnError || !data?.ok) return setError("We could not send your sign-up. Please try again, or email ebnakroncanton@gmail.com.");
    setDone(ev?.title ?? "this event");
  };

  const field = "w-full rounded-xl border border-emerald-700 bg-black/30 px-4 py-3 text-emerald-50 outline-none placeholder:text-emerald-400 focus:border-emerald-400";

  return (
    <EBNShell title="Volunteer">
      <EBNSeo page="volunteer" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.3em]" style={{ color: GOLD }}>Akron-Canton Alumni Bulletin</p>
        <h1 className="mt-2 text-4xl font-extrabold md:text-5xl">Pick your event</h1>
        <p className="mx-auto mt-3 max-w-xl text-emerald-200">
          Three events a year, all in Akron. Pick the one you want to help with and tell us how.
        </p>
      </motion.div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {EVENTS.map((e, i) => {
          const on = picked === e.key;
          return (
            <motion.button
              key={e.key}
              type="button"
              onClick={() => { setPicked(e.key); setError(null); }}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -6 }}
              className="group overflow-hidden rounded-2xl border-2 text-left transition-colors"
              style={{ borderColor: on ? GOLD : "rgba(16,185,129,.35)", backgroundColor: CARD }}
              aria-pressed={on}
            >
              <div className="relative h-40 overflow-hidden">
                <img src={e.img} alt={e.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${DARK}, transparent)` }} />
                {on && (
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>
                    <CheckCircle2 className="h-3 w-3" />Selected
                  </span>
                )}
              </div>
              <div className="p-5">
                <h2 className="text-lg font-bold leading-snug">{e.title}</h2>
                <p className="mt-2 flex items-start gap-2 text-xs text-emerald-300"><CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0" />{e.when}</p>
                <p className="mt-1 flex items-start gap-2 text-xs text-emerald-300"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />{e.where}</p>
                <p className="mt-3 text-sm text-emerald-100">{e.blurb}</p>
                <p className="mt-4 text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>
                  {on ? "You're picking this one" : "Choose this event"}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {ev && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-8 rounded-2xl border border-emerald-800 p-5" style={{ backgroundColor: CARD }}>
          <p className="text-xs font-extrabold uppercase tracking-[0.3em]" style={{ color: GOLD }}>Ways to help at {ev.title}</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-3">
            {ev.help.map((h) => (
              <li key={h} className="flex items-start gap-2 text-sm text-emerald-100"><HeartHandshake className="mt-0.5 h-4 w-4 shrink-0" style={{ color: GOLD }} />{h}</li>
            ))}
          </ul>
        </motion.div>
      )}

      {done ? (
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto mt-10 max-w-xl rounded-3xl border-2 p-8 text-center" style={{ borderColor: GOLD, backgroundColor: CARD }}>
          <CheckCircle2 className="mx-auto h-12 w-12" style={{ color: GOLD }} />
          <h2 className="mt-4 text-2xl font-extrabold">Thank you, you're on the list</h2>
          <p className="mt-3 text-emerald-100">
            We have your name down for <b>{done}</b>. Someone from the affiliate will follow up with the details.
            {form.text_reminders && form.phone ? " We'll text you reminders too." : ""}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/ebn/events" className="rounded-full px-5 py-2 text-sm font-bold" style={{ backgroundColor: GOLD, color: DARK }}>See all events</Link>
            <button type="button" onClick={() => { setDone(null); setPicked(null); setForm({ name: "", email: "", phone: "", text_reminders: true, guests: 0, notes: "" }); }}
              className="rounded-full border px-5 py-2 text-sm font-bold" style={{ borderColor: GOLD, color: GOLD }}>
              Sign up for another event
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mx-auto mt-10 max-w-2xl rounded-3xl border border-emerald-800 p-6 md:p-8" style={{ backgroundColor: CARD }}>
          <h2 className="text-2xl font-extrabold">Tell us who's coming</h2>
          {level && (
            <p className="mt-2 flex items-center gap-2 text-sm" style={{ color: GOLD }}>
              <CheckCircle2 className="h-4 w-4" />Signed in as a hub member ({level}). We'll note that on your sign-up.
            </p>
          )}
          <div className="mt-5 space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-emerald-300" htmlFor="v-name">Your name</label>
              <input id="v-name" className={field} value={form.name} maxLength={120}
                onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="First and last name" />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-emerald-300" htmlFor="v-email">Email</label>
              <input id="v-email" type="email" className={field} value={form.email} maxLength={255}
                onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-emerald-300" htmlFor="v-phone">Mobile number (optional)</label>
                <input id="v-phone" type="tel" className={field} value={form.phone} maxLength={32}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="(330) 555-0100" />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-emerald-300" htmlFor="v-guests">Guests you're bringing</label>
                <div className="mt-1 flex items-center gap-3">
                  <button type="button" aria-label="Fewer guests" onClick={() => setForm({ ...form, guests: Math.max(0, form.guests - 1) })}
                    className="rounded-full border border-emerald-600 p-2 hover:bg-emerald-900"><Minus className="h-4 w-4" /></button>
                  <span id="v-guests" className="min-w-[3rem] text-center text-2xl font-extrabold tabular-nums" style={{ color: GOLD }}>{form.guests}</span>
                  <button type="button" aria-label="More guests" onClick={() => setForm({ ...form, guests: Math.min(20, form.guests + 1) })}
                    className="rounded-full border border-emerald-600 p-2 hover:bg-emerald-900"><Plus className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-emerald-700 p-3">
              <input type="checkbox" className="mt-1 h-4 w-4 accent-[#f0c14b]" checked={form.text_reminders}
                onChange={(e) => setForm({ ...form, text_reminders: e.target.checked })} />
              <span className="text-sm text-emerald-100">
                <span className="flex items-center gap-2 font-bold"><MessageSquare className="h-4 w-4" style={{ color: GOLD }} />Text me reminders</span>
                Meeting and event texts on the number above. You can opt out any time by replying STOP.
              </span>
            </label>
            <div>
              <label className="text-xs font-bold uppercase tracking-widest text-emerald-300" htmlFor="v-notes">Anything we should know?</label>
              <textarea id="v-notes" rows={3} className={field} maxLength={600} value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Skills, dietary needs, access needs, or who else in your family is coming" />
            </div>
          </div>

          {error && <p className="mt-4 rounded-lg border border-amber-500 px-4 py-2 text-sm" style={{ color: GOLD }}>{error}</p>}

          <button type="button" onClick={submit} disabled={busy || !picked}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 font-extrabold disabled:opacity-50"
            style={{ backgroundColor: GOLD, color: DARK }}>
            {busy ? "Sending..." : <><Send className="h-4 w-4" />{picked ? `Sign up for ${ev?.title}` : "Pick an event above first"}</>}
          </button>
          <p className="mt-3 flex items-center justify-center gap-2 text-xs text-emerald-300">
            <Users className="h-3 w-3" />Your details go straight to the affiliate team. Questions? <Mail className="h-3 w-3" />ebnakroncanton@gmail.com
          </p>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mx-auto mt-12 max-w-2xl rounded-2xl border border-emerald-800 p-6 text-center" style={{ backgroundColor: CARD }}>
        <Sparkles className="mx-auto h-6 w-6" style={{ color: GOLD }} />
        <p className="mt-2 font-bold">Can't make these dates?</p>
        <p className="mt-1 text-sm text-emerald-200">Tell us what you'd like to help with and we'll find a spot for you.</p>
        <a href="mailto:ebnakroncanton@gmail.com?subject=I%20want%20to%20volunteer"
          className="mt-4 inline-block rounded-full px-5 py-2 text-sm font-bold" style={{ border: `1px solid ${GOLD}`, color: GOLD }}>
          Email us instead
        </a>
      </motion.div>
    </EBNShell>
  );
}
