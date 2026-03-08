import { useState, useCallback, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Play, ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import useEmblaCarousel from "embla-carousel-react";
import { staggerContainer, fadeUp, fadeRight, scaleIn, lineGrow, textReveal } from "@/lib/motion";
import VideoCard from "./testimonials/VideoCard";
import PullQuotes from "./testimonials/PullQuotes";
import { videoTestimonials, featuredVideoId } from "./testimonials/testimonialData";

const Testimonials = () => {
  const [featuredLoaded, setFeaturedLoaded] = useState(false);
  const featured = videoTestimonials.find((v) => v.id === featuredVideoId)!;
  const carouselVideos = videoTestimonials.filter((v) => v.id !== featuredVideoId);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    slidesToScroll: 1,
    containScroll: "trimSnaps",
    breakpoints: {
      "(min-width: 640px)": { slidesToScroll: 2 },
      "(min-width: 1024px)": { slidesToScroll: 3 },
    },
  });

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <section className="py-24 md:py-32 bg-dark-section text-dark-section-foreground relative overflow-hidden" aria-label="Success stories and testimonials">
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/8 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="mb-16"
          >
            <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full" />
            <motion.h2 variants={textReveal} className="font-heading text-4xl md:text-5xl font-bold leading-tight mb-4">
              Hear From Real Clients
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-dark-section-foreground/70 font-body max-w-2xl">
              Watch the transformations. Read the testimonials. See why leaders trust Dr. Lyman.
            </motion.p>
          </motion.div>

          {/* Featured video + pull quote */}
          <div className="grid lg:grid-cols-5 gap-8 mb-16">
            <motion.div
              variants={scaleIn}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="lg:col-span-3"
            >
              <Card className="overflow-hidden border-2 border-accent/20">
                <CardContent className="p-0">
                  <div className="relative aspect-video bg-muted">
                    {featuredLoaded ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${featuredVideoId}?autoplay=1`}
                        className="absolute inset-0 w-full h-full"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title={`Client Testimonial – ${featured.name}`}
                      />
                    ) : (
                      <button onClick={() => setFeaturedLoaded(true)} className="absolute inset-0 w-full h-full cursor-pointer group" aria-label="Play featured video testimonial">
                        <img src={`https://img.youtube.com/vi/${featuredVideoId}/hqdefault.jpg`} alt={`Video testimonial – ${featured.name}`} className="w-full h-full object-cover" loading="lazy" width="480" height="360" />
                        <div className="absolute inset-0 bg-foreground/30 flex items-center justify-center group-hover:bg-foreground/40 transition-colors">
                          <motion.div
                            whileHover={{ scale: 1.15 }}
                            transition={{ type: "spring", stiffness: 300, damping: 15 }}
                            className="w-20 h-20 rounded-full bg-accent flex items-center justify-center shadow-2xl"
                          >
                            <Play className="w-8 h-8 text-accent-foreground ml-1" />
                          </motion.div>
                        </div>
                      </button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              variants={fadeRight}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="lg:col-span-2 flex flex-col justify-center"
            >
              <div className="w-10 h-10 text-accent/20 mb-4">
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.58 8C1 8 1 12 1 12s0 4 3.58 4c1.07 0 1.89-.63 2.42-1.15V16c0 2.21-1.79 4-4 4v2c3.31 0 6-2.69 6-6V8H4.58zm11 0C12 8 12 12 12 12s0 4 3.58 4c1.07 0 1.89-.63 2.42-1.15V16c0 2.21-1.79 4-4 4v2c3.31 0 6-2.69 6-6V8h-4.42z"/></svg>
              </div>
              <blockquote className="font-heading text-xl md:text-2xl font-bold leading-snug mb-6 text-dark-section-foreground/90 break-words">
                "{featured.transcript}"
              </blockquote>
              <div>
                <p className="font-bold">{featured.name}</p>
                <p className="text-sm text-dark-section-foreground/60">{featured.title}</p>
                <p className="text-sm text-accent font-medium mt-1">Leadership Coaching Client</p>
              </div>
            </motion.div>
          </div>

          {/* Video testimonials carousel */}
          <div className="mb-16">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading text-lg font-bold text-dark-section-foreground/80">More Success Stories</h3>
              <div className="flex gap-2">
                <button
                  onClick={() => emblaApi?.scrollPrev()}
                  disabled={!canPrev}
                  className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-dark-section-foreground/60 hover:text-accent hover:border-accent/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  aria-label="Previous testimonials"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => emblaApi?.scrollNext()}
                  disabled={!canNext}
                  className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-dark-section-foreground/60 hover:text-accent hover:border-accent/40 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  aria-label="Next testimonials"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="overflow-hidden" ref={emblaRef}>
              <div className="flex gap-4">
                {carouselVideos.map((v) => (
                  <div key={v.id} className="flex-[0_0_80%] sm:flex-[0_0_48%] lg:flex-[0_0_32%] min-w-0">
                    <VideoCard video={v} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Pull quotes strip */}
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <PullQuotes />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
