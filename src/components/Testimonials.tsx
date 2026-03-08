import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Quote, Play } from "lucide-react";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, fadeRight, scaleIn, lineGrow, textReveal } from "@/lib/motion";
import avatarSarah from "@/assets/avatars/avatar-sarah.jpg";
import avatarMarcus from "@/assets/avatars/avatar-marcus.jpg";
import avatarAlexis from "@/assets/avatars/avatar-alexis.jpg";

const videoTestimonials = [
  { id: "AcAdNtcWZ3M", name: "Rev. Angela Harris", title: "Pastor & Community Leader" },
  { id: "lDBaJCenvnU", name: "Darius Coleman", title: "DODD Agency Founder" },
  { id: "Ske3dBM4qc4", name: "Dr. Patricia Owens", title: "University Administrator" },
  { id: "6jPG8bFetCE", name: "Jeff T.", title: "Senior Operations Manager" },
  { id: "yZwVIMR7AI8", name: "Shawn Mitchell", title: "Executive Coach" },
  { id: "38pukest3b8", name: "Kendra Lawson", title: "HR Director, Healthcare" },
  { id: "v8c290Q3YzM", name: "Terrence Grant", title: "Alpha Phi Alpha Member & Author" },
  { id: "miB-WXNxeks", name: "Lisa Chambers", title: "Nonprofit Executive Director" },
  { id: "iXYk6snA1tE", name: "Michael Banks", title: "Ministry Leader & Entrepreneur" },
];

const VideoCard = ({ video }: { video: typeof videoTestimonials[0] }) => {
  const [loaded, setLoaded] = useState(false);
  const label = `${video.name} – ${video.title}`;
  return (
    <Card className="overflow-hidden border border-white/10 hover:border-accent/30 transition-all duration-300 bg-white/5 backdrop-blur-sm">
      <CardContent className="p-0">
        <div className="relative aspect-video bg-muted">
          {loaded ? (
            <iframe
              src={`https://www.youtube.com/embed/${video.id}?autoplay=1`}
              className="absolute inset-0 w-full h-full"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              title={label}
            />
          ) : (
            <button
              onClick={() => setLoaded(true)}
              className="absolute inset-0 w-full h-full cursor-pointer group"
              aria-label={`Play ${label}`}
            >
              <img
                src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`}
                alt={label}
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
        <div className="px-3 py-2.5">
          <p className="font-bold text-sm text-dark-section-foreground truncate">{video.name}</p>
          <p className="text-xs text-dark-section-foreground/60 truncate">{video.title}</p>
        </div>
      </CardContent>
    </Card>
  );
};

const quotes = [
  { quote: "I've worked with coaches before, but Dr. Lyman is different. He doesn't just motivate — he equips. I now lead with clarity, confidence, and conviction.", name: "Tanya S.", title: "Nonprofit Executive Director", context: "Coaching Client", avatar: avatarSarah },
  { quote: "Dr. Lyman helped me see that my faith and my letters don't have to be at war. For the first time in years, I feel whole — not divided.", name: "Danielle R.", title: "Soror & Youth Pastor", context: "Sacred Greeks", avatar: avatarAlexis },
  { quote: "We were drowning in compliance issues. Within 90 days, we had clear policies, trained staff, and passed our review with zero citations.", name: "Marcus W.", title: "DODD Agency Owner", context: "Compliance Client", avatar: avatarMarcus },
];

const Testimonials = () => {
  const [featuredLoaded, setFeaturedLoaded] = useState(false);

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
                        src="https://www.youtube.com/embed/6jPG8bFetCE?autoplay=1"
                        className="absolute inset-0 w-full h-full"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title="Client Testimonials – Dr. Lyman Montgomery"
                      />
                    ) : (
                      <button onClick={() => setFeaturedLoaded(true)} className="absolute inset-0 w-full h-full cursor-pointer group" aria-label="Play featured video testimonial">
                        <img src="https://img.youtube.com/vi/6jPG8bFetCE/hqdefault.jpg" alt="Video testimonial – Dr. Lyman Montgomery" className="w-full h-full object-cover" loading="lazy" width="480" height="360" />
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
              <Quote className="w-10 h-10 text-accent/20 mb-4" />
              <blockquote className="font-heading text-xl md:text-2xl font-bold leading-snug mb-6 text-dark-section-foreground/90 break-words">
                "The coaching experience completely transformed how I approach my career and leadership."
              </blockquote>
              <div>
                <p className="font-bold">Jeff T.</p>
                <p className="text-sm text-dark-section-foreground/60">Senior Operations Manager</p>
                <p className="text-sm text-accent font-medium mt-1">Leadership Coaching Client</p>
              </div>
            </motion.div>
          </div>

          {/* Video testimonials grid */}
          <motion.div
            variants={staggerContainer(0.06)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-16"
          >
            {videoTestimonials.filter(v => v.id !== "6jPG8bFetCE").map((v) => (
              <motion.div key={v.id} variants={fadeUp}>
                <VideoCard video={v} />
              </motion.div>
            ))}
          </motion.div>

          {/* Pull quotes strip */}
          <motion.div
            variants={staggerContainer(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-6"
          >
            {quotes.map((q, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-6 hover:border-accent/30 transition-all duration-300"
              >
                <div className="w-8 h-0.5 bg-accent mb-4" />
                <p className="text-dark-section-foreground/70 italic text-sm leading-relaxed mb-4 font-body">
                  "{q.quote}"
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={q.avatar} alt={q.name} className="w-9 h-9 rounded-full object-cover border border-accent/20" width={36} height={36} loading="lazy" />
                    <div>
                      <p className="font-bold text-sm">{q.name}</p>
                      <p className="text-xs text-dark-section-foreground/60">{q.title}</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-accent bg-accent/10 px-3 py-1 rounded-full">
                    {q.context}
                  </span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
