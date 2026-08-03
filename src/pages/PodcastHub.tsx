import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Headphones, Mic, ArrowRight } from "lucide-react";

const shows = [
  {
    title: "From I CANT to I WILL Podcast",
    tagline: "Move from hesitation and overwhelm into clarity, confidence, and intentional action. For leaders, coaches, consultants, speakers, entrepreneurs, and faith-driven professionals.",
    href: "/podcast/i-cant-to-i-will",
    accent: "text-amber-300",
    ring: "ring-amber-400/40 hover:ring-amber-400/80",
    glow: "from-amber-500/20 via-transparent to-transparent",
    icon: Mic,
    cta: "Listen to Episodes",
  },
  {
    title: "The Sacred Greeks",
    tagline: "Faith, fraternity, and finding your footing as a Christian Greek.",
    href: "/podcast/sacred-greeks",
    accent: "text-orange-300",
    ring: "ring-orange-400/40 hover:ring-orange-400/80",
    glow: "from-orange-500/20 via-transparent to-transparent",
    icon: Headphones,
    cta: "Explore the Show",
  },
];

export default function PodcastHub() {
  return (
    <>
      <Helmet>
        <title>Podcasts | The Coach Lyman Podcast Network</title>
        <meta
          name="description"
          content="Listen to the Coach Lyman Podcast Network: From I CANT to I WILL Podcast for mindset and leadership, and The Sacred Greeks for faith and fraternity."
        />
        <link rel="canonical" href="https://www.coachlyman.com/podcast" />
        <meta property="og:title" content="The Coach Lyman Podcast Network" />
        <meta
          property="og:description"
          content="Two shows, one mission: clarity, courage, and conviction. Pick a show and start listening."
        />
        <meta property="og:url" content="https://www.coachlyman.com/podcast" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "The Coach Lyman Podcast Network",
          url: "https://www.coachlyman.com/podcast",
          hasPart: shows.map((s) => ({
            "@type": "PodcastSeries",
            name: s.title,
            url: `https://www.coachlyman.com${s.href}`,
          })),
        })}</script>
      </Helmet>

      <main className="min-h-screen bg-dark-section text-white">
        <section className="mx-auto max-w-6xl px-6 py-20 md:py-28 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs uppercase tracking-widest text-white/70">
            <Headphones className="h-3.5 w-3.5" />
            Podcast Network
          </p>
          <h1 className="mt-6 font-display text-4xl md:text-6xl font-bold leading-tight">
            The Coach Lyman <span className="text-amber-300">Podcast Network</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-white/70">
            Two shows. One mission. Choose where to start.
          </p>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-24">
          <div className="grid gap-8 md:grid-cols-2">
            {shows.map((s) => {
              const Icon = s.icon;
              return (
                <Link
                  key={s.href}
                  to={s.href}
                  className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${s.glow} bg-white/[0.03] p-8 md:p-10 ring-1 ${s.ring} transition-all hover:-translate-y-1 hover:bg-white/[0.06]`}
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-white/10 p-2.5">
                      <Icon className={`h-5 w-5 ${s.accent}`} />
                    </div>
                    <span className="text-xs uppercase tracking-widest text-white/60">Show</span>
                  </div>
                  <h2 className={`mt-6 font-display text-2xl md:text-3xl font-bold ${s.accent}`}>
                    {s.title}
                  </h2>
                  <p className="mt-3 text-white/75 leading-relaxed">{s.tagline}</p>
                  <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-white group-hover:gap-3 transition-all">
                    {s.cta}
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </main>
    </>
  );
}
