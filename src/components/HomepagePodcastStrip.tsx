import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Mic2, ArrowRight } from "lucide-react";

const platforms = [
  { name: "Apple Podcasts", href: "https://podcasts.apple.com/us/podcast/the-sacred-greeks-podcast/id1780377804" },
  { name: "Spotify", href: "https://open.spotify.com/show/6VTfgYuCZKkpbN1n4GxSaP" },
  { name: "YouTube", href: "https://www.youtube.com/@coachlyman" },
];

const HomepagePodcastStrip = () => (
  <section className="py-12 bg-dark-section border-y border-dark-section-foreground/10" aria-label="Podcast">
    <div className="container mx-auto px-4">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 max-w-5xl mx-auto">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-accent/20 flex items-center justify-center shrink-0">
            <Mic2 className="w-7 h-7 text-accent" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-widest text-accent font-bold font-body mb-1">Now Streaming</p>
            <h3 className="font-heading text-lg font-bold text-dark-section-foreground leading-tight">
              Sacred Greeks Podcast
            </h3>
            <p className="text-sm text-dark-section-foreground/60 font-body">
              Faith, identity, and divine purpose for Greek-letter organizations
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-wrap justify-center md:justify-end">
          {platforms.map((p) => (
            <a
              key={p.name}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold font-body text-dark-section-foreground/60 hover:text-accent transition-colors border border-dark-section-foreground/20 hover:border-accent/40 rounded-lg px-3 py-1.5"
            >
              {p.name}
            </a>
          ))}
          <Link to="/podcast">
            <Button size="sm" variant="ghost" className="text-accent hover:text-accent hover:bg-accent/10 font-semibold text-xs">
              All Episodes <ArrowRight className="ml-1 w-3 h-3" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  </section>
);

export default HomepagePodcastStrip;
