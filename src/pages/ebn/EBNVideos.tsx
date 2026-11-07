import EBNSeo from "@/components/ebn/EBNSeo";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import EBNShell, { useEbnMedia } from "@/components/ebn/EBNShell";

function embedOf(url: string): string | null {
  try {
    const u = new URL(url);
    const h = u.hostname.replace(/^www\.|^m\./, "");
    if (h === "youtu.be") return `https://www.youtube.com/embed/${u.pathname.slice(1)}`;
    if (h === "youtube.com") {
      const id = u.searchParams.get("v") || u.pathname.match(/\/(shorts|embed|live)\/([^/?]+)/)?.[2];
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (h === "vimeo.com" || h === "player.vimeo.com") {
      const id = u.pathname.match(/(\d+)/)?.[1];
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch { /* ignore */ }
  return null;
}

export default function EBNVideos() {
  const [rows, setRows] = useState<any[] | null>(null);
  useEffect(() => {
    supabase.from("ebn_videos").select("*").eq("published", true)
      .order("event_date", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false })
      .then(({ data }) => setRows(data ?? []));
  }, []);
  const media = useEbnMedia((rows ?? []).map((r) => r.video_path).filter(Boolean));

  return (
    <EBNShell title="Videos">
      <EBNSeo page="videos" />
      <h1 className="text-3xl font-extrabold">Videos</h1>
      <p className="mt-1 text-emerald-200">Meetings, events and Bobcat moments shared by members.</p>
      {rows === null && <p className="mt-6">Loading...</p>}
      {rows?.length === 0 && (
        <p className="mt-6 text-emerald-300">No videos yet. Have one? <Link to="/ebn/my-hub?submit=video" className="underline">Send it in</Link>.</p>
      )}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {rows?.map((v) => {
          const embed = v.embed_url ? embedOf(v.embed_url) : null;
          return (
            <article key={v.id} className="overflow-hidden rounded-xl border border-emerald-800/60 bg-black/30">
              <div className="aspect-video bg-black">
                {embed ? (
                  <iframe src={embed} title={v.title} className="h-full w-full" allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy" />
                ) : v.video_path && media[v.video_path] ? (
                  <video src={media[v.video_path]} controls preload="metadata" playsInline className="h-full w-full" />
                ) : v.embed_url ? (
                  <a href={v.embed_url} target="_blank" rel="noreferrer" className="flex h-full items-center justify-center underline">Watch video</a>
                ) : null}
              </div>
              <div className="p-4">
                <h2 className="text-lg font-bold">{v.title}</h2>
                {v.event_date && <p className="text-xs text-emerald-300">{new Date(v.event_date + "T12:00:00").toLocaleDateString()}</p>}
                {v.description && <p className="mt-1 text-sm text-emerald-100">{v.description}</p>}
              </div>
            </article>
          );
        })}
      </div>
    </EBNShell>
  );
}
