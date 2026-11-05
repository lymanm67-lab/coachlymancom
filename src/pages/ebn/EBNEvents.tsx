import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import EBNShell, { useEbnMedia } from "@/components/ebn/EBNShell";
import { EBN_THEME } from "@/lib/ebnLinks";
import { CalendarPlus, MapPin, Video, Images } from "lucide-react";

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
        <Link to="/ebn/events" className="text-sm underline text-emerald-300">All events</Link>
        {e.cover_path && media[e.cover_path] && <img src={media[e.cover_path]} alt={e.title} className="mt-4 max-h-96 w-full rounded-2xl object-cover" />}
        {e.online_url?.endsWith(".mp4") && <video src={e.online_url} controls playsInline preload="metadata" className="mx-auto mt-4 max-h-[70vh] rounded-2xl" />}
        <h1 className="mt-4 text-3xl font-extrabold">{e.title}</h1>
        <p className="mt-1 text-emerald-200">{when(e.starts_at)}</p>
        {e.location && <p className="mt-2 flex items-center gap-2 text-sm"><MapPin className="h-4 w-4" />{e.location}</p>}
        <div className="mt-4 flex flex-wrap gap-3">
          {end > new Date() && <a href={cal} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-md px-4 py-2 font-bold" style={{ backgroundColor: GOLD, color: DARK }}><CalendarPlus className="mr-2 h-4 w-4" />Add to calendar</a>}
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
  const Card = ({ e }: { e: any }) => (
    <Link to={`/ebn/events/${e.id}`} className="overflow-hidden rounded-xl border border-emerald-800 hover:border-emerald-500" style={{ backgroundColor: CARD }}>
      {e.cover_path && media[e.cover_path] && <img src={media[e.cover_path]} alt={e.title} loading="lazy" className="h-40 w-full object-cover" />}
      <div className="p-4"><p className="text-xs font-bold" style={{ color: GOLD }}>{when(e.starts_at)}</p><h3 className="font-bold">{e.title}</h3></div>
    </Link>
  );
  return (
    <EBNShell title="Events">
      <h1 className="text-3xl font-extrabold">Events</h1>
      <h2 className="mt-6 text-xl font-bold">Upcoming</h2>
      {upcoming.length === 0 && <p className="mt-2 text-emerald-300">No upcoming events posted yet.</p>}
      <div className="mt-3 grid gap-4 md:grid-cols-3">{upcoming.map((e) => <Card key={e.id} e={e} />)}</div>
      {past.length > 0 && <><h2 className="mt-10 text-xl font-bold">Past events</h2><div className="mt-3 grid gap-4 md:grid-cols-3">{past.map((e) => <Card key={e.id} e={e} />)}</div></>}
    </EBNShell>
  );
}
