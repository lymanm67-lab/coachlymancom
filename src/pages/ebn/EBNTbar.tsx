import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import EBNShell, { ebnHome } from "@/components/ebn/EBNShell";
import { EBN_THEME } from "@/lib/ebnLinks";
import dec1Agenda from "@/assets/ebn-docs/tbar_dec1_agenda.pdf.asset.json";
import tbarSlides from "@/assets/ebn-docs/tbar_2028_slides.pdf.asset.json";

const { GOLD, DARK, CARD, GREEN } = EBN_THEME;
const REUNION = new Date("2028-08-01T12:00:00-04:00");

export default function EBNTbar() {
  const [updates, setUpdates] = useState<any[]>([]);
  const [albums, setAlbums] = useState<any[]>([]);
  useEffect(() => {
    supabase.from("ebn_tbar_updates").select("*").eq("published", true).order("posted_at", { ascending: false }).then(({ data }) => setUpdates(data ?? []));
    supabase.from("ebn_albums").select("id,title").eq("published", true).ilike("title", "%T-BAR%").then(({ data }) => setAlbums(data ?? []));
  }, []);
  const days = Math.max(0, Math.ceil((REUNION.getTime() - Date.now()) / 86400000));

  return (
    <EBNShell title="T-BAR 2028">
      <section className="rounded-2xl p-8 text-center" style={{ backgroundColor: GREEN }}>
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: GOLD }}>August 2028</p>
        <h1 className="mt-2 text-3xl font-extrabold md:text-4xl">Templeton-Blackburn Alumni Reunion</h1>
        <p className="mt-4 text-5xl font-extrabold" style={{ color: GOLD }}>{days}</p>
        <p className="text-sm text-emerald-100">days to go</p>
      </section>

      <section className="mt-8 rounded-2xl border border-emerald-800 p-6" style={{ backgroundColor: CARD }}>
        <h2 className="text-xl font-bold">Serve on the committee</h2>
        <p className="mt-1 text-emerald-100">Next committee meeting: <b>Tuesday, December 1 at 7 PM</b>. Want to help plan T-BAR? Let us know.</p>
        <Link to={`${ebnHome()}#stay-connected`} className="mt-4 inline-block rounded-md px-4 py-2 font-bold" style={{ backgroundColor: GOLD, color: DARK }}>
          I want to volunteer
        </Link>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href={dec1Agenda.url} target="_blank" rel="noreferrer" className="rounded-md border border-emerald-500 px-4 py-2 font-semibold">December 1 agenda and chair duties (PDF)</a>
          <a href={tbarSlides.url} target="_blank" rel="noreferrer" className="rounded-md border border-emerald-500 px-4 py-2 font-semibold">T-BAR 2028 proposal slides (PDF)</a>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Progress updates</h2>
        {updates.length === 0 && <p className="mt-2 text-emerald-300">Updates coming soon.</p>}
        <div className="mt-3 space-y-3">
          {updates.map((u) => (
            <article key={u.id} className="rounded-xl border border-emerald-800 p-4" style={{ backgroundColor: CARD }}>
              <p className="text-xs font-bold" style={{ color: GOLD }}>{new Date(u.posted_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
              <h3 className="font-bold">{u.title}</h3>
              {u.body && <p className="mt-1 whitespace-pre-line text-sm text-emerald-100">{u.body}</p>}
            </article>
          ))}
        </div>
      </section>

      {albums.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl font-bold">T-BAR photos</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {albums.map((a) => <Link key={a.id} to={`/ebn/photos/${a.id}`} className="rounded-full border border-emerald-500 px-3 py-1 text-sm">{a.title}</Link>)}
          </div>
        </section>
      )}
    </EBNShell>
  );
}
