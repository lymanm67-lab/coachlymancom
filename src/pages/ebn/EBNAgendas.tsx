import EBNSeo from "@/components/ebn/EBNSeo";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import EBNShell from "@/components/ebn/EBNShell";
import { EBN_LINKS, EBN_THEME } from "@/lib/ebnLinks";
import { Video, CalendarPlus, ArrowRight, Search, ChevronDown, Clapperboard, Play } from "lucide-react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { Clock, ExternalLink, Printer, Download } from "lucide-react";
import { downloadEbnSummaryPdf, hasSummary } from "@/lib/ebnSummaryPdf";
import { useEbnPrintMode } from "@/lib/ebnPrint";
import YouTubeCard from "@/components/ebn/YouTubeCard";
import { Button } from "@/components/ui/button";
import ebnLogo from "@/assets/ebn-logo-hd.png";
import meetingCoverAsset from "@/assets/ebn-meeting-cover-cutler-hall-table.jpg.asset.json";
import october from "@/assets/ebn-october-IMG_6450-tight.jpg.asset.json";
import oct2 from "@/assets/ebn-october-IMG_9054-tight.jpg.asset.json";
import mixer2 from "@/assets/ebn-mixer-2.jpg.asset.json";
import mixer3 from "@/assets/ebn-mixer-3.jpg.asset.json";
import dc1 from "@/assets/ebn-dc-1.jpg.asset.json";
import dads3 from "@/assets/ebn-dads-3.jpg.asset.json";
import cleanup from "@/assets/ebn-cleanup-1.jpg.asset.json";
import members1 from "@/assets/ebn-spot/ebn_members.jpg.asset.json";
import members2 from "@/assets/ebn-spot/ebn_website_members.jpg.asset.json";
import ouBobcat from "@/assets/ebn-spot/ou_bobcat.jpg.asset.json";
import block5 from "@/assets/ebn-spot/welcome_week_5_bobcat_block_party_2025.jpg.asset.json";
import greekLife from "@/assets/ebn-spot/ohio_black_alumni_weekend_class_photo_greek_life.webp.asset.json";
import hubA from "@/assets/ebn-docs/hub_photo_a.jpg.asset.json";
import hubB from "@/assets/ebn-docs/hub_photo_b.jpg.asset.json";
import urbanScholar from "@/assets/ebn-urban-scholar-teaylis-jackson.jpg.asset.json";
import foodDrive from "@/assets/ebn-people-feeding-people.jpg";

const { GOLD, DARK, CARD } = EBN_THEME;
type Item = { time?: string; title?: string; body?: string; url?: string; urlLabel?: string; image?: string };

const fmt = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

export default function EBNAgendas() {
  const { id } = useParams();
  const [rows, setRows] = useState<any[] | null>(null);

  useEffect(() => {
    supabase.from("ebn_agendas").select("*").eq("published", true).order("meeting_date", { ascending: false })
      .then(({ data }) => setRows(id ? (data ?? []).filter((r) => r.id === id || agendaSlug(r) === id) : data ?? []));
  }, [id]);

  if (rows === null) return <EBNShell title="Agendas"><p>Loading...</p></EBNShell>;

  if (id) {
    const a = rows[0];
    if (!a) return <EBNShell title="Agenda"><p>Agenda not found. <Link className="underline" to="/ebn/agendas">See all agendas</Link></p></EBNShell>;
    return <AgendaDetail a={a} />;
  }

  return <AgendaList rows={rows} />;
}

/** Short, readable address for an agenda, e.g. t-bar-planning-interest-meeting-2026-12-01. Old id links still work. */
export const agendaSlug = (a: { title: string; meeting_date: string }) =>
  `${String(a.title).toLowerCase().replace(/akron\/canton ebn ?/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${a.meeting_date}`;

const today = () => new Date(new Date().toDateString());
const dateOf = (d: string) => new Date(d + "T12:00:00");

