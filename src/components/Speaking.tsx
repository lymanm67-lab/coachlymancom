import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Flame, Users, Heart, ExternalLink } from "lucide-react";
import speakingImg from "@/assets/speaking-workshop.jpg";

const workshops = [
  {
    icon: Users,
    title: "Fireside Chats for Agency Owners, HR, and Compliance Officers",
    description: "A relaxed, interactive conversation that feels like a virtual fireplace chat while we unpack people-centered compliance, templates, and real-world fixes.",
    cta: "Schedule a Consultation",
  },
  {
    icon: Flame,
    title: "Focus & Performance Fireside Talks for Executives and Entrepreneurs",
    description: "An energizing, conversational format that feels like a virtual fireside chat, focused on clarity, discipline, and repeatable focus habits.",
    cta: "Start Your Coaching Journey",
  },
  {
    icon: Heart,
    title: "Fireside Talks and Workshops for Greek Life and Church Leaders",
    description: "A casual, chat-style session that feels like a conversation around a virtual fireplace, with Scripture, real stories, and open Q&A.",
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
    <section id="training" className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Hero banner for Speaking */}
        <div className="relative rounded-2xl overflow-hidden mb-16 max-w-6xl mx-auto">
          <img 
            src={speakingImg} 
            alt="Dr. Lyman Montgomery speaking at a leadership workshop" 
            className="w-full h-64 md:h-80 object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/70 to-foreground/40 flex items-center">
            <div className="px-8 md:px-12 max-w-2xl">
              <h2 className="font-heading text-3xl md:text-5xl font-bold mb-4 text-background">
                Speaking & Workshops
              </h2>
              <p className="text-lg md:text-xl text-background/80 font-body">
                Interactive sessions designed to inspire, equip, and transform your team or organization
              </p>
            </div>
          </div>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {workshops.map((workshop, index) => {
            const Icon = workshop.icon;
            return (
              <Card key={index} className="group hover:shadow-[var(--shadow-elegant)] transition-all duration-300 hover:-translate-y-2 border-2 border-border hover:border-accent/30">
                <CardHeader>
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Icon className="w-7 h-7 text-accent" />
                  </div>
                  <CardTitle className="font-heading text-xl leading-tight">{workshop.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground font-body">{workshop.description}</p>
                  <Button 
                    onClick={workshop.speakerForm ? openSpeakerForm : openCalendly}
                    className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold"
                  >
                    {workshop.cta}
                    <ExternalLink className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Speaking;