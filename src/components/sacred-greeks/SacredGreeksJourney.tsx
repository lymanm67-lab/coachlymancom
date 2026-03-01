import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const growthJourney = [
  { step: 1, title: "Free App", subtitle: "Daily Growth", description: "Daily devotionals, prayer tools, and the P.R.O.O.F. framework — completely free.", items: ["Daily Devotionals", "Prayer Journal", "P.R.O.O.F. Course", "Myth Buster Guide"], cta: "Start Free", url: "https://www.sacredgreekslife.com" },
  { step: 2, title: "The Book", subtitle: "Deeper Grounding", description: "\"Sacred, Not Sinful\" by Dr. Lyman Montgomery — comprehensive theological foundation.", items: ["Biblical Analysis", "Historical Context", "Practical Application", "Study Questions"], cta: "Get the Book", url: "/sacred-not-sinful" },
  { step: 3, title: "Podcast", subtitle: "Stories & Conversation", description: "Real stories from Christian Greeks navigating faith and fraternity life.", items: ["Weekly Episodes", "Guest Interviews", "Q&A Sessions", "Community Stories"], cta: "Listen Now", url: "https://sacredgreeks.jellypod.com" },
  { step: 4, title: "Coaching", subtitle: "Ongoing Support", description: "Personal guidance and a supportive community of fellow Christian Greeks.", items: ["1-on-1 Coaching", "Group Sessions", "Community Access", "Priority Support"], cta: "Book a Call", url: "https://calendly.com/coachlyman" },
];

const SacredGreeksJourney = () => (
  <section className="py-24 relative overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-b from-muted/50 to-background" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-secondary mb-4">
            Your Roadmap
          </span>
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Your Growth Journey</h2>
          <p className="text-lg text-muted-foreground">
            Start free and go deeper when you're ready. Each step builds on the last.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {growthJourney.map((item, index) => {
            const isExternal = item.url.startsWith("http");
            return (
              <motion.div
                key={index}
                className="group relative bg-card border-2 border-border rounded-2xl overflow-hidden hover:border-primary/40 transition-all duration-300"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -6, boxShadow: "0 25px 60px -15px hsl(28 75% 45% / 0.15)" }}
              >
                {/* Top gradient bar */}
                <div className="h-1.5 bg-gradient-to-r from-primary via-secondary to-energy" />

                <div className="p-6 flex flex-col h-full">
                  {/* Step number */}
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-primary-foreground font-bold text-sm mb-4 shadow-lg">
                    {item.step}
                  </div>

                  <h3 className="text-lg font-bold mb-1">{item.title}</h3>
                  <p className="text-xs text-secondary font-semibold mb-3 uppercase tracking-wider">{item.subtitle}</p>
                  <p className="text-muted-foreground text-sm mb-4 flex-grow leading-relaxed">{item.description}</p>

                  <ul className="space-y-2 mb-6">
                    {item.items.map((listItem, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="w-3.5 h-3.5 text-energy flex-shrink-0" />
                        {listItem}
                      </li>
                    ))}
                  </ul>

                  {isExternal ? (
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-auto">
                      <Button variant="outline" size="sm" className="w-full group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-all">
                        {item.cta}
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </a>
                  ) : (
                    <Link to={item.url} className="mt-auto">
                      <Button variant="outline" size="sm" className="w-full group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-all">
                        {item.cta}
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </Link>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksJourney;
