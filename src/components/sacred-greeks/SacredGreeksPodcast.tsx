import { Button } from "@/components/ui/button";
import { Headphones, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const SacredGreeksPodcast = () => (
  <section className="py-24 relative overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-br from-energy/5 via-transparent to-primary/5" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <motion.div
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-energy/10 border border-energy/20 text-energy text-sm font-semibold mb-6"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <Headphones className="w-4 h-4" />
            New Episodes Weekly
          </motion.div>
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            The Sacred Greeks <span className="text-gradient">Podcast</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Real conversations about faith, fraternity, and finding your footing as a Christian Greek.
          </p>
        </div>

        <motion.div
          className="rounded-2xl overflow-hidden border-2 border-border shadow-[var(--shadow-dramatic)] hover:border-primary/30 transition-all"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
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
        </motion.div>

        <div className="flex flex-wrap items-center justify-center gap-4 mt-10">
          {[
            { label: "Apple Podcasts", url: "https://podcasts.apple.com/us/podcast/the-sacred-greeks-podcast/id1780377804" },
            { label: "Spotify", url: "https://open.spotify.com/show/6VTfgYuCZKkpbN1n4GxSaP" },
            { label: "More Platforms", url: "https://sacredgreeks.jellypod.com" },
          ].map((link) => (
            <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" size="sm" className="hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all">
                <Headphones className="w-4 h-4 mr-1.5" />
                {link.label}
                {link.label === "More Platforms" && <ArrowRight className="w-3.5 h-3.5 ml-1" />}
              </Button>
            </a>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksPodcast;