function calLink(a: any) {
  const d = a.meeting_date.replace(/-/g, "");
  return "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(a.title)}&dates=${d}T190000/${d}T200000&ctz=America/New_York` +
    `&details=${encodeURIComponent(`Join Zoom: ${a.zoom_url || EBN_LINKS.zoom}`)}&location=${encodeURIComponent(a.zoom_url || EBN_LINKS.zoom)}`;
}

const ytIdOf = (u: string) => {
  const m = String(u || "").match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : null;
};
const isClip = (u: string) => /\.(mp4|webm|mov|m4v)(\?|$)/i.test(String(u || ""));
const heroFor = (a: any) =>
  /t-?bar/i.test(a.title) ? greekLife.url : /executive/i.test(a.title) ? hubA.url : october.url;

/** Player for a meeting recording: YouTube embed, hosted video file, or a plain link. */
function RecordingPlayer({ a }: { a: any }) {
  const [playing, setPlaying] = useState(false);
  const u = String(a.recording_url || "");
  useEffect(() => setPlaying(false), [u]);
  const y = ytIdOf(u);
  const zoomRecording = /^https:\/\/[a-z0-9.-]+\.zoom\.us\/rec\/(?:share|play)\//i.test(u);
  const title = a.recording_title || a.title;
  const passcode = String(a.recording_passcode || "");
  const [copied, setCopied] = useState(false);
  return (
    <div>
    <div className="relative rounded-3xl p-[3px]" style={{ background: `linear-gradient(135deg, ${GOLD}, ${EBN_THEME.GREEN} 50%, ${GOLD})` }}>
      <div className="relative w-full overflow-hidden rounded-[calc(1.5rem-3px)] bg-background">
        {!playing ? (
          <div className="text-center">
            <img src={meetingCoverAsset.url} alt="Cutler Hall on Ohio University's Athens campus with a meeting table and open laptop in front" width={1920} height={1088} loading="lazy" className="aspect-video w-full object-contain"
              onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = ebnLogo; }} />
            <div className="flex flex-col items-center gap-3 p-5 md:p-6">
            <p className="text-xl font-extrabold text-foreground md:text-3xl">{title}</p>
            <p className="text-sm text-foreground">{fmt(a.meeting_date)}</p>
            <Button onClick={() => {
              // Zoom's passcode screen fails inside an embedded frame (browsers block its sign-in cookie), so open Zoom in its own tab.
              if (zoomRecording && passcode) { navigator.clipboard?.writeText(passcode).catch(() => {}); window.open(u, "_blank", "noopener,noreferrer"); }
              else setPlaying(true);
            }} className="gap-2" aria-label={`Play ${title}`}>
              <Play className="h-5 w-5" />Play meeting
            </Button>
            </div>
          </div>
        ) : y ? (
          <iframe className="aspect-video w-full" src={`https://www.youtube-nocookie.com/embed/${y}?rel=0&modestbranding=1&playsinline=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen />
        ) : zoomRecording ? (
          <iframe className="aspect-video w-full" src={u} title={title}
            allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
        ) : isClip(u) ? (
          <video className="aspect-video w-full" src={u} controls autoPlay playsInline poster={heroFor(a)} />
        ) : (
          <div className="relative flex aspect-video flex-col items-center justify-center gap-4 p-8 text-center">
            <img src={heroFor(a)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-30" />
            <p className="relative text-lg font-extrabold md:text-2xl">{title}</p>
            <a href={u} target="_blank" rel="noopener noreferrer"
              className="relative inline-flex items-center rounded-full px-5 py-2.5 font-bold transition hover:scale-105" style={{ backgroundColor: GOLD, color: DARK }}>
              <Play className="mr-2 h-4 w-4" />Watch recording
            </a>
          </div>
        )}
      </div>
    </div>
    {passcode && (
      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-3" style={{ borderColor: GOLD, backgroundColor: CARD }}>
        <span className="text-sm font-bold" style={{ color: GOLD }}>Recording passcode</span>
        <code className="rounded-md bg-black/30 px-3 py-1 font-mono text-lg font-extrabold tracking-wider text-emerald-50">{passcode}</code>
        <button type="button" className="ebn-no-print rounded-full border border-emerald-600 px-3 py-1 text-xs font-bold text-emerald-100 hover:bg-emerald-900/40"
          onClick={() => navigator.clipboard?.writeText(passcode).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })}>
          {copied ? "Copied" : "Copy passcode"}
        </button>
        <span className="text-xs text-emerald-200">Press Play and Zoom opens in a new tab. Paste this passcode there; it is copied for you.</span>
      </div>
    )}
    </div>
  );
}

/** Meeting notes: every recorded meeting that also has summary notes, newest first and open. */
function MeetingNotes({ recs }: { recs: any[] }) {
  const notes = recs.filter(hasSummary);
  const printing = useEbnPrintMode();
  const [open, setOpen] = useState<Record<string, boolean>>({});
  if (!notes.length) return null;
  return (
    <section id="meeting-notes" className="mt-8 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h3 className="text-xl font-extrabold">Meeting notes</h3>
        <span className="text-xs font-bold text-emerald-200">{notes.length} {notes.length === 1 ? "meeting" : "meetings"} with notes</span>
      </div>
      <div className="mt-3 space-y-3">
        {notes.map((n, i) => {
          const isOpen = printing || (open[n.id] ?? i === 0);
          return (
            <div key={n.id} className="rounded-2xl border p-4 md:p-5" style={{ borderColor: i === 0 ? GOLD : "rgba(6,110,82,.65)", backgroundColor: CARD }}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button type="button" onClick={() => setOpen((o) => ({ ...o, [n.id]: !isOpen }))} aria-expanded={isOpen}
                  className="flex min-w-0 items-center gap-2 text-left">
                  <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} style={{ color: GOLD }} />
                  <span className="min-w-0">
                    <span className="block text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>{fmt(n.meeting_date)}</span>
                    <span className="block font-extrabold">{n.recording_title || n.title}</span>
                  </span>
                </button>
                <button type="button" onClick={() => downloadEbnSummaryPdf(n)}
                  className="ebn-no-print inline-flex items-center rounded-full border px-4 py-1.5 text-sm font-bold transition hover:scale-105" style={{ borderColor: GOLD, color: GOLD }}>
                  <Download className="mr-1.5 h-4 w-4" />Download notes (PDF)
                </button>
              </div>
              {isOpen && <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-emerald-100">{n.notes}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** "Watch previous meetings" library shown on the Agendas page. */
function Recordings({ rows }: { rows: any[] }) {
  const recs = rows.filter((a) => a.recording_url).sort((a, b) => b.meeting_date.localeCompare(a.meeting_date));
  const a = recs[0];
  // Menu links and quick buttons ("Replay Room", "Meeting notes") land here once meetings have loaded.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (["replay-room", "meeting-notes", "recording-library"].includes(id) && rows.length)
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
  }, [rows.length]);

  return (
    <motion.section id="replay-room" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6 }} className="mt-12 scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>Missed one? Catch up</p>
          <h2 className="mt-2 text-3xl font-extrabold md:text-4xl">Replay Room</h2>
          <p className="mt-1 text-emerald-200">Past meeting recordings and minutes, newest first. Download any meeting summary as a PDF.</p>
        </div>
        {recs.length > 0 && <span className="rounded-full border border-emerald-800 px-3 py-1 text-xs font-bold text-emerald-200">{recs.length} recorded</span>}
      </div>

      {recs.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-dashed border-emerald-700 p-8 text-center md:p-12" style={{ backgroundColor: CARD }}>
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: `${GOLD}26` }}>
            <Clapperboard className="h-7 w-7" style={{ color: GOLD }} />
          </span>
          <h3 className="mt-4 text-xl font-extrabold">Recordings land here the day after each meeting</h3>
          <p className="mx-auto mt-2 max-w-xl text-emerald-200">
            Every Akron-Canton meeting is recorded and posted here so members who missed it, or want to watch it again,
            can catch up in a few minutes.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href={EBN_LINKS.zoom} target="_blank" rel="noopener noreferrer"
              className="rounded-full px-5 py-2.5 font-bold transition hover:scale-105" style={{ backgroundColor: GOLD, color: DARK }}>Join the next meeting</a>
            <Link to="/ebn/agendas" className="rounded-full border border-white/30 px-5 py-2.5 font-bold transition hover:bg-white/10">See upcoming agendas</Link>
          </div>
          <div className="mx-auto mt-8 max-w-3xl">
            <YouTubeCard id="6w32U2nSgv4" poster={members2.url} tag="New here?"
              title="Welcome and hub tour" sub="See how the Akron-Canton Bobcat Hub works in two minutes" />
          </div>
        </div>
      ) : (
        <>
          <h3 className="mb-4 mt-6 text-xl font-extrabold">Latest meeting</h3>
          <RecordingPlayer a={a} />
          {hasSummary(a) && (
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <button type="button" onClick={() => downloadEbnSummaryPdf(a)}
                className="inline-flex items-center rounded-full px-5 py-2.5 font-bold transition hover:scale-105" style={{ backgroundColor: GOLD, color: DARK }}>
                <Download className="mr-2 h-5 w-5" />Download meeting summary (PDF)
              </button>
              <Link to={`/ebn/agendas/${agendaSlug(a)}`} className="inline-flex items-center gap-2 font-bold text-primary underline underline-offset-4">
                Read meeting summary, highlights and key takeaways <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
          <MeetingNotes recs={recs} />
          <h3 id="recording-library" className="mt-8 text-xl font-extrabold">Meeting recording library</h3>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {recs.map((r, i) => {
              const y = ytIdOf(r.recording_url);
              const poster = y ? `https://i.ytimg.com/vi/${y}/hqdefault.jpg` : meetingCoverAsset.url;
              const on = i === 0;
              return (
                <div key={r.id}
                  className={`group rounded-2xl border p-3 transition hover:-translate-y-0.5 ${on ? "" : "hover:border-emerald-500"}`}
                  style={{ borderColor: on ? GOLD : "rgba(6,110,82,.65)", backgroundColor: CARD }}>
                  <Link to={`/ebn/agendas/${agendaSlug(r)}`} className="flex items-center gap-3 text-left">
                    <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-black">
                      <img src={poster} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      <span className="absolute inset-0 flex items-center justify-center bg-black/35">
                        <Play className="h-5 w-5 text-white transition group-hover:scale-125" />
                      </span>
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-extrabold">{r.recording_title || r.title}</span>
                      <span className="block text-xs text-emerald-300">{fmt(r.meeting_date)}</span>
                      <span className="mt-1 block text-xs font-bold">{on ? "Latest recording" : "Archived recording"}</span>
                    </span>
                  </Link>
                  {hasSummary(r) && (
                    <button type="button" onClick={() => downloadEbnSummaryPdf(r)}
                      className="mt-3 inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-bold transition hover:scale-105" style={{ borderColor: GOLD, color: GOLD }}>
                      <Download className="mr-1.5 h-3.5 w-3.5" />Summary (PDF)
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Campus photo: Cutler Hall, Ohio University, Athens, by Gkuriger via Wikimedia Commons (CC BY 4.0). The meeting table and laptop in front were added digitally.</p>
        </>
      )}
    </motion.section>
  );
}


function AgendaList({ rows }: { rows: any[] }) {
  const [filter, setFilter] = useState<"upcoming" | "past" | "all">("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const t0 = today();
  const jump = (to: string) => document.getElementById(to)?.scrollIntoView({ behavior: "smooth", block: "start" });
  // "Meeting notes" only gets a button when a recording actually has notes posted.
  const latestRec = rows.filter((r) => r.recording_url).sort((x, y) => y.meeting_date.localeCompare(x.meeting_date))[0];
  const jumps: [string, string][] = [["Replay Room", "replay-room"], ["Upcoming meetings", "agenda-list"]];
  if (hasSummary(latestRec)) jumps.splice(1, 0, ["Meeting notes", "meeting-notes"]);
  const upcoming = [...rows].filter((a) => dateOf(a.meeting_date) >= t0).sort((a, b) => a.meeting_date.localeCompare(b.meeting_date));
  const next = upcoming[0] || null;
  const shown = rows.filter((a) => {
    const up = dateOf(a.meeting_date) >= t0;
    if (filter === "upcoming" && !up) return false;
    if (filter === "past" && up) return false;
    const hay = (a.title + " " + (a.theme || "") + " " + JSON.stringify(a.items || [])).toLowerCase();
    return hay.includes(q.toLowerCase());
  });

  return (
    <EBNShell title="Agendas">
      <EBNSeo page="agendas" />
      <motion.section initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
        className="relative overflow-hidden rounded-3xl p-8 md:p-12"
        style={{ background: `linear-gradient(135deg, ${EBN_THEME.GREEN}, ${DARK})` }}>
        <motion.div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl opacity-40"
          style={{ backgroundColor: GOLD }} animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 6, repeat: Infinity }} />
        <p className="relative text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>Every 2nd Wednesday, 7 PM Eastern</p>
        <h1 className="relative mt-3 text-4xl font-extrabold md:text-6xl">Meeting agendas</h1>
        {next ? (
          <div className="relative mt-8">
            <p className="text-emerald-100">Next up: <span className="font-bold">{next.title}</span>, {fmt(next.meeting_date)}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={next.zoom_url || EBN_LINKS.zoom} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center rounded-full px-5 py-2.5 font-bold transition hover:scale-105" style={{ backgroundColor: GOLD, color: DARK }}>
                <Video className="mr-2 h-5 w-5" />Join on Zoom
              </a>
              <a href={calLink(next)} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center rounded-full border border-white/30 px-5 py-2.5 font-bold transition hover:bg-white/10">
                <CalendarPlus className="mr-2 h-5 w-5" />Add to calendar
              </a>
              <Link to={`/ebn/agendas/${agendaSlug(next)}`} className="inline-flex items-center rounded-full border border-white/30 px-5 py-2.5 font-bold transition hover:bg-white/10">
                Full agenda<ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : <p className="relative mt-4 text-emerald-100">The next agenda will be posted soon.</p>}
      </motion.section>

      <nav aria-label="Jump to a part of this page" className="mt-4 flex flex-wrap gap-2">
        {jumps.map(([label, to]) => (
          <button key={to} type="button" onClick={() => jump(to)}
            className="rounded-full border border-emerald-600 px-4 py-1.5 text-sm font-semibold transition-colors hover:bg-emerald-900/40">
            {label}
          </button>
        ))}
      </nav>

      <div id="agenda-list" className="mt-10 flex scroll-mt-24 flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-2">
          {(["all", "upcoming", "past"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className="rounded-full px-4 py-1.5 text-sm font-bold capitalize transition"
              style={filter === f ? { backgroundColor: GOLD, color: DARK } : { border: "1px solid rgba(255,255,255,.2)" }}>{f}</button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-emerald-300" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search agendas or topics"
            className="w-full rounded-full border border-emerald-800 bg-transparent py-2 pl-9 pr-4 text-sm outline-none focus:border-emerald-400 md:w-72" />
        </div>
      </div>

      {shown.length === 0 && <p className="mt-8 text-emerald-300">No agendas match.</p>}
      <ol className="relative mt-8 space-y-5 border-l-2 pl-6" style={{ borderColor: `${GOLD}55` }}>
        {shown.map((a, i) => {
          const items = (a.items as Item[]) || [];
          const up = dateOf(a.meeting_date) >= t0;
          const d = dateOf(a.meeting_date);
          const isOpen = open === a.id;
          return (
            <motion.li key={a.id} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              transition={{ delay: i * 0.06 }} className="relative">
              <span className="absolute -left-[33px] top-6 h-4 w-4 rounded-full ring-4"
                style={{ backgroundColor: up ? GOLD : "#4b6b5c", ["--tw-ring-color" as any]: DARK }} />
              <div className="group rounded-2xl border border-emerald-800 p-5 transition hover:-translate-y-0.5 hover:border-emerald-500 hover:shadow-2xl" style={{ backgroundColor: CARD }}>
                <div className="flex items-start gap-4">
                  <div className="w-16 shrink-0 rounded-xl py-2 text-center" style={{ backgroundColor: up ? GOLD : "rgba(255,255,255,.08)", color: up ? DARK : undefined }}>
                    <div className="text-[10px] font-bold uppercase">{d.toLocaleDateString("en-US", { month: "short" })}</div>
                    <div className="text-2xl font-extrabold leading-none">{d.getDate()}</div>
                    <div className="text-[10px]">{d.getFullYear()}</div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                        style={up ? { backgroundColor: `${GOLD}33`, color: GOLD } : { backgroundColor: "rgba(255,255,255,.08)" }}>{up ? "Upcoming" : "Past"}</span>
                      {items.filter((x) => x.time).length > 0 && <span className="text-xs text-emerald-300">{items.filter((x) => x.time).length} agenda items</span>}
                    </div>
                    <h2 className="mt-1 text-xl font-extrabold">{a.title}</h2>
                    {a.theme && <p className="text-sm text-emerald-200">{a.theme}</p>}
                    <div className="mt-3 flex flex-wrap gap-2 text-sm">
                      <button onClick={() => setOpen(isOpen ? null : a.id)} className="inline-flex items-center font-bold" style={{ color: GOLD }}>
                        {isOpen ? "Hide preview" : "Quick preview"}<ChevronDown className={`ml-1 h-4 w-4 transition ${isOpen ? "rotate-180" : ""}`} />
                      </button>
                      <Link to={`/ebn/agendas/${agendaSlug(a)}`} className="ml-auto inline-flex items-center font-bold underline-offset-4 hover:underline">
                        Open agenda<ArrowRight className="ml-1 h-4 w-4 transition group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </div>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      className="mt-4 overflow-hidden border-t border-emerald-800 pt-3">
                      {items.filter((x) => x.title).map((it, k) => (
                        <li key={k} className="flex gap-3 py-1.5 text-sm">
                          <span className="w-24 shrink-0 font-bold tabular-nums" style={{ color: GOLD }}>{it.time || ""}</span>
                          <span>{it.title}</span>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            </motion.li>
          );
        })}
      </ol>

      <Recordings rows={rows} />
    </EBNShell>
  );
}

const RULES: [RegExp, string][] = [
  [/food|feeding|thanksgiving|holiday/i, foodDrive],
  [/scholar|student/i, urbanScholar.url],
  [/t-?bar|reunion|tailgate/i, greekLife.url],
  [/website|hub/i, members2.url],
  [/dues|membership|joinit|bobcat network/i, members1.url],
  [/conference|washington|dc|bus/i, dc1.url],
  [/dads|distinction/i, dads3.url],
  [/beautif|clean/i, cleanup.url],
  [/president|report|alumni association/i, october.url],
  [/welcome|introduc|call to order/i, block5.url],
  [/jewelry|fundrais/i, ouBobcat.url],
];
const FALLBACK = [mixer2.url, oct2.url, mixer3.url, hubA.url, hubB.url];
function imgFor(it: Item, i: number) {
  if (it.image) return it.image;
  const t = `${it.title} ${it.body}`;
  return RULES.find(([r]) => r.test(t))?.[1] ?? FALLBACK[i % FALLBACK.length];
}

function AgendaDetail({ a }: { a: any }) {
  const items = ((a.items as Item[]) || []).filter((x) => x.title);
  const timed = items.filter((x) => x.time);
  const links = items.filter((x) => !x.time && x.url);
  const hero = /t-?bar/i.test(a.title) ? greekLife.url : /executive/i.test(a.title) ? hubA.url : october.url;
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 500], [0, 120]);
  const up = new Date(a.meeting_date + "T23:59:00") >= new Date();
  return (
    <EBNShell title={a.title}>
      <EBNSeo page="agendas" />
      <style>{`@media print{@page{margin:0.6in}body *{visibility:hidden!important}#ebn-print,#ebn-print *{visibility:visible!important}#ebn-print{display:block!important;position:absolute;left:0;top:0;width:100%}}`}</style>
      <div id="ebn-print" style={{ display: "none", color: "#000", background: "#fff", fontFamily: "Georgia, serif", fontSize: "12pt" }}>
        <p style={{ fontSize: "10pt", letterSpacing: 2, textTransform: "uppercase", margin: 0 }}>Akron Canton EBN Affiliate &bull; Ebony Bobcat Network</p>
        <h1 style={{ fontSize: "20pt", margin: "6px 0" }}>{a.title}</h1>
        <p style={{ margin: 0 }}>{fmt(a.meeting_date)} &bull; {a.start_time} to {a.end_time} Eastern</p>
        <p style={{ margin: "4px 0 12px" }}>Zoom: {a.zoom_url || EBN_LINKS.zoom}</p>
        <table style={{ width: "100%", borderCollapse: "collapse" }}><tbody>
          {timed.map((it, i) => (
            <tr key={i} style={{ borderTop: "1px solid #999", verticalAlign: "top", breakInside: "avoid" }}>
              <td style={{ width: "1in", padding: "8px 0", fontWeight: 700 }}>{it.time}</td>
              <td style={{ padding: "8px 0" }}><strong>{it.title}</strong>{it.body && <div style={{ whiteSpace: "pre-line", fontSize: "11pt", marginTop: 2 }}>{it.body}</div>}{it.url && <div style={{ fontSize: "9pt" }}>{it.url}</div>}</td>
            </tr>
          ))}
        </tbody></table>
        {a.notes && <p style={{ whiteSpace: "pre-line", marginTop: 12 }}>{a.notes}</p>}
        <p style={{ marginTop: 16, fontSize: "10pt", borderTop: "1px solid #999", paddingTop: 8 }}>Pay dues: {EBN_LINKS.dues}<br />Join our OU Bobcat Network group: {EBN_LINKS.bobcatNetwork}<br />akroncantonbobcats.com &bull; Questions: ebnakroncanton@gmail.com</p>
      </div>
      <Link to="/ebn/agendas" className="text-sm font-bold underline-offset-4 hover:underline" style={{ color: GOLD }}>&larr; All agendas</Link>
      <section className="relative mt-4 overflow-hidden rounded-3xl">
        <motion.img src={hero} alt={`${a.title} photo`} style={{ y }} className="absolute inset-0 h-[130%] w-full object-cover" />
        <div className="absolute inset-0" style={{ background: `linear-gradient(to top, ${DARK} 5%, ${DARK}cc 45%, ${DARK}55)` }} />
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="relative px-6 pb-10 pt-40 md:px-12 md:pt-56">
          <span className="rounded-full px-3 py-1 text-xs font-bold uppercase tracking-widest" style={{ backgroundColor: up ? GOLD : "rgba(255,255,255,.15)", color: up ? DARK : undefined }}>{up ? "Upcoming meeting" : "Past meeting"}</span>
          <h1 className="mt-4 text-4xl font-extrabold md:text-6xl" style={{ textShadow: "0 4px 20px rgba(0,0,0,.6)" }}>{a.title}</h1>
          <p className="mt-2 text-lg text-emerald-100">{fmt(a.meeting_date)} &bull; {a.start_time} to {a.end_time} Eastern</p>
          {a.theme && <p className="mt-2 max-w-2xl font-semibold" style={{ color: GOLD }}>{a.theme}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={a.zoom_url || EBN_LINKS.zoom} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-full px-5 py-2.5 font-bold transition hover:scale-105" style={{ backgroundColor: GOLD, color: DARK }}>
              <Video className="mr-2 h-5 w-5" />Join on Zoom
            </a>
            <a href={calLink(a)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-full border border-white/30 bg-black/20 px-5 py-2.5 font-bold backdrop-blur transition hover:bg-white/10">
              <CalendarPlus className="mr-2 h-5 w-5" />Add to calendar
            </a>
            <button type="button" onClick={() => window.print()} className="inline-flex items-center rounded-full border border-white/30 bg-black/20 px-5 py-2.5 font-bold backdrop-blur transition hover:bg-white/10">
              <Printer className="mr-2 h-5 w-5" />Print agenda
            </button>
          </div>
          {timed.length > 0 && (
            <div className="mt-8 flex gap-1 overflow-hidden rounded-full">
              {timed.map((it, i) => (
                <a key={i} href={`#item-${i}`} title={it.title} className="h-2 flex-1 transition hover:scale-y-150" style={{ backgroundColor: i % 2 ? GOLD : EBN_THEME.GREEN }} />
              ))}
            </div>
          )}
        </motion.div>
      </section>

      <ol className="mt-12 space-y-8">
        {timed.map((it, i) => (
          <motion.li id={`item-${i}`} key={i} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6 }}
            className={`group grid scroll-mt-24 overflow-hidden rounded-3xl border border-emerald-800 md:grid-cols-5 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`} style={{ backgroundColor: CARD }}>
            <div className="relative h-56 overflow-hidden md:col-span-2 md:h-auto">
              <img src={imgFor(it, i)} alt={it.title} loading="lazy" className={`h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-110 ${it.image ? "object-[50%_20%]" : ""}`} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <span className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-lg font-extrabold shadow-lg" style={{ backgroundColor: GOLD, color: DARK }}>{i + 1}</span>
            </div>
            <div className="p-6 md:col-span-3 md:p-8">
              <span className="inline-flex items-center rounded-full px-3 py-1 text-xs font-bold" style={{ backgroundColor: `${GOLD}26`, color: GOLD }}><Clock className="mr-1 h-3.5 w-3.5" />{it.time}</span>
              <h3 className="mt-3 text-2xl font-extrabold">{it.title}</h3>
              {it.body && <p className="mt-2 whitespace-pre-line leading-relaxed text-emerald-100">{it.body}</p>}
              {it.url && (
                <a href={it.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center rounded-full px-4 py-2 text-sm font-bold transition hover:scale-105" style={{ backgroundColor: GOLD, color: DARK }}>
                  {it.urlLabel || "Open link"}<ExternalLink className="ml-2 h-4 w-4" />
                </a>
              )}
            </div>
          </motion.li>
        ))}
      </ol>

      {links.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-3">
          {links.map((it, i) => (
            <a key={i} href={it.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-full border px-5 py-2.5 font-bold transition hover:bg-white/10" style={{ borderColor: GOLD, color: GOLD }}>
              {it.urlLabel || it.title}<ExternalLink className="ml-2 h-4 w-4" />
            </a>
          ))}
        </div>
      )}
      {a.notes && <p className="mt-8 whitespace-pre-line text-emerald-100">{a.notes}</p>}

      {a.recording_url && (
        <motion.section initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }} className="mt-12">
          <p className="text-xs font-bold uppercase tracking-[0.3em]" style={{ color: GOLD }}>Missed it? Watch it back</p>
          <h2 className="mt-2 text-2xl font-extrabold md:text-3xl">Meeting recording</h2>
          <p className="mt-1 text-emerald-200">{fmt(a.meeting_date)} &bull; {a.recording_title || a.title}</p>
          <div className="mt-5"><RecordingPlayer a={a} /></div>
        </motion.section>
      )}

      <motion.div initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
        className="mt-12 rounded-3xl p-8 text-center" style={{ background: `linear-gradient(135deg, ${EBN_THEME.GREEN}, ${DARK})` }}>
        <h2 className="text-2xl font-extrabold">Be part of it</h2>
        <p className="mt-1 text-emerald-100">Stay in good standing and connect with Akron-Canton Bobcats.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <a href={EBN_LINKS.dues} target="_blank" rel="noopener noreferrer" className="rounded-full px-5 py-2.5 font-bold transition hover:scale-105" style={{ backgroundColor: GOLD, color: DARK }}>Pay dues on Joinit</a>
          <a href={EBN_LINKS.bobcatNetwork} target="_blank" rel="noopener noreferrer" className="rounded-full border border-white/30 px-5 py-2.5 font-bold transition hover:bg-white/10">Join our OU Bobcat Network group</a>
        </div>
      </motion.div>
    </EBNShell>
  );
}
