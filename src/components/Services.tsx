import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, Users, TrendingUp, Target } from "lucide-react";

const services = [
  {
    icon: Briefcase,
    title: "Executive Coaching",
    description: "Elevate your leadership skills and navigate complex business challenges with confidence and clarity.",
    color: "from-primary to-primary/70",
  },
  {
    icon: Users,
    title: "Team Development",
    description: "Build high-performing teams that collaborate effectively and achieve exceptional results together.",
    color: "from-secondary to-secondary/70",
  },
  {
    icon: TrendingUp,
    title: "Career Advancement",
    description: "Accelerate your career growth with strategic planning, skill development, and actionable insights.",
    color: "from-accent to-accent/70",
  },
  {
    icon: Target,
    title: "Goal Achievement",
    description: "Set meaningful goals and create sustainable systems to achieve lasting success in all areas of life.",
    color: "from-primary to-secondary",
  },
];

const Services = () => {
  return (
    <section className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Coaching Programs
          </h2>
          <p className="text-xl text-muted-foreground">
            Comprehensive solutions designed to unlock your potential and drive meaningful transformation
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <Card 
                key={index}
                className="group hover:shadow-[var(--shadow-elegant)] transition-all duration-300 hover:-translate-y-1 border-2 hover:border-primary/20"
              >
                <CardHeader>
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${service.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-xl">{service.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-base leading-relaxed">
                    {service.description}
                  </CardDescription>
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
