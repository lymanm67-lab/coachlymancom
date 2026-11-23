import EBNSeo from "@/components/ebn/EBNSeo";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import EBNShell, { useEbnMedia } from "@/components/ebn/EBNShell";
import YouTubeCard from "@/components/ebn/YouTubeCard";
import EBNCalendar from "@/components/ebn/EBNCalendar";
import TbarLevel2Form from "@/components/ebn/TbarLevel2Form";
import { useEbnMember } from "@/hooks/useEbnMember";
import { EBN_THEME } from "@/lib/ebnLinks";
import { CalendarPlus, MapPin, Video, Images, ArrowRight, Sparkles, CalendarDays, History, HeartHandshake, FileDown, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import kabLogo from "@/assets/keep-akron-beautiful-logo.png.asset.json";
import kabWaiver from "@/assets/keep-akron-beautiful-adult-waiver-2026.docx.asset.json";

const { GOLD, DARK, CARD } = EBN_THEME;
const when = (s: string) => new Date(s).toLocaleString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
const gcal = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export default function EBNEvents() {
  const { id } = useParams();
  const [rows, setRows] = useState<any[] | null>(null);
  useEffect(() => {
    const q = supabase.from("ebn_events").select("*").eq("published", true);
    (id ? q.eq("id", id) : q.order("starts_at", { ascending: true })).then(({ data }) => setRows(data ?? []));
  }, [id]);
  const media = useEbnMedia((rows ?? []).map((r) => r.cover_path));

  if (rows === null) return <EBNShell title="Events"><p>Loading...</p></EBNShell>;

  if (id) {
    const e = rows[0];
    if (!e) return <EBNShell title="Event"><p>Event not found. <Link className="underline" to="/ebn/events">See all events</Link></p></EBNShell>;
    const start = new Date(e.starts_at);
    const end = e.ends_at ? new Date(e.ends_at) : new Date(start.getTime() + 3600000);
    const cal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.title)}&dates=${gcal(start)}/${gcal(end)}&details=${encodeURIComponent(e.description || "")}&location=${encodeURIComponent(e.location || e.online_url || "")}`;
    return (
      <EBNShell title={e.title}>
        <EBNSeo page="events" />
        <Link to="/ebn/events" className="text-sm underline text-emerald-300">All events</Link>
        {e.cover_path && media[e.cover_path] && <img src={media[e.cover_path]} alt={e.title} className="mt-4 max-h-96 w-full rounded-2xl object-cover" />}
        {e.online_url?.endsWith(".mp4") && <video src={e.online_url} controls playsInline preload="metadata" className="mx-auto mt-4 max-h-[70vh] rounded-2xl" />}
        <h1 className="mt-4 text-3xl font-extrabold">{e.title}</h1>
        <p className="mt-1 text-emerald-200">{when(e.starts_at)}</p>
        {e.location && <p className="mt-2 flex items-center gap-2 text-sm"><MapPin className="h-4 w-4" />{e.location}</p>}
        <div className="mt-4 flex flex-wrap gap-3">
          {end > new Date() && <a href={cal} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-md px-4 py-2 font-bold" style={{ backgroundColor: GOLD, color: DARK }}><CalendarPlus className="mr-2 h-4 w-4" />Add to calendar</a>}
          {end > new Date() && <a href={`data:text/calendar;charset=utf-8,${encodeURIComponent(["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Akron-Canton Bobcats//EN","BEGIN:VEVENT",`UID:${e.id}@akroncantonbobcats.com`,`DTSTAMP:${gcal(new Date())}`,`DTSTART:${gcal(start)}`,`DTEND:${gcal(end)}`,`SUMMARY:${e.title}`,`LOCATION:${(e.location || e.online_url || "").replace(/[,;]/g, "\\$&")}`,"END:VEVENT","END:VCALENDAR"].join("\r\n"))}`} download={`${e.title.replace(/[^\w]+/g, "-")}.ics`} className="inline-flex items-center rounded-md border border-emerald-500 px-4 py-2 font-bold"><CalendarPlus className="mr-2 h-4 w-4" />Apple / Outlook</a>}
          {e.online_url && !e.online_url.endsWith(".mp4") && <a href={e.online_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-md border border-emerald-500 px-4 py-2 font-bold"><Video className="mr-2 h-4 w-4" />{end > new Date() ? "Join online" : "Watch the video"}</a>}
          {e.album_id && <Link to={`/ebn/photos/${e.album_id}`} className="inline-flex items-center rounded-md border border-emerald-500 px-4 py-2 font-bold"><Images className="mr-2 h-4 w-4" />See photos</Link>}
        </div>
        {e.description && <p className="mt-6 whitespace-pre-line text-emerald-100">{e.description}</p>}
      </EBNShell>
    );
  }

  const now = Date.now();
  const upcoming = rows.filter((r) => new Date(r.ends_at || r.starts_at).getTime() >= now);
  const past = rows.filter((r) => new Date(r.ends_at || r.starts_at).getTime() < now).reverse();
  const next = upcoming[0];
  const rest = upcoming.slice(1);
  const dateBadge = (s: string) => {
    const d = new Date(s);
    return (
      <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl font-extrabold shadow-lg" style={{ backgroundColor: GOLD, color: DARK }}>
        <span className="text-xs uppercase tracking-widest">{d.toLocaleString("en-US", { month: "short" })}</span>
        <span className="text-2xl leading-none">{d.getDate()}</span>
      </div>
    );
  };
  const Divider = ({ icon: Icon, label, count }: { icon: any; label: string; count: number }) => (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-6 mt-14 flex items-center gap-4">
      <span className="h-px flex-1" style={{ background: `linear-gradient(to right, transparent, ${GOLD})` }} />
      <span className="flex items-center gap-2 rounded-full border-2 px-5 py-2 text-sm font-extrabold uppercase tracking-[0.2em]" style={{ borderColor: GOLD, color: GOLD }}>
        <Icon className="h-4 w-4" />{label}<span className="ml-1 rounded-full px-2 text-xs" style={{ backgroundColor: GOLD, color: DARK }}>{count}</span>
      </span>
      <span className="h-px flex-1" style={{ background: `linear-gradient(to left, transparent, ${GOLD})` }} />
    </motion.div>
  );
  const Card = ({ e, i, faded }: { e: any; i: number; faded?: boolean }) => (
    <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.08 }} whileHover={{ y: -6 }}>
      <Link to={`/ebn/events/${e.id}`} className="group block h-full overflow-hidden rounded-2xl border border-emerald-800 shadow-lg transition-colors hover:border-emerald-400" style={{ backgroundColor: CARD }}>
        <div className="relative h-44 overflow-hidden">
          {e.cover_path && media[e.cover_path]
            ? <img src={media[e.cover_path]} alt={e.title} loading="lazy" className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-110 ${faded ? "opacity-80 group-hover:opacity-100" : ""}`} />
            : <div className="flex h-full items-center justify-center" style={{ background: `linear-gradient(135deg, ${DARK}, ${CARD})` }}><Sparkles className="h-10 w-10" style={{ color: GOLD }} /></div>}
          <div className="absolute left-3 top-3">{dateBadge(e.starts_at)}</div>
          {faded && e.album_id && <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold" style={{ backgroundColor: GOLD, color: DARK }}><Images className="h-3 w-3" />Photos</span>}
        </div>
        <div className="p-5">
          <h3 className="text-lg font-bold leading-snug">{e.title}</h3>
          {e.location && <p className="mt-1 flex items-center gap-1 text-xs text-emerald-300"><MapPin className="h-3 w-3" />{e.location}</p>}
          <p className="mt-3 flex items-center gap-1 text-sm font-bold" style={{ color: GOLD }}>{faded ? "Relive it" : "Details"}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></p>
        </div>
      </Link>
    </motion.div>
  );
  return (
    <EBNShell title="Events">
      <EBNSeo page="events" />
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.3em]" style={{ color: GOLD }}>Akron-Canton Alumni Bulletin</p>
        <h1 className="mt-2 text-4xl font-extrabold md:text-5xl">Where Bobcats Gather</h1>
        <p className="mx-auto mt-3 max-w-xl text-emerald-200">Meetings, service, celebrations and reunions. Show up, give back, and reconnect.</p>
      </motion.div>

      <EBNCalendar events={rows} />

      {next && <NextHero e={next} img={next.cover_path ? media[next.cover_path] : undefined} />}

      <Divider icon={CalendarDays} label="Coming up" count={upcoming.length} />
      {upcoming.length === 0 && <p className="text-center text-emerald-300">No upcoming events posted yet. Check back soon.</p>}
      {rest.length > 0 && <div className="grid gap-6 md:grid-cols-3">{rest.map((e, i) => <Card key={e.id} e={e} i={i} />)}</div>}
      {next && rest.length === 0 && <p className="text-center text-emerald-300">That's the next one. More coming soon.</p>}

      {past.length > 0 && <>
        <Divider icon={History} label="Memories" count={past.length} />
        <div className="grid gap-6 md:grid-cols-3">{past.map((e, i) => <Card key={e.id} e={e} i={i} faded />)}</div>
      </>}

      <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mx-auto mt-14 max-w-3xl text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.3em]" style={{ color: GOLD }}>Homecoming spirit</p>
        <h2 className="mt-2 text-3xl font-extrabold md:text-4xl">The Marching 110, #1 in the nation</h2>
        <p className="mx-auto mt-3 max-w-xl text-emerald-200">USA TODAY Sports voted Ohio University's band the best college marching band in the country.</p>
        <div className="mt-6">
          <YouTubeCard id="6uOJCMDemQ8"
            poster="https://i.ytimg.com/vi/6uOJCMDemQ8/maxresdefault.jpg"
            tag="Homecoming"
            title="Marching 110: #1 in the nation"
            sub="Thank you to every Bobcat who voted." />
        </div>
      </motion.div>

      <KeepAkronBeautiful />

      <Level2Application />

      <motion.section initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
        className="mx-auto mt-14 max-w-3xl rounded-3xl border-2 p-8 text-center" style={{ borderColor: GOLD, backgroundColor: CARD }}>
        <HeartHandshake className="mx-auto h-8 w-8" style={{ color: GOLD }} />
        <h2 className="mt-3 text-2xl font-extrabold md:text-3xl">Want to help at one of these?</h2>
        <p className="mx-auto mt-2 max-w-md text-emerald-200">
          Three service events a year need hands on deck: People Feeding People, Dads of Distinction and Keep Akron Beautiful.
        </p>
        <Link to="/ebn/volunteer" className="mt-5 inline-block rounded-full px-6 py-3 font-extrabold" style={{ backgroundColor: GOLD, color: DARK }}>
          Sign up to volunteer
        </Link>
      </motion.section>
    </EBNShell>
  );
}

