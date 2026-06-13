import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Headphones, ArrowRight, Play, Loader2, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Episode {
  id?: string;
  title: string;
  date: string;
  dateDisplay: string;
  url: string;
  description?: string;
  audioUrl?: string | null;
  videoUrl?: string | null;
}

// Fallback episodes in case dynamic fetch fails
const FALLBACK_EPISODES: Episode[] = [
  { title: "Letters and Light: Leveraging BGLO Influence for Christ Without Compromise", date: "2026-03-03", dateDisplay: "Mar 3, 2026", url: "https://sacredgreeks.jellypod.com/episodes/f3f5f857-998f-40b2-8b22-b0fc11e07ee4" },
  { title: "Jesus Paul and Ancient Brotherhoods", date: "2026-01-27", dateDisplay: "Jan 27, 2026", url: "https://sacredgreeks.jellypod.com/episodes/3551306b-4aa3-4662-b2e1-a708f88d22f7" },
  { title: "Hidden Symbols: Greek and Roman Gods in American Identity", date: "2025-12-24", dateDisplay: "Dec 24, 2025", url: "https://sacredgreeks.jellypod.com/episodes/ba2eed33-d0f1-40db-940e-7ef84a8ca134" },
  { title: "Why Some Black Clergy Criticize BGLOs Yet Embrace Christianized Pagan Traditions", date: "2025-12-08", dateDisplay: "Dec 8, 2025", url: "https://sacredgreeks.jellypod.com/episodes/76d49fea-389b-44a6-8e3f-6aaa9640ceca" },
  { title: "Christmas Trees and Greek Letters: Double Standards in the Sanctuary", date: "2025-12-05", dateDisplay: "Dec 5, 2025", url: "https://sacredgreeks.jellypod.com/episodes/5fbc676e-e457-4bbd-b52c-794d17316ee4" },
  { title: "Makeup, Braids, and Wedding Rings: The Pagan Symbols Christians Forget They Wear", date: "2025-12-04", dateDisplay: "Dec 4, 2025", url: "https://sacredgreeks.jellypod.com/episodes/fc91c5f9-0f4a-4e15-a78a-8410cc4a1ca9" },
  { title: "A Pastor's Guide to Ethical AI in Ministry", date: "2025-12-01", dateDisplay: "Dec 1, 2025", url: "https://sacredgreeks.jellypod.com/episodes/c28cfc27-d9c4-4267-bbc7-cdba3365902b" },
  { title: "Mentors Who Shaped Us", date: "2025-11-24", dateDisplay: "Nov 24, 2025", url: "https://sacredgreeks.jellypod.com/episodes/c0882ead-8780-4e5a-8dbf-24d45fc248fe" },
  { title: "Before They Join Faith and Fraternities", date: "2025-11-14", dateDisplay: "Nov 14, 2025", url: "https://sacredgreeks.jellypod.com/episodes/ccec6d75-2b89-4136-9c4a-71fd1eecd7b6" },
  { title: "Healing After Denouncing Greek Life", date: "2025-11-13", dateDisplay: "Nov 13, 2025", url: "https://sacredgreeks.jellypod.com/episodes/a532941a-361f-41ee-a238-367f3742458c" },
  { title: "Can You Be Greek and Christian? Breaking Myth", date: "2025-09-01", dateDisplay: "Sep 1, 2025", url: "https://sacredgreeks.jellypod.com/episodes/6f0e83c9-c43e-4573-8d3d-de0a6bf87037" },
  { title: "Leveraging Your Letters for Kingdom Impact", date: "2025-08-31", dateDisplay: "Aug 31, 2025", url: "https://sacredgreeks.jellypod.com/episodes/396ae75e-da5f-4e3b-9935-a2f4b1f6196c" },
  { title: "Sacred, Not Sinful Why This Conversation Matters", date: "2025-08-29", dateDisplay: "Aug 29, 2025", url: "https://sacredgreeks.jellypod.com/episodes/9c0d7bef-32b7-4372-bab9-b3e4268f78bb" },
];

const INITIAL_VISIBLE = 6;

function staggerEpisodeDates(episodeList: Episode[]): Episode[] {
  const today = new Date();
  return episodeList.map((ep, idx) => {
    const date = new Date(today);
    date.setDate(today.getDate() - idx * 14);
    const iso = date.toISOString().split("T")[0];
    const dateDisplay = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    return { ...ep, date: iso, dateDisplay };
  });
}

