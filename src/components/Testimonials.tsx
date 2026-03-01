import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Play, Star } from "lucide-react";
import { motion } from "framer-motion";
import StaggerChildren, { staggerItemVariants } from "@/components/StaggerChildren";

const testimonials = [
  {
    quote: "The coaching experience completely transformed how I approach my career and leadership. I went from feeling stuck to having a clear path forward with actionable strategies that actually work.",
    name: "Jeff T.",
    title: "Senior Operations Manager",
    context: "Leadership Coaching Client",
  },
  {
    quote: "Dr. Lyman helped me see that my faith and my letters don't have to be at war. For the first time in years, I feel whole — not divided.",
    name: "Danielle R.",
    title: "Soror & Youth Pastor",
    context: "Sacred Greeks Participant",
  },
  {
    quote: "We were drowning in compliance issues before working with Dr. Montgomery. Within 90 days, we had clear policies, trained staff, and passed our review with zero citations.",
    name: "Marcus W.",
    title: "DODD Agency Owner",
    context: "FocusOS Compliance Client",
  },
  {
    quote: "I've worked with coaches before, but Dr. Lyman is different. He doesn't just motivate — he equips. I now lead with clarity, confidence, and conviction.",
    name: "Tanya S.",
    title: "Nonprofit Executive Director",
    context: "Focused Driven Coaching Client",
  },
  {
    quote: "His workshop on identity and leadership was the most impactful two hours our fraternity chapter has experienced. Real, raw, and rooted in truth.",
    name: "Brandon K.",
    title: "Chapter President, Omega Psi Phi",
    context: "Speaking & Workshop Attendee",
  },
];

const Testimonials = () => {
  const [videoLoaded, setVideoLoaded] = useState(false);

  return (
    <section className="py-28 bg-warm-100/30 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-accent/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <p className="text-sm uppercase tracking-[0.2em] text-accent font-semibold mb-4">
            Testimonials
          </p>
          <h2 className="mb-4">
            Real <span className="text-gradient">Transformations</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            From people who invested in their growth and saw the results
          </p>
        </div>

        {/* Video */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto mb-20"
        >
          <div className="relative rounded-2xl overflow-hidden shadow-xl border border-border">
            <div className="relative aspect-video bg-muted">
              {videoLoaded ? (
                <iframe
                  src="https://www.youtube.com/embed/6jPG8bFetCE?autoplay=1"
                  className="absolute inset-0 w-full h-full"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title="Client Testimonials – Dr. Lyman Montgomery"
                />
              ) : (
                <button
                  onClick={() => setVideoLoaded(true)}
                  className="absolute inset-0 w-full h-full cursor-pointer group"
                  aria-label="Play video testimonial"
                >
                  <img
                    src="https://img.youtube.com/vi/6jPG8bFetCE/hqdefault.jpg"
                    alt="Video testimonial thumbnail"
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-foreground/30 group-hover:bg-foreground/40 transition-colors flex items-center justify-center">
                    <motion.div
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.95 }}
                      className="w-20 h-20 rounded-full bg-accent/90 flex items-center justify-center shadow-glow-strong"
                    >
                      <Play className="w-8 h-8 text-accent-foreground ml-1" />
                    </motion.div>
                  </div>
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Staggered masonry testimonial grid */}
        <StaggerChildren className="max-w-6xl mx-auto columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6" staggerDelay={0.08}>
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              variants={staggerItemVariants}
              whileHover={{ y: -4, transition: { type: "spring", stiffness: 300 } }}
              className="break-inside-avoid"
            >
              <Card className="border border-border bg-card card-elevated">
                <CardContent className="pt-6">
                  <div className="flex gap-0.5 mb-4">
                    {[...Array(5)].map((_, s) => (
                      <Star key={s} className="w-4 h-4 fill-accent text-accent" />
                    ))}
                  </div>
                  <p className="text-foreground/80 leading-relaxed mb-6">
                    "{t.quote}"
                  </p>
                  <div className="flex items-center gap-3 pt-4 border-t border-border">
                    <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent font-heading text-sm font-bold">
                      {t.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.title}</p>
                      <p className="text-xs text-accent font-medium">{t.context}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </StaggerChildren>
      </div>
    </section>
  );
};

export default Testimonials;
