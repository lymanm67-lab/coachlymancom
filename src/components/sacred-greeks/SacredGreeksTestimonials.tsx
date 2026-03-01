import { Card, CardContent } from "@/components/ui/card";
import { Quote } from "lucide-react";

const testimonials = [
  { quote: "This rigorous research bridges the gap between Black Greek Letter Organizations and the church community. Sacred Greeks reminds us that spreading the gospel takes on many forms.", name: "Pastor Demetrius Logwood", org: "Charity Missionary Baptist Church" },
  { quote: "Ignorance has had the mic too long, and Sacred Greeks finally cuts it off. You get biblical guidance, clarity, and confidence to walk boldly in your calling without apology.", name: "Alexis Allen", org: "Zeta Phi Beta Sorority, Inc." },
  { quote: "As a chapter chaplain, I've recommended Sacred Greeks to every brother seeking spiritual clarity. It's theologically sound and culturally relevant.", name: "Dr. Marcus Williams", org: "Alpha Phi Alpha Fraternity, Inc." },
  { quote: "Finally, a resource that doesn't make students choose between their faith and their letters. Sacred Greeks is a game-changer for campus ministry.", name: "Rev. Tanya Brooks", org: "HBCU Campus Ministry" },
];

const SacredGreeksTestimonials = () => (
  <section className="py-20">
    <div className="container mx-auto px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">What Others Are Saying</h2>
          <p className="text-lg text-muted-foreground">Real people finding biblical clarity and peace</p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="border hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <Quote className="w-8 h-8 text-accent/20 mb-3" />
                <p className="text-muted-foreground italic mb-4 text-sm leading-relaxed">
                  "{testimonial.quote}"
                </p>
                <div className="border-t pt-4">
                  <p className="font-semibold text-sm">{testimonial.name}</p>
                  <p className="text-xs text-muted-foreground">{testimonial.org}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksTestimonials;
