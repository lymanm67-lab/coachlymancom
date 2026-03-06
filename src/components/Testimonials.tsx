import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Quote, Play } from "lucide-react";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, fadeRight, scaleIn, lineGrow, textReveal } from "@/lib/motion";
import { useMagneticHover } from "@/hooks/useMagneticHover";

const videoTestimonials = [
  { id: "AcAdNtcWZ3M", title: "Client Testimonial" },
  { id: "lDBaJCenvnU", title: "Client Testimonial" },
  { id: "Ske3dBM4qc4", title: "Client Testimonial" },
  { id: "6jPG8bFetCE", title: "Client Testimonial" },
  { id: "yZwVIMR7AI8", title: "Client Testimonial" },
  { id: "38pukest3b8", title: "Client Testimonial" },
  { id: "v8c290Q3YzM", title: "Client Testimonial" },
  { id: "miB-WXNxeks", title: "Client Testimonial" },
];

const VideoCard = ({ video }: { video: typeof videoTestimonials[0] }) => {
  const [loaded, setLoaded] = useState(false);
  return (
    <Card className="overflow-hidden border border-border/50 hover:border-accent/30 transition-all duration-300 bg-card/80 backdrop-blur-sm">
      <CardContent className="p-0">
        <div className="relative aspect-video bg-muted">
          {loaded ? (
            <iframe
              src={`https://www.youtube.com/embed/${video.id}?autoplay=1`}
              className="absolute inset-0 w-full h-full"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={video.title}
            />
          ) : (
            <button
              onClick={() => setLoaded(true)}
              className="absolute inset-0 w-full h-full cursor-pointer group"
              aria-label={`Play ${video.title}`}
            >
              <img
                src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`}
                alt={video.title}
                className="w-full h-full object-cover"
                loading="lazy"
                width="480"
                height="360"
              />
              <div className="absolute inset-0 bg-foreground/30 flex items-center justify-center group-hover:bg-foreground/40 transition-colors">
                <motion.div
                  whileHover={{ scale: 1.15 }}
                  transition={{ type: "spring", stiffness: 300, damping: 15 }}
                  className="w-12 h-12 rounded-full bg-accent flex items-center justify-center shadow-lg"
                >
                  <Play className="w-5 h-5 text-accent-foreground ml-0.5" />
                </motion.div>
              </div>
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

const testimonials = [
  { quote: "The coaching experience completely transformed how I approach my career and leadership. I went from feeling stuck to having a clear path forward with actionable strategies that actually work.", name: "Jeff T.", title: "Senior Operations Manager", context: "Leadership Coaching Client" },
  { quote: "Dr. Lyman helped me see that my faith and my letters don't have to be at war. For the first time in years, I feel whole — not divided.", name: "Danielle R.", title: "Soror & Youth Pastor", context: "Sacred Greeks Participant" },
  { quote: "We were drowning in compliance issues before working with Dr. Montgomery. Within 90 days, we had clear policies, trained staff, and passed our review with zero citations.", name: "Marcus W.", title: "DODD Agency Owner", context: "FocusOS Compliance Client" },
  { quote: "I've worked with coaches before, but Dr. Lyman is different. He doesn't just motivate — he equips. I now lead with clarity, confidence, and conviction.", name: "Tanya S.", title: "Nonprofit Executive Director", context: "Focused Driven Coaching Client" },
  { quote: "His workshop on identity and leadership was the most impactful two hours our fraternity chapter has experienced. Real, raw, and rooted in truth.", name: "Brandon K.", title: "Chapter President, Omega Psi Phi", context: "Speaking & Workshop Attendee" },
];

const TestimonialCard = ({ t, i }: { t: typeof testimonials[0]; i: number }) => {
  const { springX, springY, handleMouseMove, handleMouseLeave } = useMagneticHover(0.1);
  return (
    <motion.div
      variants={fadeUp}
      className={i % 2 === 1 ? "lg:mt-8" : ""}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div style={{ x: springX, y: springY }}>
        <Card className="border border-border/50 hover:border-accent/30 hover:shadow-md transition-all duration-300 h-full bg-card/80 backdrop-blur-sm">
          <CardContent className="pt-6 flex flex-col h-full">
            <div className="w-8 h-0.5 bg-accent mb-4" />
            <p className="text-muted-foreground italic leading-relaxed flex-1 mb-6 font-body text-sm">"{t.quote}"</p>
            <div className="border-t border-border/50 pt-4">
              <p className="font-bold text-sm">{t.name}</p>
              <p className="text-xs text-muted-foreground">{t.title}</p>
              <p className="text-xs text-accent font-medium mt-1">{t.context}</p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
};

const Testimonials = () => {
  const [videoLoaded, setVideoLoaded] = useState(false);

  return (
    <section className="py-28 bg-background relative overflow-hidden" aria-label="Success stories and testimonials">
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/8 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-6xl mx-auto mb-20"
        >
          <div className="grid lg:grid-cols-2 gap-8 items-end">
            <div>
              <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full" />
              <motion.h2 variants={textReveal} className="font-heading text-4xl md:text-5xl font-bold leading-tight">
                Success Stories
              </motion.h2>
            </div>
            <motion.p variants={fadeUp} className="text-lg text-muted-foreground font-body leading-relaxed lg:pb-2">
              Real transformations from people who invested in their growth
            </motion.p>
          </div>
        </motion.div>

        {/* Featured + video */}
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-8 mb-16">
          <motion.div
            variants={scaleIn}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <Card className="overflow-hidden border-2 h-full">
              <CardContent className="p-0 h-full">
                <div className="relative aspect-video bg-muted h-full min-h-[280px]">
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
                    <button onClick={() => setVideoLoaded(true)} className="absolute inset-0 w-full h-full cursor-pointer group" aria-label="Play video testimonial">
                      <img src="https://img.youtube.com/vi/6jPG8bFetCE/hqdefault.jpg" alt="Video testimonial thumbnail – Dr. Lyman Montgomery client success stories" className="w-full h-full object-cover" loading="lazy" width="480" height="360" />
                      <div className="absolute inset-0 bg-foreground/30 flex items-center justify-center group-hover:bg-foreground/40 transition-colors">
                        <motion.div
                          whileHover={{ scale: 1.15 }}
                          transition={{ type: "spring", stiffness: 300, damping: 15 }}
                          className="w-16 h-16 rounded-full bg-accent flex items-center justify-center shadow-lg"
                        >
                          <Play className="w-7 h-7 text-accent-foreground ml-1" />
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
            className="flex flex-col justify-center"
          >
            <Quote className="w-12 h-12 text-accent/20 mb-6" />
            <blockquote className="font-heading text-lg sm:text-2xl md:text-3xl font-bold leading-snug mb-8 text-foreground/90 break-words">
              "{testimonials[0].quote}"
            </blockquote>
            <div>
              <p className="font-bold text-lg">{testimonials[0].name}</p>
              <p className="text-muted-foreground">{testimonials[0].title}</p>
              <p className="text-sm text-accent font-medium mt-1">{testimonials[0].context}</p>
            </div>
          </motion.div>
        </div>

        {/* Remaining cards with magnetic hover */}
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="max-w-6xl mx-auto grid md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {testimonials.slice(1).map((t, i) => (
            <TestimonialCard key={i} t={t} i={i} />
          ))}
        </motion.div>

        {/* Video testimonials grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="max-w-6xl mx-auto mt-20"
        >
          <div className="mb-10">
            <div className="w-8 h-0.5 bg-accent mb-4" />
            <h3 className="font-heading text-2xl md:text-3xl font-bold">Hear It From Them</h3>
            <p className="text-muted-foreground font-body mt-2">Real clients, real stories, real results</p>
          </div>
          <motion.div
            variants={staggerContainer(0.08)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {videoTestimonials.map((v) => (
              <motion.div key={v.id} variants={fadeUp}>
                <VideoCard video={v} />
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;
