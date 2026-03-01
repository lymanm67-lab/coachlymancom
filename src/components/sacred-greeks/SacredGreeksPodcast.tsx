import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Headphones, ArrowRight, Play } from "lucide-react";

const episodes = [
  { title: "Jesus Paul and Ancient Brotherhoods", date: "Jan 27, 2026", url: "https://sacredgreeks.jellypod.com/episodes/3551306b-4aa3-4662-b2e1-a708f88d22f7" },
  { title: "Hidden Symbols: Greek and Roman Gods in American Identity", date: "Dec 24, 2025", url: "https://sacredgreeks.jellypod.com/episodes/ba2eed33-d0f1-40db-940e-7ef84a8ca134" },
  { title: "Why Some Black Clergy Criticize BGLOs Yet Embrace Christianized Pagan Traditions", date: "Dec 8, 2025", url: "https://sacredgreeks.jellypod.com/episodes/76d49fea-389b-44a6-8e3f-6aaa9640ceca" },
  { title: "Christmas Trees and Greek Letters: Double Standards in the Sanctuary", date: "Dec 5, 2025", url: "https://sacredgreeks.jellypod.com/episodes/5fbc676e-e457-4bbd-b52c-794d17316ee4" },
  { title: "Makeup, Braids, and Wedding Rings: The Pagan Symbols Christians Forget They Wear", date: "Dec 4, 2025", url: "https://sacredgreeks.jellypod.com/episodes/fc91c5f9-0f4a-4e15-a78a-8410cc4a1ca9" },
  { title: "A Pastor's Guide to Ethical AI in Ministry", date: "Dec 1, 2025", url: "https://sacredgreeks.jellypod.com/episodes/c28cfc27-d9c4-4267-bbc7-cdba3365902b" },
  { title: "Mentors Who Shaped Us", date: "Nov 24, 2025", url: "https://sacredgreeks.jellypod.com/episodes/c0882ead-8780-4e5a-8dbf-24d45fc248fe" },
  { title: "Before They Join Faith and Fraternities", date: "Nov 14, 2025", url: "https://sacredgreeks.jellypod.com/episodes/ccec6d75-2b89-4136-9c4a-71fd1eecd7b6" },
  { title: "Healing After Denouncing Greek Life", date: "Nov 13, 2025", url: "https://sacredgreeks.jellypod.com/episodes/a532941a-361f-41ee-a238-367f3742458c" },
  { title: "Can You Be Greek and Christian? Breaking Myth", date: "Sep 1, 2025", url: "https://sacredgreeks.jellypod.com/episodes/6f0e83c9-c43e-4573-8d3d-de0a6bf87037" },
  { title: "Leveraging Your Letters for Kingdom Impact", date: "Aug 31, 2025", url: "https://sacredgreeks.jellypod.com/episodes/396ae75e-da5f-4e3b-9935-a2f4b1f6196c" },
  { title: "Sacred, Not Sinful: Why This Conversation Matters", date: "Aug 29, 2025", url: "https://sacredgreeks.jellypod.com/episodes/9c0d7bef-32b7-4372-bab9-b3e4268f78bb" },
];

const SacredGreeksPodcast = () => (
  <section className="py-20 bg-gradient-to-br from-accent/5 to-primary/5">
    <div className="container mx-auto px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-sm font-medium mb-4">
            <Headphones className="w-4 h-4" />
            New Episodes Weekly
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">The Sacred Greeks Podcast</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Real conversations about faith, fraternity, and finding your footing as a Christian Greek. Listen wherever you get your podcasts.
          </p>
        </div>

        {/* Episode List */}
        <Card className="border-2 overflow-hidden">
          <CardContent className="p-0 divide-y divide-border">
            {episodes.map((ep, i) => (
              <a
                key={i}
                href={ep.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 px-5 py-4 hover:bg-accent/5 transition-colors group"
              >
                <div className="w-9 h-9 rounded-full bg-accent/10 group-hover:bg-accent/20 flex items-center justify-center flex-shrink-0 transition-colors">
                  <Play className="w-4 h-4 text-accent ml-0.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm leading-snug truncate group-hover:text-accent transition-colors">
                    {ep.title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{ep.date}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-accent transition-colors flex-shrink-0" />
              </a>
            ))}
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
          <a href="https://podcasts.apple.com/us/podcast/the-sacred-greeks-podcast/id1780377804" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm">
              <Headphones className="w-4 h-4 mr-1.5" />
              Apple Podcasts
            </Button>
          </a>
          <a href="https://open.spotify.com/show/6VTfgYuCZKkpbN1n4GxSaP" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm">
              <Headphones className="w-4 h-4 mr-1.5" />
              Spotify
            </Button>
          </a>
          <a href="https://sacredgreeks.jellypod.com" target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm">
              <Headphones className="w-4 h-4 mr-1.5" />
              More Platforms
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </a>
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksPodcast;