const KAB_SITE = "https://www.keepakronbeautiful.org/";

function KeepAkronBeautiful() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="mt-16 overflow-hidden rounded-3xl border-2 p-8 shadow-2xl md:p-10"
      style={{ borderColor: GOLD, backgroundColor: CARD }}
    >
      <div className="grid items-center gap-8 md:grid-cols-[auto_1fr]">
        <div className="mx-auto flex h-40 w-44 items-center justify-center rounded-2xl p-4" style={{ backgroundColor: "#f7f3e8" }}>
          <img src={kabLogo.url} alt="Keep Akron Beautiful" className="max-h-full max-w-full object-contain" />
        </div>
        <div>
          <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.3em]" style={{ color: GOLD }}>
            <HeartHandshake className="h-4 w-4" />Community partner
          </p>
          <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">Keep Akron Beautiful</h2>
          <p className="mt-3 max-w-2xl text-emerald-100">
            Our city litter cleanup partner. Every April, Keep Akron Beautiful runs Clean Up Akron Month as part of
            Keep America Beautiful's Great American Cleanup, handing out bags, gloves and trash pickup to neighbors,
            groups and schools who want a cleaner street, park or schoolyard. Our own Bobcats joined the Ward 9
            cleanup in April 2026, the affiliate's first hands-on service project of the year.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <span
              className="inline-flex items-center rounded-md px-4 py-2 font-bold"
              style={{ backgroundColor: GOLD, color: DARK }}
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />Affiliate signed up for April, date to be announced
            </span>
            <a
              href={kabWaiver.url}
              download="Keep-Akron-Beautiful-Adult-Waiver-2026.docx"
              className="inline-flex items-center rounded-md border-2 px-4 py-2 font-bold"
              style={{ borderColor: GOLD, color: GOLD }}
            >
              <FileDown className="mr-2 h-4 w-4" />Adult waiver form
            </a>
            <Link to="/ebn/volunteer" className="inline-flex items-center rounded-md px-4 py-2 font-bold" style={{ backgroundColor: GOLD, color: DARK }}>
              Volunteer for this
            </Link>
            <a
              href={KAB_SITE}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-md border border-emerald-500 px-4 py-2 font-bold text-emerald-100"
            >
              Keep Akron Beautiful website
            </a>
          </div>
          <p className="mt-4 text-xs text-emerald-300">
            Every adult volunteer signs the waiver before picking up litter. Minors need the minor waiver from Keep Akron Beautiful.
          </p>
        </div>
      </div>
    </motion.section>
  );
}

