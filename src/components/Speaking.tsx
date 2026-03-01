import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Flame, Users, Heart, ExternalLink } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import speakingImg from "@/assets/speaking-workshop.jpg";
import StaggerChildren, { staggerItemVariants } from "@/components/StaggerChildren";
import MagneticButton from "@/components/MagneticButton";

const workshops = [
  {
    icon: Users,
    title: "Fireside Chats for Agency Owners, HR & Compliance Officers",
    description: "A relaxed, interactive conversation that unpacks people-centered compliance, templates, and real-world fixes.",
    cta: "Schedule a Consultation",
    number: "01",
  },
  {
    icon: Flame,
    title: "Focus & Performance Fireside Talks for Executives",
    description: "An energizing, conversational format focused on clarity, discipline, and repeatable focus habits.",
    cta: "Start Your Coaching Journey",
    number: "02",
  },
  {
    icon: Heart,
    title: "Workshops for Greek Life and Church Leaders",
    description: "A casual, chat-style session with Scripture, real stories, and open Q&A for faith communities.",
    cta: "Book Dr. Lyman to Speak",
    speakerForm: true,
    number: "03",
  },
];

const CALENDLY_URL = "https://calendly.com/coachlyman";
const SPEAKER_FORM_URL = "https://forms.gle/oKdu9G8QG44kKuZZ6";

const Speaking = () => {
  const openCalendly = () => window.open(CALENDLY_URL, "_blank", "noopener,noreferrer");
  const openSpeakerForm = () => window.open(SPEAKER_FORM_URL, "_blank", "noopener,noreferrer");

  const bannerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ["start end", "end start"],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);

  return (
    <section id="training" className="py-28 bg-background relative overflow-hidden section-glow">
      <div className="container mx-auto px-4">
        {/* Full-bleed hero banner with parallax */}
        <motion.div
          ref={bannerRef}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-2xl overflow-hidden mb-20 max-w-6xl mx-auto shadow-xl"
        >
          <motion.img
            style={{ y: imgY }}
            src={speakingImg}
            alt="Dr. Lyman Montgomery speaking at a leadership workshop"
            className="w-full h-72 md:h-96 object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[hsl(220,15%,8%/0.95)] via-[hsl(220,15%,8%/0.75)] to-transparent flex items-center">
            <div className="px-10 md:px-16 max-w-2xl">
              <p className="text-sm uppercase tracking-[0.2em] text-accent font-semibold mb-3">
                Speaking & Workshops
              </p>
              <h2 className="text-primary-foreground mb-4">
                Interactive Sessions That{" "}
                <span className="text-gradient">Transform</span>
              </h2>
              <p className="text-lg text-primary-foreground/70">
                Designed to inspire, equip, and move your team or organization forward
              </p>
            </div>
          </div>
        </motion.div>

        <StaggerChildren className="max-w-6xl mx-auto grid md:grid-cols-3 gap-6" staggerDelay={0.1}>
          {workshops.map((workshop, index) => {
            const Icon = workshop.icon;
            return (
              <motion.div
                key={index}
                variants={staggerItemVariants}
                whileHover={{ y: -6, transition: { type: "spring", stiffness: 300 } }}
              >
                <Card className="h-full border border-border bg-card card-elevated group relative overflow-hidden">
                  <span className="absolute top-4 right-6 text-5xl font-heading text-muted/60 select-none">
                    {workshop.number}
                  </span>
                  <CardHeader className="relative z-10">
                    <motion.div
                      whileHover={{ rotate: 5, scale: 1.15 }}
                      transition={{ type: "spring", stiffness: 300 }}
                      className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4"
                    >
                      <Icon className="w-6 h-6 text-accent" />
                    </motion.div>
                    <CardTitle className="text-xl leading-tight">{workshop.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-5 relative z-10">
                    <p className="text-muted-foreground leading-relaxed">{workshop.description}</p>
                    <MagneticButton>
                      <Button
                        onClick={workshop.speakerForm ? openSpeakerForm : openCalendly}
                        className="w-full btn-premium font-semibold"
                      >
                        {workshop.cta}
                        <ExternalLink className="w-4 h-4 ml-2" />
                      </Button>
                    </MagneticButton>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </StaggerChildren>
      </div>
    </section>
  );
};

export default Speaking;
