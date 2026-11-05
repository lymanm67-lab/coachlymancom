import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import EBNShell from "@/components/ebn/EBNShell";
import { EBN_LINKS, EBN_THEME } from "@/lib/ebnLinks";
import { Video } from "lucide-react";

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

  return (
    <EBNShell title="Agendas">
      <h1 className="text-3xl font-extrabold">Meeting agendas</h1>
      <p className="mt-1 text-emerald-200">We meet every 2nd Wednesday at 7 PM Eastern.</p>
      {rows.length === 0 && <p className="mt-6 text-emerald-300">No agendas posted yet.</p>}
      <div className="mt-6 grid gap-3">
        {rows.map((a) => (
          <Link key={a.id} to={`/ebn/agendas/${a.id}`} className="rounded-xl border border-emerald-800 p-4 hover:border-emerald-500" style={{ backgroundColor: CARD }}>
            <p className="text-xs font-bold" style={{ color: GOLD }}>{fmt(a.meeting_date)}</p>
            <h2 className="font-bold">{a.title}</h2>
            {a.theme && <p className="text-sm text-emerald-200">{a.theme}</p>}
          </Link>
        ))}
      </div>
    </EBNShell>
  );
}
