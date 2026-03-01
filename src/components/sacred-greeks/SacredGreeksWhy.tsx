import { Flame, BookOpen, Users, Star } from "lucide-react";

const whySacredGreeks = [
  { icon: Flame, title: "Purpose-Built for Greek Life", description: "Not a generic devotional app. Every feature addresses real situations you face — from ritual concerns to renouncement pressure." },
  { icon: BookOpen, title: "P.R.O.O.F. Framework", description: "A unique theological framework to help you evaluate practices biblically and stand firm in your convictions." },
  { icon: Users, title: "Community Understanding", description: "Created by Dr. Lyman Montgomery, a Greek himself. We understand BGLO, Divine Nine, NPHC, and all Greek traditions." },
  { icon: Star, title: "Complete Ecosystem", description: "Beyond typical campus ministry apps — we offer book, podcast, coaching, and community all in one journey." },
];

const SacredGreeksWhy = () => (
  <section className="py-20 bg-gradient-to-br from-accent/5 to-primary/5">
    <div className="container mx-auto px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Sacred Greeks?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Unlike generic faith apps, we're built specifically for the unique challenges of Greek life.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-8">
          {whySacredGreeks.map((item, index) => {
            const Icon = item.icon;
            return (
              <div key={index} className="flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                  <p className="text-muted-foreground text-sm">{item.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksWhy;
