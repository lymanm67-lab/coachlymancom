import { Button } from "@/components/ui/button";
import { Flame, Users, Heart, ExternalLink, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import speakingImg from "@/assets/speaking-workshop.jpg";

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

const CALENDLY_URL = "https://calendly.com/coachlyman";
const SPEAKER_FORM_URL = "https://forms.gle/oKdu9G8QG44kKuZZ6";

const Speaking = () => {
  return (
    <section id="training" className="py-0 bg-muted/30 overflow-hidden">
      {/* Full-bleed hero banner */}
      <div className="relative h-[40vh] min-h-[320px]">
        <img
          src={speakingImg}
          alt="Dr. Lyman Montgomery speaking at a leadership workshop"
          className="absolute inset-0 w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-muted/100 via-foreground/60 to-foreground/30" />
        <div className="absolute inset-0 flex items-center">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl">
              <div className="w-12 h-1 bg-accent mb-6 rounded-full" />
              <h2 className="font-heading text-4xl md:text-5xl lg:text-display-lg font-bold text-background">
                Speaking & Workshops
              </h2>
              <p className="text-lg md:text-xl text-background/80 font-body mt-4">
                Interactive sessions designed to inspire, equip, and transform
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Alternating editorial blocks */}
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto space-y-0">
          {workshops.map((workshop, index) => {
            const Icon = workshop.icon;
            const isEven = index % 2 === 0;
            const url = workshop.speakerForm ? SPEAKER_FORM_URL : CALENDLY_URL;

            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`grid md:grid-cols-12 gap-8 items-center py-12 ${index !== workshops.length - 1 ? "border-b border-border/50" : ""}`}
              >
                {/* Number + icon */}
                <div className={`md:col-span-2 ${isEven ? "" : "md:order-last"}`}>
                  <div className="flex md:flex-col items-center md:items-start gap-4">
                    <span className="text-6xl font-heading font-bold text-foreground/[0.06]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="w-14 h-14 rounded-xl bg-accent/10 flex items-center justify-center">
                      <Icon className="w-7 h-7 text-accent" />
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className={`md:col-span-6 space-y-4 ${isEven ? "" : "md:order-first"}`}>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent font-body">{workshop.format}</p>
                  <h3 className="font-heading text-2xl md:text-3xl font-bold leading-tight">{workshop.title}</h3>
                  <p className="text-muted-foreground font-body text-lg leading-relaxed">{workshop.description}</p>
                </div>

                {/* CTA */}
                <div className="md:col-span-4 flex md:justify-end">
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    <Button className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold group">
                      {workshop.cta}
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </a>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Speaking;
