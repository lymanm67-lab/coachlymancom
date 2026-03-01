import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Flame, Users, Heart, ExternalLink, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import speakingImg from "@/assets/speaking-workshop.jpg";

const workshops = [
  {
    icon: Users,
    title: "Fireside Chats for Agency Owners, HR & Compliance Officers",
    description: "A relaxed, interactive conversation that feels like a virtual fireplace chat while we unpack people-centered compliance, templates, and real-world fixes.",
    cta: "Schedule a Consultation",
  },
  {
    icon: Flame,
    title: "Focus & Performance Fireside Talks for Executives",
    description: "An energizing, conversational format focused on clarity, discipline, and repeatable focus habits for high-performing leaders.",
    cta: "Start Your Coaching Journey",
  },
  {
    icon: Heart,
    title: "Fireside Talks & Workshops for Greek Life & Church Leaders",
    description: "A casual, chat-style session with Scripture, real stories, and open Q&A — transformative for chapters and congregations.",
    cta: "Book Dr. Lyman to Speak",
    speakerForm: true,
  },
];

const CALENDLY_URL = "https://calendly.com/coachlyman";
const SPEAKER_FORM_URL = "https://forms.gle/oKdu9G8QG44kKuZZ6";

const Speaking = () => {
  const openCalendly = () => {
    window.open(CALENDLY_URL, "_blank", "noopener,noreferrer");
  };

  const openSpeakerForm = () => {
    window.open(SPEAKER_FORM_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <section id="training" className="py-28 bg-muted/30 relative overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Hero banner */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative rounded-3xl overflow-hidden mb-16 max-w-6xl mx-auto"
        >
          <img 
            src={speakingImg} 
            alt="Dr. Lyman Montgomery speaking at a leadership workshop" 
            className="w-full h-72 md:h-96 object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[hsl(220,25%,8%/0.95)] via-[hsl(220,25%,8%/0.8)] to-[hsl(220,25%,8%/0.4)] flex items-center">
            <div className="px-8 md:px-14 max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary mb-4 font-body">Engage & Transform</p>
              <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-4 text-[hsl(30,15%,95%)]">
                Speaking &<br />
                <span className="text-gradient">Workshops</span>
              </h2>
              <p className="text-lg md:text-xl text-[hsl(30,15%,95%/0.7)] font-body max-w-lg">
                Interactive sessions designed to inspire, equip, and transform your team or organization
              </p>
            </div>
          </div>
        </motion.div>
        
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {workshops.map((workshop, index) => {
            const Icon = workshop.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="group h-full border-2 border-border hover:border-primary/40 transition-all duration-500 hover:shadow-[var(--shadow-dramatic)] hover:-translate-y-2 overflow-hidden relative">
                  {/* Top accent */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-secondary transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
                  <CardHeader className="pb-4">
                    <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-primary/20 transition-all duration-300">
                      <Icon className="w-7 h-7 text-primary" />
                    </div>
                    <CardTitle className="font-heading text-xl leading-tight">{workshop.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 flex flex-col flex-1">
                    <p className="text-muted-foreground font-body flex-1">{workshop.description}</p>
                    <Button 
                      onClick={workshop.speakerForm ? openSpeakerForm : openCalendly}
                      className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold group/btn"
                    >
                      {workshop.cta}
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform duration-300 group-hover/btn:translate-x-1" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Speaking;
