import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Video, Calendar, Mic, ArrowRight, Copy, Check } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface Episode {
  id: string;
  slug: string;
  episode_number: number | null;
  title: string;
  description: string | null;
  guest_name: string | null;
  recorded_at: string | null;
  published_at: string | null;
  audio_url: string | null;
  duration_seconds: number | null;
  status: string | null;
}

const PAGE_URL = "https://www.coachlyman.com/podcast/i-cant-to-i-will/episodes";

function formatDate(value: string | null) {
  if (!value) return "Date to be announced";
  return new Date(value).toLocaleDateString("en-US", {
    weekday: "short",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "America/New_York",
  });
}

function formatTime(value: string | null) {
  if (!value) return null;
  return new Date(value).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "America/New_York", timeZoneName: "short" });
}

function formatDuration(seconds: number | null) {
  if (!seconds) return null;
  const m = Math.round(seconds / 60);
  return `${m} min`;
}

export default function IWillEpisodeLibrary() {
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [zoomUrl, setZoomUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [eps, settings] = await Promise.all([
        (supabase as any)
          .from("iwill_episodes")
          .select(
            "id,slug,episode_number,title,description,guest_name,recorded_at,published_at,audio_url,duration_seconds,status",
          )
          .in("status", ["published", "scheduled"])
          .order("recorded_at", { ascending: false, nullsFirst: false }),
        (supabase as any).from("podcast_settings").select("default_riverside_studio_url").eq("id", 1).maybeSingle(),
      ]);
      setEpisodes(eps.data ?? []);
      setZoomUrl(settings.data?.default_riverside_studio_url ?? null);
      setLoading(false);
    })();
  }, []);

  const upcoming = episodes.filter((e) => e.status === "scheduled");
  const published = episodes.filter((e) => e.status !== "scheduled");


  const copy = async (value: string, key: string) => {
    await navigator.clipboard.writeText(value);
    setCopied(key);
    toast({ title: "Copied", description: "Link copied to your clipboard." });
    setTimeout(() => setCopied(null), 1800);
  };

  return (
    <main className="min-h-screen bg-dark-section text-dark-section-foreground">
      <Helmet>
        <title>Episode Library | From I CANT to I WILL Podcast</title>
        <meta
          name="description"
          content="Every From I CANT to I WILL episode with its recording date, live Zoom room link, and a downloadable audio file you can share with listeners."
        />
        <link rel="canonical" href={PAGE_URL} />
      </Helmet>

      <section className="border-b border-white/10">
        <div className="container mx-auto px-4 py-14 md:py-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-widest mb-5">
            <Mic className="w-3.5 h-3.5" /> Episode Library
          </div>
          <h1 className="text-3xl md:text-5xl font-bold max-w-3xl leading-tight">
            Every episode, its recording date, and a file you can download
          </h1>
          <p className="mt-5 max-w-2xl text-white/70 text-lg">
            Share this page with listeners. Each episode below shows when it was recorded, links to the live Zoom room we
            record in, and offers a direct audio download.
          </p>

          {zoomUrl && (
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-5 max-w-2xl">
              <div className="flex items-center gap-2 text-amber-300 text-sm font-semibold">
                <Video className="w-4 h-4" /> Live recording room
              </div>
              <p className="mt-2 text-sm text-white/70">
                We record live on Zoom. Listeners and guests join in the same room.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a href={zoomUrl} target="_blank" rel="noopener noreferrer">
                  <Button className="gap-2">
                    <Video className="w-4 h-4" /> Join the Zoom room
                  </Button>
                </a>
                <Button variant="outline" className="gap-2 border-white/20 bg-transparent hover:bg-white/10" onClick={() => copy(zoomUrl, "zoom")}>
                  {copied === "zoom" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} Copy Zoom link
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="container mx-auto px-4 py-12 md:py-16 space-y-14">
        {loading ? (
          <p className="text-white/60">Loading episodes...</p>
        ) : episodes.length === 0 ? (
          <p className="text-white/60">No episodes listed yet. New episodes post after each live recording.</p>
        ) : (
          [
            { key: "scheduled", heading: "Upcoming live recordings", rows: upcoming },
            { key: "published", heading: "Published episodes", rows: published },
          ]
            .filter((group) => group.rows.length > 0)
            .map((group) => (
              <div key={group.key}>
                <h2 className="text-2xl font-bold text-white">{group.heading}</h2>
                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  {group.rows.map((ep) => {
                    const isUpcoming = group.key === "scheduled";
                    return (
                      <Card key={ep.id} className="bg-white/5 border-white/10">
                        <CardContent className="p-6">
                          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-300 font-bold">
                            {ep.episode_number ? `Episode ${ep.episode_number}` : "Episode"}
                            {formatDuration(ep.duration_seconds) && (
                              <span className="text-white/40 normal-case tracking-normal font-medium">
                                · {formatDuration(ep.duration_seconds)}
                              </span>
                            )}
                          </div>
                          <h3 className="mt-2 text-xl font-bold text-white leading-snug">{ep.title}</h3>
                          {ep.guest_name && <p className="mt-1 text-sm text-white/60">with {ep.guest_name}</p>}

                          <div className="mt-4 flex items-center gap-2 text-sm text-white/70">
                            <Calendar className="w-4 h-4 text-amber-300" />
                            {isUpcoming ? "Records" : "Recorded"} {formatDate(ep.recorded_at ?? ep.published_at)}
                            {isUpcoming && formatTime(ep.recorded_at) && ` at ${formatTime(ep.recorded_at)}`}
                          </div>

                          {ep.description && (
                            <p className="mt-3 text-sm text-white/60 line-clamp-3">{ep.description}</p>
                          )}

                          <div className="mt-5 flex flex-wrap gap-2">
                            {ep.audio_url ? (
                              <a href={ep.audio_url} download target="_blank" rel="noopener noreferrer">
                                <Button size="sm" className="gap-2">
                                  <Download className="w-4 h-4" /> Download audio
                                </Button>
                              </a>
                            ) : (
                              <Button size="sm" variant="outline" disabled className="gap-2 border-white/20 bg-transparent">
                                <Download className="w-4 h-4" /> Audio after recording
                              </Button>
                            )}
                            {zoomUrl && (
                              <>
                                <a href={zoomUrl} target="_blank" rel="noopener noreferrer">
                                  <Button size="sm" variant="outline" className="gap-2 border-white/20 bg-transparent hover:bg-white/10">
                                    <Video className="w-4 h-4" /> Zoom room
                                  </Button>
                                </a>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="gap-2 text-white/70 hover:text-white hover:bg-white/10"
                                  onClick={() => copy(zoomUrl, ep.id)}
                                >
                                  {copied === ep.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} Copy Zoom link
                                </Button>
                              </>
                            )}
                            {!isUpcoming && (
                              <Link to={`/podcast/i-cant-to-i-will/${ep.slug}`}>
                                <Button size="sm" variant="ghost" className="gap-2 text-white/70 hover:text-white hover:bg-white/10">
                                  Episode page <ArrowRight className="w-4 h-4" />
                                </Button>
                              </Link>
                            )}
                          </div>

                          {ep.audio_url && (
                            <audio controls preload="none" src={ep.audio_url} className="mt-4 w-full" />
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            ))
        )}
      </section>

    </main>
  );
}
