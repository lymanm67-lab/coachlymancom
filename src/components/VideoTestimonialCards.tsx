import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Star } from "lucide-react";

const heroTestimonials = [
  {
    videoId: "yZwVIMR7AI8",
    name: "Shawn Mitchell",
    title: "Executive Coach",
    quote: "Dr. Lyman helped me refine my own coaching methodology. His systems thinking approach is second to none.",
    stat: "3× Revenue",
  },
  {
    videoId: "lDBaJCenvnU",
    name: "Darius Coleman",
    title: "DODD Agency Founder",
    quote: "Within 90 days we had policies in place, staff trained, and passed our compliance review with zero citations.",
    stat: "0 Citations",
  },
  {
    videoId: "6jPG8bFetCE",
    name: "Jeff T.",
    title: "Senior Operations Manager",
    quote: "The coaching experience completely transformed how I approach my career and leadership. I now operate with conviction.",
    stat: "Promoted in 6 Mo",
  },
];

const VideoTestimonialCards = () => {
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  return (
    <section className="py-16 md:py-20 bg-gradient-to-b from-background to-muted/20" aria-label="Video testimonials">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body mb-2">
            Real Leaders, Real Results
          </p>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">
            Watch the <span className="text-gradient">transformations</span>
          </h2>
          {/* Stacked avatar photos */}
          <div className="flex items-center justify-center mt-4 gap-1">
            <div className="flex -space-x-3">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="w-9 h-9 rounded-full border-2 border-background bg-accent/20 flex items-center justify-center"
                >
                  <span className="text-xs font-bold text-accent">
                    {["TJ", "MT", "DR", "KW", "SM"][i]}
                  </span>
                </div>
              ))}
            </div>
            <div className="ml-3 text-left">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-primary text-primary" />
              ))}
            </div>
              <p className="text-xs text-muted-foreground font-body">
                <span className="font-semibold text-foreground">500+</span> leaders coached worldwide
              </p>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {heroTestimonials.map((t) => (
            <div
              key={t.name}
              className="bg-card border border-border/50 rounded-2xl overflow-hidden hover:border-accent/30 transition-all group"
            >
              {/* Video thumbnail */}
              <div className="relative aspect-video bg-muted">
                <AnimatePresence mode="wait">
                  {activeVideo === t.name ? (
                    <motion.iframe
                      key="iframe"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      src={`https://www.youtube.com/embed/${t.videoId}?autoplay=1`}
                      className="absolute inset-0 w-full h-full"
                      frameBorder="0"
                      allow="autoplay; encrypted-media"
                      allowFullScreen
                      title={`Testimonial – ${t.name}`}
                    />
                  ) : (
                    <motion.button
                      key="thumb"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      onClick={() => setActiveVideo(t.name)}
                      className="absolute inset-0 w-full h-full cursor-pointer"
                      aria-label={`Play ${t.name}'s testimonial`}
                    >
                      <img
                        src={`https://img.youtube.com/vi/${t.videoId}/mqdefault.jpg`}
                        alt={`${t.name} video testimonial`}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        width="320"
                        height="180"
                      />
                      <div className="absolute inset-0 bg-foreground/30 flex items-center justify-center group-hover:bg-foreground/40 transition-colors">
                        <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center shadow-xl">
                          <Play className="w-6 h-6 text-accent-foreground ml-0.5" />
                        </div>
                      </div>
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>

              {/* Content */}
              <div className="p-5">
                <div className="inline-block px-2.5 py-1 rounded-full bg-accent/10 text-accent text-xs font-bold mb-3">
                  {t.stat}
                </div>
                <blockquote className="text-sm text-foreground font-body leading-relaxed mb-3">
                  "{t.quote}"
                </blockquote>
                <div>
                  <p className="font-heading font-bold text-foreground text-sm">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.title}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default VideoTestimonialCards;
