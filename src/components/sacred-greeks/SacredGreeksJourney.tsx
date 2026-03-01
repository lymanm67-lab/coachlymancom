import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";

const growthJourney = [
  { step: 1, title: "Free App", subtitle: "Daily Growth", description: "Daily devotionals, prayer tools, and the P.R.O.O.F. framework — completely free.", items: ["Daily Devotionals", "Prayer Journal", "P.R.O.O.F. Course", "Myth Buster Guide"], cta: "Start Free", url: "https://www.sacredgreekslife.com" },
  { step: 2, title: "The Book", subtitle: "Deeper Grounding", description: "\"Sacred, Not Sinful\" by Dr. Lyman Montgomery — comprehensive theological foundation.", items: ["Biblical Analysis", "Historical Context", "Practical Application", "Study Questions"], cta: "Get the Book", url: "/sacred-not-sinful" },
  { step: 3, title: "Podcast", subtitle: "Stories & Conversation", description: "Real stories from Christian Greeks navigating faith and fraternity life.", items: ["Weekly Episodes", "Guest Interviews", "Q&A Sessions", "Community Stories"], cta: "Listen Now", url: "https://sacredgreeks.jellypod.com" },
  { step: 4, title: "Coaching", subtitle: "Ongoing Support", description: "Personal guidance and a supportive community of fellow Christian Greeks.", items: ["1-on-1 Coaching", "Group Sessions", "Community Access", "Priority Support"], cta: "Book a Call", url: "https://calendly.com/coachlyman" },
];

const SacredGreeksJourney = () => (
  <section className="py-20 bg-muted/30">
    <div className="container mx-auto px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Your Growth Journey</h2>
          <p className="text-lg text-muted-foreground">
            Start free and go deeper when you're ready. Each step builds on the last.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {growthJourney.map((item, index) => {
            const isExternal = item.url.startsWith("http");
            return (
              <Card key={index} className="border-2 hover:border-accent/30 transition-all relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-accent to-secondary" />
                <CardContent className="pt-8 pb-6 flex flex-col h-full">
                  <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-accent font-bold text-sm mb-3">
                    {item.step}
                  </div>
                  <h3 className="text-lg font-bold mb-1">{item.title}</h3>
                  <p className="text-xs text-accent font-medium mb-3">{item.subtitle}</p>
                  <p className="text-muted-foreground text-sm mb-4 flex-grow">{item.description}</p>
                  <ul className="space-y-1.5 mb-5">
                    {item.items.map((listItem, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-3.5 h-3.5 text-accent flex-shrink-0" />
                        {listItem}
                      </li>
                    ))}
                  </ul>
                  {isExternal ? (
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-auto">
                      <Button variant="outline" size="sm" className="w-full">
                        {item.cta}
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </a>
                  ) : (
                    <Link to={item.url} className="mt-auto">
                      <Button variant="outline" size="sm" className="w-full">
                        {item.cta}
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksJourney;
