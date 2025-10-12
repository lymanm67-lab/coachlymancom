import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Target, BookOpen, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";

const services = [
  {
    icon: Target,
    title: "Focus-Driven Coaching",
    tagline: "Unlock Clarity. Cultivate Discipline. Live with Purpose.",
    description: "Take control of your life with personalized coaching designed to sharpen your focus, boost productivity, and create sustainable habits that lead to real transformation.",
    link: "/focus-driven-coaching",
  },
  {
    icon: BookOpen,
    title: "Focus-Driven Story Casting",
    tagline: "From Blank Page to Published Impact.",
    description: "Whether you're writing your first book or refining your next one, get expert guidance to structure your ideas, conquer writer's block, and finally bring your message to life.",
    link: "/focus-driven-authorship",
  },
  {
    icon: Briefcase,
    title: "Focused-Driven Consulting",
    tagline: "Structure. Strategy. Scalable Success.",
    description: "Simplify your business operations, build systems that drive profitability, and scale with clarity and confidence. Perfect for compliance-focused organizations and purpose-driven entrepreneurs.",
    link: "/focused-driven-consulting",
  },
];

const Services = () => {
  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            What We Do
          </h2>
          <p className="text-xl text-muted-foreground leading-relaxed">
            Whether you're looking to elevate your life, publish your story, or grow your business with clarity and confidence — there's a Focus Driven Solution designed for you.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <Card 
                key={index}
                className="group hover:shadow-[var(--shadow-elegant)] transition-all duration-300 hover:-translate-y-2 border-2 hover:border-accent/30"
              >
                <CardHeader>
                  <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <CardTitle className="text-2xl mb-2">{service.title}</CardTitle>
                  <p className="text-sm font-medium italic text-muted-foreground">{service.tagline}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <CardDescription className="text-base leading-relaxed">
                    {service.description}
                  </CardDescription>
                  <Button variant="link" className="px-0 text-accent hover:text-accent/80">
                    Learn More →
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

export default Services;
