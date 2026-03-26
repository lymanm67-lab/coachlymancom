import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";
import { Play, Star } from "lucide-react";
import { useState } from "react";

const videoTestimonials = [
  {
    name: "Regional Agency Director",
    role: "DODD Provider",
    quote: "My agency finally has the structure and compliance systems to grow with confidence.",
    focus: "Compliance & Growth",
    thumbnail: "🎥",
  },
  {
    name: "Executive Coach",
    role: "Coaching Client",
    quote: "The I WILL framework changed how I approach every coaching session.",
    focus: "Coaching Transformation",
    thumbnail: "🎥",
  },
  {
    name: "Pastor & Ministry Leader",
    role: "Sacred Greeks Member",
    quote: "Dr. Lyman helped me see that faith and Greek life can coexist beautifully.",
    focus: "Faith-Based Leadership",
    thumbnail: "🎥",
  },
  {
    name: "Healthcare Executive",
    role: "Leadership Coaching",
    quote: "I went from dreading audits to welcoming them. Everything changed.",
    focus: "Systems & Leadership",
    thumbnail: "🎥",
  },
];

const VideoTestimonials = () => {
  const [activeVideo, setActiveVideo] = useState<number | null>(null);

  return (
    <section className="py-16 md:py-24 bg-muted/20" aria-label="Video testimonials">
      <div className="container mx-auto px-4">
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="max-w-6xl mx-auto space-y-10"
        >
          <div className="text-center space-y-4">
            <motion.p variants={fadeUp} className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body">
              Transformation Stories
            </motion.p>
            <motion.h2 variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-foreground">
              Real Leaders. Real Results.
            </motion.h2>
            <motion.p variants={fadeUp} className="font-body text-muted-foreground max-w-xl mx-auto">
              Hear directly from clients who have transformed their organizations and leadership.
            </motion.p>
          </div>

          <motion.div variants={fadeUp} className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {videoTestimonials.map((testimonial, i) => (
              <div
                key={testimonial.name}
                className="group rounded-2xl bg-background border border-border/50 overflow-hidden hover:border-accent/30 transition-all hover:shadow-lg"
              >
                <div
                  className="relative aspect-video bg-dark-section flex items-center justify-center cursor-pointer"
                  onClick={() => setActiveVideo(i)}
                >
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[hsl(225,30%,10%,0.6)]" />
                  <div className="relative z-10 w-12 h-12 rounded-full bg-accent/90 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 text-accent-foreground fill-accent-foreground ml-0.5" />
                  </div>
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-3 h-3 fill-accent text-accent" />
                    ))}
                  </div>
                  <p className="font-body text-xs text-foreground/70 italic leading-relaxed line-clamp-2">
                    "{testimonial.quote}"
                  </p>
                  <div>
                    <p className="font-heading text-sm font-bold text-foreground">{testimonial.name}</p>
                    <p className="font-body text-[10px] text-accent">{testimonial.focus}</p>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>

          <motion.div variants={fadeUp} className="flex items-center justify-center gap-6 pt-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-4 h-4 fill-primary text-primary" />
                ))}
              </div>
              <span className="font-bold text-foreground">4.9/5</span>
              <span>from 200+ reviews</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default VideoTestimonials;
