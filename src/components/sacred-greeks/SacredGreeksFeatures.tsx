import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Shield, MessageCircle, Search, BookMarked } from "lucide-react";

const features = [
  { icon: BookOpen, title: "Daily Devotionals", description: "Scripture tailored to Greek life challenges — start each day grounded in the Word." },
  { icon: Shield, title: "P.R.O.O.F. Framework", description: "Evaluate practices biblically — Pledge, Ritual, Oaths, Obscurity, Founders." },
  { icon: MessageCircle, title: "Prayer Journal", description: "A personal space to document prayers, reflections, and answered requests." },
  { icon: Search, title: "MythBusters", description: "50+ myths debunked with biblical answers about Greek life and faith compatibility." },
  { icon: BookMarked, title: "Symbols & Rituals Guide", description: "Understand the biblical and historical context behind Greek traditions." },
  { icon: Shield, title: "Anti-Hazing Resources", description: "Prevention tools, success stories, and memorial resources to keep chapters safe." },
];

const SacredGreeksFeatures = () => (
  <section className="py-20 bg-muted/30">
    <div className="container mx-auto px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything You Need to Thrive</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Powerful resources built by Greeks, for Greeks — grounded in faith and designed for your journey.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index} className="border-2 hover:border-accent/30 hover:shadow-lg transition-all group">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent/15 to-secondary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Icon className="w-6 h-6 text-accent" />
                  </div>
                  <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksFeatures;
