import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, CalendarDays, List, Rss, Copy } from "lucide-react";
import { toast } from "sonner";
import { EBN_THEME, EBN_LINKS } from "@/lib/ebnLinks";
import { EBN_HOSTS, hostOf, monthlyMeetings } from "@/lib/ebnCalendar";

const { GOLD, DARK, CARD } = EBN_THEME;
const FEED = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ebn-calendar`;
const WEBCAL = FEED.replace(/^https?:\/\//, "webcal://");
const ET = { timeZone: "America/New_York" } as const;
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", ET);
const time = (s: string) => new Date(s).toLocaleTimeString("en-US", { ...ET, hour: "numeric", minute: "2-digit" });

type Item = { id: string; title: string; starts_at: string; ends_at?: string | null; host?: string | null; online_url?: string | null; recurring?: boolean };

export default function EBNCalendar({ events }: { events: Item[] }) {
  const today = new Date();
  const [cursor, setCursor] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [view, setView] = useState<"month" | "list">("month");
  const [off, setOff] = useState<Set<string>>(new Set());

  const items = useMemo(() => {
    const from = new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1), to = new Date(cursor.getFullYear(), cursor.getMonth() + 13, 0);
    return [...events, ...monthlyMeetings(from, to, EBN_LINKS.zoom)]
      .filter((e) => !off.has(e.host || "akron_canton"))
      .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  }, [events, cursor, off]);

  const y = cursor.getFullYear(), m = cursor.getMonth();
  const monthLabel = cursor.toLocaleString("en-US", { month: "long", year: "numeric" });
  const cells: (Date | null)[] = [...Array(new Date(y, m, 1).getDay()).fill(null), ...Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => new Date(y, m, i + 1, 12))];
  const byDay = new Map<string, Item[]>();
  items.forEach((e) => { const k = dayKey(new Date(e.starts_at)); byDay.set(k, [...(byDay.get(k) ?? []), e]); });
  const listItems = items.filter((e) => new Date(e.ends_at || e.starts_at) >= new Date(today.getTime() - 864e5)).slice(0, 20);

  const Pill = ({ e }: { e: Item }) => {
    const h = hostOf(e.host);
    const inner = <span className="block truncate rounded px-1.5 py-0.5 text-[11px] font-semibold leading-tight" style={{ backgroundColor: `${h.color}26`, borderLeft: `3px solid ${h.color}` }} title={`${e.title} · ${time(e.starts_at)} · ${h.label}`}>{time(e.starts_at)} {e.title}</span>;
    return e.recurring ? <a href={e.online_url ?? "#"} target="_blank" rel="noopener noreferrer">{inner}</a> : <Link to={`/ebn/events/${e.id}`}>{inner}</Link>;
  };

  return (
    <section className="mt-10 rounded-2xl border border-emerald-800 p-4 md:p-6" style={{ backgroundColor: CARD }} aria-label="Events calendar">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button aria-label="Previous month" onClick={() => setCursor(new Date(y, m - 1, 1))} className="rounded-md border border-emerald-700 p-2"><ChevronLeft className="h-4 w-4" /></button>
          <h2 className="min-w-[10rem] text-center text-xl font-extrabold">{monthLabel}</h2>
          <button aria-label="Next month" onClick={() => setCursor(new Date(y, m + 1, 1))} className="rounded-md border border-emerald-700 p-2"><ChevronRight className="h-4 w-4" /></button>
          <button onClick={() => setCursor(new Date(today.getFullYear(), today.getMonth(), 1))} className="ml-1 rounded-md border border-emerald-700 px-3 py-1.5 text-sm">Today</button>
        </div>
        <div className="flex gap-1 rounded-md border border-emerald-700 p-1">
          {(["month", "list"] as const).map((v) => (
            <button key={v} onClick={() => setView(v)} className="inline-flex items-center gap-1 rounded px-3 py-1.5 text-sm font-bold" style={view === v ? { backgroundColor: GOLD, color: DARK } : undefined}>
              {v === "month" ? <CalendarDays className="h-4 w-4" /> : <List className="h-4 w-4" />}{v === "month" ? "Month" : "List"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2" aria-label="Filter by host">
        {EBN_HOSTS.map((h) => {
          const on = !off.has(h.id);
          return (
            <button key={h.id} aria-pressed={on} onClick={() => setOff((s) => { const n = new Set(s); on ? n.add(h.id) : n.delete(h.id); return n; })}
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-opacity" style={{ borderColor: h.color, opacity: on ? 1 : 0.4 }}>
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: h.color }} />{h.label}
            </button>
          );
        })}
      </div>

      {view === "month" ? (
        <div className="mt-4 overflow-x-auto">
          <div className="grid min-w-[640px] grid-cols-7 gap-1 text-xs">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div key={d} className="py-1 text-center font-bold uppercase tracking-wider text-emerald-300">{d}</div>)}
            {cells.map((d, i) => {
              const list = d ? byDay.get(dayKey(d)) ?? [] : [];
              const isToday = d && dayKey(d) === dayKey(today);
              return (
                <div key={i} className="min-h-[88px] rounded-md border border-emerald-900/60 p-1" style={isToday ? { borderColor: GOLD } : undefined}>
                  {d && <div className="mb-1 text-right text-[11px] font-bold" style={isToday ? { color: GOLD } : undefined}>{d.getDate()}</div>}
                  <div className="space-y-1">{list.map((e) => <Pill key={e.id} e={e} />)}</div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-emerald-900">
          {listItems.length === 0 && <li className="py-4 text-emerald-300">Nothing scheduled for the selected hosts.</li>}
          {listItems.map((e) => {
            const h = hostOf(e.host); const d = new Date(e.starts_at);
            return (
              <li key={e.id} className="flex items-center gap-4 py-3">
                <div className="w-20 shrink-0 text-center"><div className="text-xs uppercase text-emerald-300">{d.toLocaleString("en-US", { ...ET, month: "short" })}</div><div className="text-2xl font-extrabold">{d.toLocaleString("en-US", { ...ET, day: "numeric" })}</div></div>
                <div className="min-w-0 flex-1">
                  {e.recurring ? <a href={e.online_url ?? "#"} target="_blank" rel="noopener noreferrer" className="font-bold hover:underline">{e.title}</a> : <Link to={`/ebn/events/${e.id}`} className="font-bold hover:underline">{e.title}</Link>}
                  <div className="text-sm text-emerald-200">{d.toLocaleString("en-US", { ...ET, weekday: "long" })}, {time(e.starts_at)} ET{e.recurring ? " · Zoom" : ""}</div>
                </div>
                <span className="hidden rounded-full px-2 py-0.5 text-xs font-bold sm:inline" style={{ backgroundColor: `${h.color}26`, color: h.color }}>{h.label}</span>
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-emerald-900 pt-4">
        <span className="mr-1 inline-flex items-center gap-1 text-sm font-bold"><Rss className="h-4 w-4" style={{ color: GOLD }} />Subscribe once, get every new event:</span>
        <a href={WEBCAL} className="rounded-md px-3 py-1.5 text-sm font-bold" style={{ backgroundColor: GOLD, color: DARK }}>iPhone / Apple / Outlook</a>
        <a href={`https://calendar.google.com/calendar/r?cid=${encodeURIComponent(WEBCAL)}`} target="_blank" rel="noopener noreferrer" className="rounded-md border border-emerald-500 px-3 py-1.5 text-sm font-bold">Google Calendar</a>
        <button onClick={() => navigator.clipboard.writeText(FEED).then(() => toast.success("Calendar link copied"))} className="inline-flex items-center gap-1 rounded-md border border-emerald-700 px-3 py-1.5 text-sm"><Copy className="h-3.5 w-3.5" />Copy link</button>
      </div>
      <p className="mt-2 text-xs text-emerald-300">Monthly meetings are the 2nd Wednesday at 7 PM Eastern on Zoom, with no meeting in July or December.</p>
    </section>
  );
}
