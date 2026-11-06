import EBNSeo from "@/components/ebn/EBNSeo";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import EBNShell, { useEbnMedia } from "@/components/ebn/EBNShell";
import { EBN_THEME } from "@/lib/ebnLinks";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import tailgateAlumni from "@/assets/ebn-tailgate/ou_akron_tailgate_alumni.jpg.asset.json";

const TAILGATE_ALBUM_ID = "db0c2802-aa0b-4ec4-a36a-ef273171043a";
const TAILGATE_PHOTO = { id: "ou-akron-tailgate-alumni", path: tailgateAlumni.url, caption: "Bobcat alumni at the OU vs. Akron tailgate" };

const { GOLD, CARD } = EBN_THEME;

export default function EBNPhotos() {
  const { id } = useParams();
  const [albums, setAlbums] = useState<any[] | null>(null);
  const [photos, setPhotos] = useState<any[]>([]);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    if (id) {
      supabase.from("ebn_albums").select("*").eq("id", id).eq("published", true).then(({ data }) => setAlbums(data ?? []));
      supabase.from("ebn_photos").select("*").eq("album_id", id).order("sort").order("created_at").then(({ data }) => setPhotos(id === TAILGATE_ALBUM_ID ? [...(data ?? []), TAILGATE_PHOTO] : data ?? []));
    } else {
      supabase.from("ebn_albums").select("*, ebn_photos(path)").eq("published", true).order("event_date", { ascending: false, nullsFirst: false }).then(({ data }) => setAlbums(data ?? []));
    }
  }, [id]);

  const coverOf = (a: any) => a.cover_path || a.ebn_photos?.[0]?.path;
  const signedMedia = useEbnMedia(id ? photos.filter((p) => p.id !== TAILGATE_PHOTO.id).map((p) => p.path) : (albums ?? []).map(coverOf));
  const media = { ...signedMedia, [tailgateAlumni.url]: tailgateAlumni.url };

  if (albums === null) return <EBNShell title="Photos"><p>Loading...</p></EBNShell>;

  if (id) {
    const a = albums[0];
    if (!a) return <EBNShell title="Album"><p>Album not found. <Link className="underline" to="/ebn/photos">See all albums</Link></p></EBNShell>;
    const cur = open !== null ? photos[open] : null;
    return (
      <EBNShell title={a.title}>
        <EBNSeo page="photos" />
        <Link to="/ebn/photos" className="text-sm underline text-emerald-300">All albums</Link>
        <h1 className="mt-2 text-3xl font-extrabold">{a.title}</h1>
        {a.description && <p className="mt-1 text-emerald-200">{a.description}</p>}
        {photos.length === 0 && <p className="mt-6 text-emerald-300">No photos in this album yet.</p>}
        <div className="mt-6 grid grid-cols-2 gap-2 md:grid-cols-4">
          {photos.map((p, i) => (
            <button key={p.id} onClick={() => setOpen(i)} className="aspect-square overflow-hidden rounded-lg bg-emerald-950">
              {media[p.path] && <img src={media[p.path]} alt={p.caption || a.title} loading="lazy" className="h-full w-full object-cover transition hover:scale-105" />}
            </button>
          ))}
        </div>
        {cur && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 p-4" onClick={() => setOpen(null)}>
            <button aria-label="Close" className="absolute right-4 top-4 text-white"><X className="h-8 w-8" /></button>
            <img src={media[cur.path]} alt={cur.caption || ""} className="max-h-[80vh] max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
            {cur.caption && <p className="mt-3 max-w-2xl text-center text-emerald-50">{cur.caption}</p>}
            <div className="mt-3 flex gap-6" onClick={(e) => e.stopPropagation()}>
              <button aria-label="Previous" onClick={() => setOpen((open! - 1 + photos.length) % photos.length)}><ChevronLeft className="h-8 w-8 text-white" /></button>
              <button aria-label="Next" onClick={() => setOpen((open! + 1) % photos.length)}><ChevronRight className="h-8 w-8 text-white" /></button>
            </div>
          </div>
        )}
      </EBNShell>
    );
  }

  return (
    <EBNShell title="Photos">
      <EBNSeo page="photos" />
      <h1 className="text-3xl font-extrabold">Photo galleries</h1>
      {albums.length === 0 && <p className="mt-6 text-emerald-300">No albums posted yet.</p>}
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {albums.map((a) => (
          <Link key={a.id} to={`/ebn/photos/${a.id}`} className="overflow-hidden rounded-xl border border-emerald-800 hover:border-emerald-500" style={{ backgroundColor: CARD }}>
            <div className="h-44 bg-emerald-950">{media[coverOf(a)] && <img src={media[coverOf(a)]} alt={a.title} loading="lazy" className="h-full w-full object-cover" />}</div>
            <div className="p-4">
              <h2 className="font-bold">{a.title}</h2>
              <p className="text-xs" style={{ color: GOLD }}>{(a.ebn_photos?.length ?? 0) + (a.id === TAILGATE_ALBUM_ID ? 1 : 0)} photos</p>
            </div>
          </Link>
        ))}
      </div>
    </EBNShell>
  );
}