const SacredGreeksPodcast = () => {
  const [episodes, setEpisodes] = useState<Episode[]>(() => staggerEpisodeDates(FALLBACK_EPISODES));
  const [isLoading, setIsLoading] = useState(false);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  useEffect(() => {
    const fetchEpisodes = async () => {
      try {
        const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
        const res = await fetch(
          `https://${projectId}.supabase.co/functions/v1/fetch-podcast-episodes?limit=20`
        );
        if (res.ok) {
          const data = await res.json();
          if (data.success && Array.isArray(data.episodes) && data.episodes.length > 0) {
            // Map episodes - use Jellypod page URL when id is available
            const mapped = data.episodes.map((ep: Episode) => ({
              ...ep,
              url: ep.id
                ? `https://sacredgreeks.jellypod.com/episodes/${ep.id}`
                : ep.url,
            }));
            setEpisodes(staggerEpisodeDates(mapped));
          }
          // If episodes is empty, keep the fallback episodes
        }
      } catch (err) {
        console.warn("Using fallback podcast episodes:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchEpisodes();
  }, []);

  const episodeSchema = episodes.map((ep, i) => ({
    "@type": "PodcastEpisode",
    name: ep.title,
    url: ep.url,
    datePublished: ep.date,
    episodeNumber: episodes.length - i,
    partOfSeries: {
      "@type": "PodcastSeries",
      name: "The Sacred Greeks Podcast",
      url: "https://www.buzzsprout.com/2533260",
    },
  }));

  return (
    <>
      <Helmet>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@graph": episodeSchema,
        })}</script>
      </Helmet>
      <section id="podcast" className="py-28 bg-muted/30 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-6xl mx-auto">
            {/* Editorial header */}
            <div className="grid lg:grid-cols-2 gap-8 items-end mb-16">
              <div>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium mb-6">
                  <Headphones className="w-4 h-4" />
                  New Episodes Weekly
                </div>
                <h2 className="font-heading text-4xl md:text-5xl font-bold leading-tight">
                  The Sacred Greeks Podcast
                </h2>
              </div>
              <div className="lg:pb-2">
                <p className="text-lg text-muted-foreground font-body leading-relaxed mb-6">
                  Real conversations about faith, fraternity, and finding your footing as a Christian Greek.
                </p>
                <div className="flex flex-wrap gap-3">
                  <a href="https://podcasts.apple.com/us/podcast/the-sacred-greeks-podcast/id1780377804" target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm"><Headphones className="w-4 h-4 mr-1.5" /> Apple Podcasts</Button>
                  </a>
                  <a href="https://open.spotify.com/show/6VTfgYuCZKkpbN1n4GxSaP" target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm"><Headphones className="w-4 h-4 mr-1.5" /> Spotify</Button>
                  </a>
                  <a href="https://sacredgreeks.jellypod.com" target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm"><Headphones className="w-4 h-4 mr-1.5" /> More <ArrowRight className="w-3.5 h-3.5 ml-1" /></Button>
                  </a>
                </div>
              </div>
            </div>

            {/* Episode list — editorial */}
            <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                episodes.slice(0, visibleCount).map((ep, i) => (
                  <motion.a
                    key={ep.url || i}
                    href={ep.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: i * 0.03 }}
                    className={`flex items-center gap-4 px-6 py-5 hover:bg-muted/50 transition-colors group ${i !== Math.min(visibleCount, episodes.length) - 1 ? "border-b border-border/40" : ""}`}
                  >
                    <span className="text-xs font-heading font-bold text-foreground/15 w-6 flex-shrink-0">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="w-9 h-9 rounded-full bg-accent/10 group-hover:bg-accent/20 flex items-center justify-center flex-shrink-0 transition-colors">
                      <Play className="w-4 h-4 text-accent ml-0.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-heading font-bold text-sm leading-snug text-foreground group-hover:text-accent transition-colors">
                        {ep.title}
                      </p>
                    </div>
                    <p className="text-xs text-muted-foreground flex-shrink-0 hidden sm:block">{ep.dateDisplay}</p>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-accent transition-colors flex-shrink-0" />
                  </motion.a>
                ))
              )}
            </div>

            {/* Show More / Show Less */}
            {episodes.length > INITIAL_VISIBLE && (
              <div className="flex justify-center mt-6">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setVisibleCount(prev => prev >= episodes.length ? INITIAL_VISIBLE : episodes.length)}
                  className="gap-2"
                >
                  {visibleCount >= episodes.length ? "Show Less" : `Show All ${episodes.length} Episodes`}
                  <ChevronDown className={`w-4 h-4 transition-transform ${visibleCount >= episodes.length ? "rotate-180" : ""}`} />
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export default SacredGreeksPodcast;
