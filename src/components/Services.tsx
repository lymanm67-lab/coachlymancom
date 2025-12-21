import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Target, Heart, Shield, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const services = [
  {
    icon: Target,
    title: "Focused Driven Coaching™",
    tagline: "Clarity. Discipline. Purpose.",
    description: "Focused Driven Coaching™ helps professionals and leaders cut through distractions, choose what really matters, and act on it. You will learn to protect your focus, follow through on your priorities, and align your daily decisions with your deepest values.",
    link: "/focus-driven-coaching",
    cta: "Grow My Focus and Leadership",
  },
  {
    icon: Heart,
    title: "Sacred Greeks Movement™",
    tagline: "Redeeming Culture Through Scripture and Community",
    description: "Sacred Greeks Movement™ serves believers in Black Greek Letter Organizations who want to honor Jesus without abandoning their letters. If you have wrestled with guilt, confusion, or pressure to denounce, you are not alone.",
    link: "/sacred-greeks",
    cta: "Help Me Align Faith and Greek Life",
  },
  {
    icon: Shield,
    title: "Focused Driven Compliance™",
    tagline: "Where People and Compliance Align",
    description: "Focused Driven Compliance Advisors™ supports agency owners, HR professionals, and organizational leaders who want to protect their license and their people. We help you understand the rules, close the gaps, and respond wisely.",
    link: "/focused-driven-compliance",
    cta: "I Need Compliance Support",
  },
  {
    icon: Sparkles,
    title: "Shattered Masks Journey",
    tagline: "Stop Performing. Start Healing.",
    description: "For high achievers who are tired of pretending everything is fine. A space for identity work, honest inner reflection, and healing for those who feel like they're always 'on.'",
    link: "https://www.shatteredmasks.com",
    external: true,
    cta: "Begin My Healing Journey",
  },
];

const Services = () => {
  return (
    <section id="what-we-do" className="py-24 bg-dark-section">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-4xl mx-auto mb-16">
          <h2 className="font-heading text-4xl md:text-5xl font-bold mb-6 text-dark-section-foreground">
            Choose your path to clarity
          </h2>
          <p className="text-xl text-dark-section-foreground/80 leading-relaxed font-body">
            We help leaders, teams, and organizations align faith, structure, and focus to create excellence that lasts.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <Card 
                key={index}
                className="group bg-card/5 backdrop-blur-sm border-dark-section-foreground/10 hover:border-accent/30 transition-all duration-300"
              >
                <CardHeader>
                  <div className="flex items-center gap-4 mb-2">
                    <div className="w-12 h-12 rounded-lg bg-accent/20 flex items-center justify-center group-hover:bg-accent/30 transition-colors">
                      <Icon className="w-6 h-6 text-accent" />
                    </div>
                    <div>
                      <CardTitle className="text-xl text-dark-section-foreground font-heading">
                        {service.title}
                      </CardTitle>
                      <p className="text-sm font-medium italic text-accent font-body">
                        {service.tagline}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <CardDescription className="text-base leading-relaxed text-dark-section-foreground/70 font-body">
                    {service.description}
                  </CardDescription>
                  {'external' in service && service.external ? (
                    <a 
                      href={service.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-block"
                    >
                      <Button className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold">
                        {service.cta}
                      </Button>
                    </a>
                  ) : (
                    <Link to={service.link}>
                      <Button className="bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold">
                        {service.cta}
                      </Button>
                    </Link>
                  )}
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