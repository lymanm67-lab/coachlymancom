import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowLeft, ExternalLink } from "lucide-react";
import coverImg from "@/assets/podcast/iwill-cover.png";

export default function IWillEpisodePage() {
  const { slug } = useParams();
  const [ep, setEp] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await (supabase as any)
        .from("iwill_episodes")
        .select("*")
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();
      setEp(data);
      setLoading(false);
    })();
  }, [slug]);

  if (loading) {
    return <div className="min-h-screen bg-dark-section text-white flex items-center justify-center">Loading...</div>;
  }
  if (!ep) {
    return (
      <div className="min-h-screen bg-dark-section text-white flex items-center justify-center flex-col gap-4">
        <p className="text-xl">Episode not found.</p>
        <Link to="/podcast/i-cant-to-i-will"><Button variant="outline">Back to all episodes</Button></Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-dark-section text-dark-section-foreground">
      <Helmet>
        <title>{ep.seo_title || `${ep.title} | From I Can't to I Will Podcast`}</title>
        <meta name="description" content={ep.seo_description || ep.description || ""} />
        <link rel="canonical" href={`https://www.coachlyman.com/podcast/i-cant-to-i-will/${ep.slug}`} />
      </Helmet>

      <div className="container mx-auto px-4 py-10">
        <Link to="/podcast/i-cant-to-i-will" className="inline-flex items-center gap-2 text-white/60 hover:text-amber-300 mb-6">
          <ArrowLeft className="w-4 h-4" /> All episodes
        </Link>

        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
            {ep.episode_number != null && (
              <p className="text-xs uppercase tracking-widest text-amber-300 font-bold">Episode {ep.episode_number}</p>
            )}
            <h1 className="font-heading text-3xl md:text-5xl font-black leading-tight">{ep.title}</h1>
            {ep.guest_name && <p className="text-lg text-white/70">with {ep.guest_name}{ep.guest_company ? ` • ${ep.guest_company}` : ""}</p>}

            {/* Player */}
            {ep.video_url ? (
              <div className="aspect-video bg-black rounded-lg overflow-hidden">
                <video src={ep.video_url} controls className="w-full h-full" poster={ep.cover_image_url || coverImg} />
              </div>
            ) : ep.youtube_embed_url ? (
              <div className="aspect-video bg-black rounded-lg overflow-hidden">
                <iframe src={ep.youtube_embed_url} title={ep.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="w-full h-full" />
              </div>
            ) : ep.jellypod_embed_url ? (
              <div className="bg-black rounded-lg overflow-hidden">
                <iframe src={ep.jellypod_embed_url} title={ep.title} width="100%" height="194" frameBorder="0" scrolling="no" seamless className="w-full" />
              </div>
            ) : ep.audio_url ? (
              <audio src={ep.audio_url} controls className="w-full" />
            ) : null}

            {/* External embeds */}
            <div className="flex flex-wrap gap-3">
              {ep.spotify_embed_url && (
                <a href={ep.spotify_embed_url} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="border-white/30 text-white hover:bg-white/10">
                    Spotify <ExternalLink className="ml-1 w-3 h-3" />
                  </Button>
                </a>
              )}
              {ep.apple_embed_url && (
                <a href={ep.apple_embed_url} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="border-white/30 text-white hover:bg-white/10">
                    Apple <ExternalLink className="ml-1 w-3 h-3" />
                  </Button>
                </a>
              )}
            </div>

            {ep.description && (
              <div>
                <h2 className="font-heading text-xl font-bold mb-3">About this episode</h2>
                <p className="text-white/80 whitespace-pre-wrap font-body">{ep.description}</p>
              </div>
            )}

            {ep.show_notes_md && (
              <div>
                <h2 className="font-heading text-xl font-bold mb-3">Show notes</h2>
                <div className="prose prose-invert max-w-none font-body whitespace-pre-wrap">{ep.show_notes_md}</div>
              </div>
            )}

            {Array.isArray(ep.chapters) && ep.chapters.length > 0 && (
              <div>
                <h2 className="font-heading text-xl font-bold mb-3">Chapters</h2>
                <ul className="space-y-2">
                  {ep.chapters.map((c: any, i: number) => (
                    <li key={i} className="flex gap-3 text-sm">
                      <span className="text-amber-300 font-mono">{c.timestamp || c.start || ""}</span>
                      <span className="text-white/80">{c.title || c.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {ep.transcript && (
              <Accordion type="single" collapsible>
                <AccordionItem value="t" className="border-white/10">
                  <AccordionTrigger className="font-heading text-xl font-bold">Full transcript</AccordionTrigger>
                  <AccordionContent>
                    <div className="text-white/70 whitespace-pre-wrap font-body text-sm">{ep.transcript}</div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            )}
          </div>

          <aside className="space-y-6">
            <Card className="bg-white/5 border-white/10 overflow-hidden">
              <img src={ep.cover_image_url || coverImg} alt={ep.title} className="w-full" />
            </Card>
            {ep.guest_name && (
              <Card className="bg-white/5 border-white/10">
                <CardContent className="p-5">
                  <p className="text-xs uppercase tracking-widest text-amber-300 font-bold mb-2">Guest</p>
                  {ep.guest_headshot_url && (
                    <img src={ep.guest_headshot_url} alt={ep.guest_name} className="w-20 h-20 rounded-full object-cover mb-3" />
                  )}
                  <p className="font-bold text-white">{ep.guest_name}</p>
                  {ep.guest_company && <p className="text-sm text-white/60">{ep.guest_company}</p>}
                  {ep.guest_bio && <p className="text-sm text-white/70 mt-3">{ep.guest_bio}</p>}
                </CardContent>
              </Card>
            )}
            <Card className="bg-amber-500/10 border-amber-400/30">
              <CardContent className="p-5">
                <p className="font-bold text-white mb-2">Want to be on the show?</p>
                <p className="text-sm text-white/70 mb-4">Founders, coaches, and operators with a story worth telling.</p>
                <Link to="/podcast/i-cant-to-i-will/be-a-guest">
                  <Button className="w-full bg-amber-500 hover:bg-amber-400 text-[#0a1733] font-bold">Apply now</Button>
                </Link>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>
    </main>
  );
}
