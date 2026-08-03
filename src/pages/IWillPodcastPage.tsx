import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Mic, Play, Sparkles, ArrowRight, Apple, Rss, Youtube } from "lucide-react";
import coverImg from "@/assets/podcast/iwill-cover.png";

interface Episode {
  id: string;
  slug: string;
  episode_number: number | null;
  title: string;
  description: string | null;
  guest_name: string | null;
  cover_image_url: string | null;
  published_at: string | null;
  duration_seconds: number | null;
}

const RSS_URL = "https://www.coachlyman.com/podcast/i-cant-to-i-will/rss.xml";

export default function IWillPodcastPage() {
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await (supabase as any)
        .from("iwill_episodes")
        .select("id,slug,episode_number,title,description,guest_name,cover_image_url,published_at,duration_seconds")
        .eq("status", "published")
        .order("published_at", { ascending: false });
      setEpisodes(data ?? []);
      setLoading(false);
    })();
  }, []);

  const latest = episodes[0];

  return (
    <main className="min-h-screen bg-dark-section text-dark-section-foreground">
      <Helmet>
        <title>From I CANT to I WILL Podcast | Dr. Lyman A. Montgomery</title>
        <meta name="description" content="The From I CANT to I WILL Podcast helps purpose-driven leaders, coaches, consultants, speakers, entrepreneurs, caregivers, and faith-driven professionals move from hesitation and overwhelm into clarity, confidence, and intentional action." />
        <link rel="canonical" href="https://www.coachlyman.com/podcast/i-cant-to-i-will" />
        <link rel="alternate" type="application/rss+xml" title="From I CANT to I WILL Podcast" href={RSS_URL} />
      </Helmet>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 bg-gradient-to-br from-[#0a1733] via-[#0f1e44] to-[#0a1733]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(234,179,8,0.18),transparent_55%)]" />
        <div className="container relative mx-auto px-4 py-16 md:py-24">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div className="order-2 lg:order-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-widest mb-5">
                <Mic className="w-3.5 h-3.5" /> New Podcast
              </div>
              <h1 className="font-heading text-4xl md:text-6xl font-black leading-[1.05] mb-5">
                From <span className="text-white">I CANT</span> to{" "}
                <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">I WILL</span>{" "}
                <span className="text-white/80">Podcast</span>
              </h1>

              <p className="text-lg md:text-xl text-white/80 mb-3 font-body">
                Break the limits. Change your mindset. Create your future.
              </p>
              <p className="text-white/60 mb-8 max-w-xl font-body">
                Hosted by Dr. Lyman A. Montgomery. I CAN'T is the barrier set: inaction, cost, authority, need, and trust. I WILL is the growth set: intention, worthiness, integrity, learning, and leverage. Interviews, teaching episodes, and honest conversations that help you clarify your message, package your value, and build trust that converts.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/podcast/i-cant-to-i-will/be-a-guest">
                  <Button size="lg" className="bg-amber-500 hover:bg-amber-400 text-[#0a1733] font-bold">
                    Be a Guest <ArrowRight className="ml-1 w-4 h-4" />
                  </Button>
                </Link>
                {latest && (
                  <Link to={`/podcast/i-cant-to-i-will/${latest.slug}`}>
                    <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                      <Play className="mr-1 w-4 h-4" /> Latest Episode
                    </Button>
                  </Link>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 mt-8 text-xs text-white/60">
                <span className="uppercase tracking-widest font-bold">Subscribe</span>
                <a href="#" className="flex items-center gap-1 hover:text-amber-300"><Apple className="w-4 h-4" /> Apple</a>
                <a href="#" className="flex items-center gap-1 hover:text-amber-300">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.301.421-1.02.599-1.561.3z"/></svg>
                  Spotify
                </a>
                <a href="https://www.youtube.com/@coachlyman" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-amber-300"><Youtube className="w-4 h-4" /> YouTube</a>
                <a href={RSS_URL} className="flex items-center gap-1 hover:text-amber-300"><Rss className="w-4 h-4" /> RSS</a>
              </div>
            </div>

            <div className="order-1 lg:order-2 flex justify-center">
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-br from-amber-400/30 to-transparent rounded-3xl blur-2xl" />
                <img
                  src={coverImg}
                  alt="From I CANT to I WILL Podcast cover art"
                  className="relative w-full max-w-md rounded-2xl shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Episodes */}
      <section className="container mx-auto px-4 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-heading text-3xl md:text-4xl font-black">Episodes</h2>
            <p className="text-white/60 mt-1 font-body">Tactical conversations you can apply this week.</p>
          </div>
        </div>

        {loading ? (
          <div className="text-white/60">Loading episodes...</div>
        ) : episodes.length === 0 ? (
          <Card className="bg-white/5 border-white/10">
            <CardContent className="p-10 text-center">
              <Sparkles className="w-10 h-10 text-amber-400 mx-auto mb-4" />
              <p className="text-lg font-semibold text-white">First episode coming soon.</p>
              <p className="text-white/60 mt-2">Subscribe so you don't miss the launch.</p>
              <Link to="/podcast/i-cant-to-i-will/be-a-guest">
                <Button className="mt-6 bg-amber-500 hover:bg-amber-400 text-[#0a1733] font-bold">
                  Apply to be a Guest
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {episodes.map((ep) => (
              <Link key={ep.id} to={`/podcast/i-cant-to-i-will/${ep.slug}`} className="group">
                <Card className="bg-white/5 border-white/10 hover:border-amber-400/50 transition-colors overflow-hidden h-full">
                  <div className="aspect-square overflow-hidden bg-[#0a1733]">
                    <img
                      src={ep.cover_image_url || coverImg}
                      alt={ep.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <CardContent className="p-5">
                    {ep.episode_number != null && (
                      <p className="text-xs uppercase tracking-widest text-amber-300 font-bold mb-1">
                        Episode {ep.episode_number}
                      </p>
                    )}
                    <h3 className="font-heading font-bold text-lg leading-tight mb-2 group-hover:text-amber-300 transition-colors">
                      {ep.title}
                    </h3>
                    {ep.guest_name && (
                      <p className="text-sm text-white/70 mb-2">with {ep.guest_name}</p>
                    )}
                    {ep.description && (
                      <p className="text-sm text-white/60 line-clamp-3">{ep.description}</p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="border-t border-white/10 py-16">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <h2 className="font-heading text-3xl md:text-4xl font-black mb-4">Got a story worth sharing?</h2>
          <p className="text-white/70 mb-8 font-body">
            Founders, coaches, operators. If you've turned a hard 'I can't' into a defining 'I will,' apply to be on the show.
          </p>
          <Link to="/podcast/i-cant-to-i-will/be-a-guest">
            <Button size="lg" className="bg-amber-500 hover:bg-amber-400 text-[#0a1733] font-bold">
              Apply to be a Guest <ArrowRight className="ml-1 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
