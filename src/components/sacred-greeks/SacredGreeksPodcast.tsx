import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Headphones, ArrowRight } from "lucide-react";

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
        <Card className="border-2 overflow-hidden hover:shadow-lg transition-shadow">
          <CardContent className="p-0">
            <iframe
              src="https://www.buzzsprout.com/2533260?client_source=small_player&iframe=true&referrer=https://coachlyman.com"
              loading="lazy"
              width="100%"
              height="375"
              frameBorder="0"
              scrolling="no"
              title="The Sacred Greeks Podcast"
              className="w-full"
            />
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
