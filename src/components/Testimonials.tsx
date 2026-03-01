import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Quote, Play, Star } from "lucide-react";
import { motion } from "framer-motion";

const testimonials = [
  {
    quote: "The coaching experience completely transformed how I approach my career and leadership. I went from feeling stuck to having a clear path forward with actionable strategies that actually work.",
    name: "Jeff T.",
    title: "Senior Operations Manager",
    context: "Leadership Coaching Client",
    featured: true,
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
  const featured = testimonials.find(t => t.featured);
  const others = testimonials.filter(t => !t.featured);

  return (
    <section className="py-28 bg-gradient-to-b from-muted/30 via-background to-muted/30 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary mb-4 font-body">Real Results</p>
          <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-4">
            Success <span className="text-gradient">Stories</span>
          </h2>
          <p className="text-xl text-muted-foreground font-body">
            Real transformations from leaders who invested in their growth
          </p>
        </motion.div>

        {/* Video + Featured testimonial row */}
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-8 mb-12">
          {/* Video */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Card className="border-2 border-border hover:border-primary/30 transition-all overflow-hidden h-full hover:shadow-[var(--shadow-dramatic)]">
              <CardContent className="p-0 h-full">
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
                      <div className="absolute inset-0 bg-[hsl(220,25%,8%/0.4)] flex items-center justify-center group-hover:bg-[hsl(220,25%,8%/0.5)] transition-colors">
                        <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center shadow-[0_0_40px_hsl(18,85%,52%/0.4)] group-hover:scale-110 transition-transform">
                          <Play className="w-8 h-8 text-secondary-foreground ml-1" />
                        </div>
                      </div>
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Featured testimonial */}
          {featured && (
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="flex"
            >
              <div className="relative rounded-2xl bg-dark-section p-10 flex flex-col justify-center border-2 border-dark-section-foreground/10 overflow-hidden h-full">
                <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
                <div className="flex gap-1 mb-6">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-primary fill-primary" />
                  ))}
                </div>
                <Quote className="w-10 h-10 text-primary/30 mb-4" />
                <p className="text-xl md:text-2xl text-dark-section-foreground font-heading italic leading-relaxed mb-8">
                  "{featured.quote}"
                </p>
                <div>
                  <p className="font-bold text-dark-section-foreground text-lg">{featured.name}</p>
                  <p className="text-dark-section-foreground/60 font-body">{featured.title}</p>
                  <p className="text-primary font-semibold text-sm mt-1 font-body">{featured.context}</p>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Other testimonials */}
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {others.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <Card className="border-2 border-border hover:border-primary/30 hover:shadow-[var(--shadow-elegant)] transition-all duration-300 h-full group hover:-translate-y-1">
                <CardContent className="pt-6 flex flex-col h-full">
                  <Quote className="w-7 h-7 text-primary/25 mb-3 flex-shrink-0 group-hover:text-primary/40 transition-colors" />
                  <p className="text-muted-foreground italic leading-relaxed flex-1 mb-5 text-sm">
                    "{t.quote}"
                  </p>
                  <div className="border-t border-border pt-4">
                    <p className="font-bold text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.title}</p>
                    <p className="text-xs text-primary font-semibold mt-1">{t.context}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