function NextHero({ e, img }: { e: any; img?: string }) {
  const [t, setT] = useState(Date.now());
  useEffect(() => { const h = setInterval(() => setT(Date.now()), 1000); return () => clearInterval(h); }, []);
  const ms = Math.max(0, new Date(e.starts_at).getTime() - t);
  const parts = [["Days", Math.floor(ms / 86400000)], ["Hrs", Math.floor(ms / 3600000) % 24], ["Min", Math.floor(ms / 60000) % 60], ["Sec", Math.floor(ms / 1000) % 60]] as const;
  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 }}>
      <Link to={`/ebn/events/${e.id}`} className="group relative mt-10 block overflow-hidden rounded-3xl border-2 shadow-2xl" style={{ borderColor: GOLD, backgroundColor: CARD }}>
        {img && <img src={img} alt={e.title} className="absolute inset-0 h-full w-full object-cover opacity-40 transition-transform duration-700 group-hover:scale-105" />}
        <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${DARK} 20%, transparent)` }} />
        <div className="relative grid gap-6 p-8 md:grid-cols-[1.4fr_1fr] md:p-10">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-widest" style={{ backgroundColor: GOLD, color: DARK }}>
              <span className="h-2 w-2 animate-pulse rounded-full" style={{ backgroundColor: DARK }} />Next up
            </span>
            <h2 className="mt-4 text-3xl font-extrabold md:text-4xl">{e.title}</h2>
            <p className="mt-2 text-emerald-200">{when(e.starts_at)}</p>
            {e.location && <p className="mt-1 flex items-center gap-2 text-sm"><MapPin className="h-4 w-4" />{e.location}</p>}
            <p className="mt-5 inline-flex items-center gap-2 font-bold" style={{ color: GOLD }}>See details and RSVP<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></p>
          </div>
          <div className="grid grid-cols-4 gap-2 self-center">
            {parts.map(([l, v]) => (
              <div key={l} className="rounded-xl border border-emerald-700 py-3 text-center backdrop-blur" style={{ backgroundColor: `${DARK}cc` }}>
                <div className="text-3xl font-extrabold tabular-nums" style={{ color: GOLD }}>{String(v).padStart(2, "0")}</div>
                <div className="text-[10px] uppercase tracking-widest text-emerald-300">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

/** Committee only: the same shared OUAA Level 2 application that sits on the T-BAR page. */
function Level2Application() {
  const { rank } = useEbnMember();
  const [open, setOpen] = useState(false);
  if (rank < 3) return null;
  return (
    <section id="level2" className="mx-auto mt-14 max-w-3xl scroll-mt-24 rounded-3xl border border-emerald-800 p-6" style={{ backgroundColor: CARD }}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="w-full text-left">
        <p className="text-xs font-extrabold uppercase tracking-[0.3em]" style={{ color: GOLD }}>Committee only</p>
        <h2 className="mt-1 text-2xl font-extrabold">OUAA Level 2 Event Support Application</h2>
        <p className="mt-1 text-sm text-emerald-200">The Ohio University Alumni Association form for T-BAR 2028. This is the same shared copy as the T-BAR page. {open ? "Tap to close." : "Tap to open."}</p>
      </button>
      {open && <>
        <a href="https://www.ohio.edu/alumni/volunteers/forms/sponsored-event-support-application" target="_blank" rel="noreferrer" className="mt-4 inline-block rounded-md px-4 py-2 font-bold" style={{ backgroundColor: GOLD, color: DARK }}>
          OUAA Level 2 Event Support Application (Ohio University)
        </a>
        <TbarLevel2Form />
      </>}
    </section>
  );
}
