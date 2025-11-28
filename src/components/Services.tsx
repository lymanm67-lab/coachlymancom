import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Target, Heart, Shield, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const services = [
  {
    icon: Target,
    title: "Focused Driven Coaching™",
    tagline: "Clarity. Discipline. Purpose.",
    description: "Cut through distractions, choose what really matters, and act on it. Learn to protect your focus, follow through on your priorities, and align your daily decisions with your deepest values.",
    link: "/focus-driven-coaching",
  },
  {
    icon: Heart,
    title: "Sacred Greeks Movement™",
    tagline: "Redeeming Culture Through Scripture and Community",
    description: "For believers in Black Greek Letter Organizations who want to honor Jesus without abandoning their letters. Find solid biblical teaching, honest conversations, and practical tools to align faith and Greek life.",
    link: "/sacred-greeks",
  },
  {
    icon: Shield,
    title: "Focused Driven Compliance™",
    tagline: "Where People and Compliance Align",
    description: "For agency owners, HR professionals, and organizational leaders who want to protect their license and their people. Build clear policies, simple systems, and staff who know what to do.",
    link: "/focused-driven-compliance",
  },
  {
    icon: Sparkles,
    title: "Shattered Masks Journey",
    tagline: "Stop Performing. Start Healing.",
    description: "For high achievers who are tired of pretending everything is fine. A space for identity work, honest inner reflection, and healing for those who feel like they're always 'on.'",
    link: "https://www.shatteredmasks.com",
    external: true,
  },
];

const Services = () => {
  return (
    <section id="what-we-do" className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Choose Your Path to Clarity
          </h2>
          <p className="text-xl text-muted-foreground leading-relaxed">
            We help leaders, teams, and organizations align faith, structure, and focus to achieve lasting excellence and sustainable results. Three paths. One purpose.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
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
                  <CardTitle className="text-xl mb-2">{service.title}</CardTitle>
                  <p className="text-sm font-medium italic text-muted-foreground">{service.tagline}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <CardDescription className="text-base leading-relaxed">
                    {service.description}
                  </CardDescription>
                  {'external' in service && service.external ? (
                    <a 
                      href={service.link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-block"
                    >
                      <Button variant="link" className="px-0 text-accent hover:text-accent/80">
                        Learn More →
                      </Button>
                    </a>
                  ) : (
                    <Link to={service.link}>
                      <Button variant="link" className="px-0 text-accent hover:text-accent/80">
                        Learn More →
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
