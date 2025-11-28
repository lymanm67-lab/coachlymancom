import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Flame, Users, Heart } from "lucide-react";

const workshops = [
  {
    icon: Users,
    title: "Fireside Chats for Agency Owners, HR, and Compliance Officers",
    description: "A relaxed, interactive conversation that feels like a virtual fireplace chat while we unpack people-centered compliance, templates, and real-world fixes.",
  },
  {
    icon: Flame,
    title: "Focus & Performance Fireside Talks for Executives and Entrepreneurs",
    description: "An energizing, conversational format focused on clarity, discipline, and repeatable focus habits.",
  },
  {
    icon: Heart,
    title: "Fireside Talks and Workshops for Greek Life and Church Leaders",
    description: "A casual, chat-style session with Scripture, real stories, and open Q&A for faith communities.",
  },
];

const Speaking = () => {
  return (
    <section id="training" className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Speaking & Workshops
          </h2>
          <p className="text-xl text-muted-foreground">
            Interactive sessions designed to inspire, equip, and transform your team or organization
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {workshops.map((workshop, index) => {
            const Icon = workshop.icon;
            return (
              <Card key={index} className="group hover:shadow-[var(--shadow-elegant)] transition-all duration-300 hover:-translate-y-2">
                <CardHeader>
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-accent" />
                  </div>
                  <CardTitle className="text-xl leading-tight">{workshop.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{workshop.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
        
        <div className="text-center mt-12">
          <Button size="lg" className="bg-accent hover:bg-accent/90 text-white">
            Book Dr. Lyman to Speak
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Speaking;
