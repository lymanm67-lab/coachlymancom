import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Quote, Star } from "lucide-react";

const testimonials = [
  {
    name: "Sarah Johnson",
    role: "VP of Marketing",
    company: "Tech Innovations Inc.",
    content: "Working with this coach transformed my leadership approach. I've seen a 40% improvement in team performance and feel more confident than ever.",
    initials: "SJ",
  },
  {
    name: "Michael Chen",
    role: "Startup Founder",
    company: "GrowthLabs",
    content: "The personalized coaching helped me navigate the challenges of scaling my business. Invaluable insights that drove real results.",
    initials: "MC",
  },
  {
    name: "Emily Rodriguez",
    role: "Senior Director",
    company: "Global Finance Corp",
    content: "A game-changer for my career. The strategies and accountability helped me achieve goals I thought were years away.",
    initials: "ER",
  },
];

const Testimonials = () => {
  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Client Success Stories
          </h2>
          <p className="text-xl text-muted-foreground">
            Real transformations from professionals who invested in their growth
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card 
              key={index}
              className="relative hover:shadow-[var(--shadow-elegant)] transition-all border-2"
            >
              <CardContent className="pt-6">
                <Quote className="w-10 h-10 text-accent/20 mb-4" />
                
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-accent text-accent" />
                  ))}
                </div>
                
                <p className="text-foreground leading-relaxed mb-6 italic">
                  "{testimonial.content}"
                </p>
                
                <div className="flex items-center gap-3 pt-4 border-t">
                  <Avatar className="w-12 h-12 bg-gradient-to-br from-primary to-secondary">
                    <AvatarFallback className="bg-transparent text-white font-semibold">
                      {testimonial.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold text-foreground">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                    <div className="text-xs text-muted-foreground">{testimonial.company}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
