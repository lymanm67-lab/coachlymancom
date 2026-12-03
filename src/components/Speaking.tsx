import { Button } from "@/components/ui/button";
import { Flame, Users, Heart, ArrowRight } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { staggerContainer, fadeUp, textReveal, lineGrow, buttonSpring } from "@/lib/motion";
import speakingImg from "@/assets/speaking-workshop.jpg";

const MotionButton = motion.create(Button);

const workshops = [
  {
    icon: Users,
    title: "Agency Owners, HR & Compliance Officers",
    format: "Fireside Chat",
    description: "A relaxed, interactive conversation that feels like a virtual fireplace chat while we unpack people-centered compliance, templates, and real-world fixes.",
    cta: "Schedule a Consultation",
  },
  {
    icon: Flame,
    title: "Executives & Entrepreneurs",
    format: "Performance Talk",
    description: "An energizing, conversational format focused on clarity, discipline, and repeatable focus habits for peak performance.",
    cta: "Start Your Coaching Journey",
  },
  {
    icon: Heart,
    title: "Greek Life & Church Leaders",
    format: "Workshop",
    description: "A casual, chat-style session with Scripture, real stories, and open Q&A — rooted in truth and built for transformation.",
    cta: "Book Dr. Lyman to Speak",
    speakerForm: true,
  },
];

const CALENDLY_URL = "https://koalendar.com/e/meet-with-lyman-montgomery";
const SPEAKER_FORM_URL = "https://forms.gle/oKdu9G8QG44kKuZZ6";

const Speaking = () => {
  const bannerRef = useRef<HTMLDivElement>(null!);
  const { scrollYProgress } = useScroll({ target: bannerRef, offset: ["start end", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 80]);

  return (
    <section id="training" className="py-0 bg-muted/30 overflow-hidden" aria-label="Speaking engagements and workshops">
      {/* Full-bleed hero banner with parallax */}
      <div ref={bannerRef} className="relative h-[40vh] min-h-[320px] overflow-hidden">
        <motion.img
          src={speakingImg}
          alt="Dr. Lyman Montgomery speaking at a leadership workshop"
          className="absolute inset-0 w-full h-full object-cover scale-110"
          style={{ y: bgY }}
          loading="lazy"
          width={1920}
          height={1080}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-muted/100 via-foreground/60 to-foreground/30" />
        <div className="absolute inset-0 flex items-center">
          <div className="container mx-auto px-4">
            <motion.div
              variants={staggerContainer(0.1)}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="max-w-2xl"
            >
              <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full" />
              <motion.h2 variants={textReveal} className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold text-dark-section-foreground">
                Speaking & Workshops
              </motion.h2>
              <motion.p variants={fadeUp} className="text-lg md:text-xl text-dark-section-foreground/80 font-body mt-4">
                Interactive sessions designed to inspire, equip, and transform
              </motion.p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Alternating editorial blocks */}
      <div className="container mx-auto px-4 py-20">
        <motion.div
          variants={staggerContainer(0.12)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="max-w-6xl mx-auto space-y-0"
        >
          {workshops.map((workshop, index) => {
            const Icon = workshop.icon;
            const isEven = index % 2 === 0;
            const url = workshop.speakerForm ? SPEAKER_FORM_URL : CALENDLY_URL;

            return (
              <motion.div
                key={index}
                variants={fadeUp}
                className={`grid md:grid-cols-12 gap-8 items-center py-12 ${index !== workshops.length - 1 ? "border-b border-border/50" : ""}`}
              >
                <div className={`md:col-span-2 ${isEven ? "" : "md:order-last"}`}>
                  <div className="flex md:flex-col items-center md:items-start gap-4">
                    <span className="text-6xl font-heading font-bold text-foreground/[0.06]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ type: "spring", stiffness: 300, damping: 15 }}
                      className="w-14 h-14 rounded-xl bg-accent/10 flex items-center justify-center"
                    >
                      <Icon className="w-7 h-7 text-accent" />
                    </motion.div>
                  </div>
                </div>

                <div className={`md:col-span-6 space-y-4 ${isEven ? "" : "md:order-first"}`}>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent font-body">{workshop.format}</p>
                  <h3 className="font-heading text-2xl md:text-3xl font-bold leading-tight">{workshop.title}</h3>
                  <p className="text-muted-foreground font-body text-lg leading-relaxed">{workshop.description}</p>
                </div>

                <div className="md:col-span-4 flex md:justify-end">
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    <MotionButton
                      {...buttonSpring}
                      className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold group"
                    >
                      {workshop.cta}
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                    </MotionButton>
                  </a>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

export default Speaking;
