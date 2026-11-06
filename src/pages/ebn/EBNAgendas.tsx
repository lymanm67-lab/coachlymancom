import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import EBNShell from "@/components/ebn/EBNShell";
import { EBN_LINKS, EBN_THEME } from "@/lib/ebnLinks";
import { Video, CalendarPlus, ArrowRight, Search, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const { GOLD, DARK, CARD } = EBN_THEME;
type Item = { time?: string; title?: string; body?: string; url?: string; urlLabel?: string };

const fmt = (d: string) => new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

export default function EBNAgendas() {
  const { id } = useParams();
  const [rows, setRows] = useState<any[] | null>(null);

  useEffect(() => {
    const q = supabase.from("ebn_agendas").select("*").eq("published", true);
    (id ? q.eq("id", id) : q.order("meeting_date", { ascending: false })).then(({ data }) => setRows(data ?? []));
  }, [id]);

  if (rows === null) return <EBNShell title="Agendas"><p>Loading...</p></EBNShell>;

  if (id) {
    const a = rows[0];
    if (!a) return <EBNShell title="Agenda"><p>Agenda not found. <Link className="underline" to="/ebn/agendas">See all agendas</Link></p></EBNShell>;
    const items = (a.items as Item[]) || [];
    return (
      <EBNShell title={a.title}>
        <Link to="/ebn/agendas" className="text-sm underline text-emerald-300">All agendas</Link>
        <h1 className="mt-2 text-3xl font-extrabold">{a.title}</h1>
        <p className="mt-1 text-emerald-200">{fmt(a.meeting_date)}, {a.start_time} to {a.end_time} Eastern</p>
        {a.theme && <p className="mt-1 text-sm" style={{ color: GOLD }}>{a.theme}</p>}
        <a href={a.zoom_url || EBN_LINKS.zoom} target="_blank" rel="noopener noreferrer"
          className="mt-4 inline-flex items-center rounded-md px-4 py-2 font-bold" style={{ backgroundColor: GOLD, color: DARK }}>
          <Video className="mr-2 h-5 w-5" />Join on Zoom
        </a>
        <ol className="mt-6 space-y-3">
          {items.map((it, i) => (
            <li key={i} className="rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: CARD }}>
              {it.time && <span className="rounded-full px-3 py-0.5 text-xs font-bold" style={{ backgroundColor: GOLD, color: DARK }}>{it.time}</span>}
              <h3 className="mt-2 font-bold">{it.title}</h3>
              {it.body && <p className="mt-1 text-sm text-emerald-100 whitespace-pre-line">{it.body}</p>}
              {it.url && (
                <a className="mt-2 inline-block text-sm font-bold underline" style={{ color: GOLD }}
                  href={it.url} target="_blank" rel="noopener noreferrer">
                  {it.urlLabel || it.url}
                </a>
              )}
            </li>
          ))}
        </ol>
        {a.notes && <p className="mt-6 whitespace-pre-line text-emerald-100">{a.notes}</p>}
        <div className="mt-8 rounded-xl p-5" style={{ backgroundColor: EBN_THEME.GREEN }}>
          <h2 className="font-bold">Membership</h2>
          <div className="mt-2 flex flex-wrap gap-4 text-sm">
            <a className="font-bold underline" style={{ color: GOLD }} href={EBN_LINKS.bobcatNetwork} target="_blank" rel="noopener noreferrer">Join our OU Bobcat Network group</a>
            <a className="font-bold underline" style={{ color: GOLD }} href={EBN_LINKS.dues} target="_blank" rel="noopener noreferrer">Pay dues on Joinit</a>
          </div>
        </div>
      </EBNShell>
    );
  }

  return <AgendaList rows={rows} />;
}

const today = () => new Date(new Date().toDateString());
const dateOf = (d: string) => new Date(d + "T12:00:00");

function useCountdown(target: Date | null) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  if (!target) return null;
  const ms = Math.max(0, target.getTime() - now);
  return { d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 };
}

function calLink(a: any) {
  const d = a.meeting_date.replace(/-/g, "");
  return "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(a.title)}&dates=${d}T190000/${d}T200000&ctz=America/New_York` +
    `&details=${encodeURIComponent(`Join Zoom: ${a.zoom_url || EBN_LINKS.zoom}`)}&location=${encodeURIComponent(a.zoom_url || EBN_LINKS.zoom)}`;
}

function AgendaList({ rows }: { rows: any[] }) {
  const [filter, setFilter] = useState<"upcoming" | "past" | "all">("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const t0 = today();
  const upcoming = [...rows].filter((a) => dateOf(a.meeting_date) >= t0).sort((a, b) => a.meeting_date.localeCompare(b.meeting_date));
  const next = upcoming[0] || null;
  const cd = useCountdown(next ? new Date(next.meeting_date + "T19:00:00-05:00") : null);
  const shown = rows.filter((a) => {
    const up = dateOf(a.meeting_date) >= t0;
    if (filter === "upcoming" && !up) return false;
    if (filter === "past" && up) return false;
    const hay = (a.title + " " + (a.theme || "") + " " + JSON.stringify(a.items || [])).toLowerCase();
    return hay.includes(q.toLowerCase());
  });

  return (
    <EBNShell title="Agendas">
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
            {cd && (
              <div className="mt-4 flex gap-3">
                {([["Days", cd.d], ["Hours", cd.h], ["Min", cd.m], ["Sec", cd.s]] as const).map(([l, v]) => (
                  <div key={l} className="w-20 rounded-2xl border border-white/15 bg-black/25 py-3 text-center backdrop-blur">
                    <motion.div key={v} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                      className="text-3xl font-extrabold tabular-nums" style={{ color: GOLD }}>{v}</motion.div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-100">{l}</div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={next.zoom_url || EBN_LINKS.zoom} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center rounded-full px-5 py-2.5 font-bold transition hover:scale-105" style={{ backgroundColor: GOLD, color: DARK }}>
                <Video className="mr-2 h-5 w-5" />Join on Zoom
              </a>
              <a href={calLink(next)} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center rounded-full border border-white/30 px-5 py-2.5 font-bold transition hover:bg-white/10">
                <CalendarPlus className="mr-2 h-5 w-5" />Add to calendar
              </a>
              <Link to={`/ebn/agendas/${next.id}`} className="inline-flex items-center rounded-full border border-white/30 px-5 py-2.5 font-bold transition hover:bg-white/10">
                Full agenda<ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : <p className="relative mt-4 text-emerald-100">The next agenda will be posted soon.</p>}
      </motion.section>

      <div className="mt-10 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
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
                      <span className="text-xs text-emerald-300">{items.filter((x) => x.time).length} agenda items</span>
                    </div>
                    <h2 className="mt-1 text-xl font-extrabold">{a.title}</h2>
                    {a.theme && <p className="text-sm text-emerald-200">{a.theme}</p>}
                    <div className="mt-3 flex flex-wrap gap-2 text-sm">
                      <button onClick={() => setOpen(isOpen ? null : a.id)} className="inline-flex items-center font-bold" style={{ color: GOLD }}>
                        {isOpen ? "Hide preview" : "Quick preview"}<ChevronDown className={`ml-1 h-4 w-4 transition ${isOpen ? "rotate-180" : ""}`} />
                      </button>
                      <Link to={`/ebn/agendas/${a.id}`} className="ml-auto inline-flex items-center font-bold underline-offset-4 hover:underline">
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
    </EBNShell>
  );
}
