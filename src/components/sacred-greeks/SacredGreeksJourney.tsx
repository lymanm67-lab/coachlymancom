import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const growthJourney = [
  { step: 1, title: "Free App", subtitle: "Daily Growth", description: "Daily devotionals, prayer tools, and the P.R.O.O.F. framework (Pledging, Rituals, Oaths, Obscurity, Founders) — completely free.", items: ["Daily Devotionals", "Prayer Journal", "P.R.O.O.F. Course", "Myth Buster Guide"], cta: "Start Free", url: "https://www.sacredgreekslife.com" },
  { step: 2, title: "The Book", subtitle: "Deeper Grounding", description: "\"Sacred, Not Sinful\" by Dr. Lyman Montgomery — comprehensive theological foundation.", items: ["Biblical Analysis", "Historical Context", "Practical Application", "Study Questions"], cta: "Get the Book", url: "/sacred-not-sinful" },
  { step: 3, title: "Podcast", subtitle: "Stories & Conversation", description: "Real stories from Christian Greeks navigating faith and fraternity life.", items: ["Weekly Episodes", "Guest Interviews", "Q&A Sessions", "Community Stories"], cta: "Listen Now", url: "https://sacredgreeks.jellypod.com" },
  { step: 4, title: "Coaching", subtitle: "Ongoing Support", description: "Personal guidance and a supportive community of fellow Christian Greeks.", items: ["1-on-1 Coaching", "Group Sessions", "Community Access", "Priority Support"], cta: "Book a Call", url: "https://koalendar.com/e/meet-with-lyman-montgomery" },
];

const SacredGreeksJourney = () => (
  <section className="py-28 bg-dark-section relative overflow-hidden">
    <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-6xl mx-auto">
        {/* Editorial header */}
        <div className="mb-20">
          <div className="grid lg:grid-cols-2 gap-8 items-end">
            <div>
              <div className="w-12 h-1 bg-accent mb-6 rounded-full" />
              <h2 className="font-heading text-4xl md:text-5xl font-bold leading-tight text-dark-section-foreground">
                Your Growth Journey
              </h2>
            </div>
            <p className="text-lg text-dark-section-foreground/60 font-body leading-relaxed lg:pb-2">
              Start free and go deeper when you're ready. Each step builds on the last.
            </p>
          </div>
        </div>

        {/* Horizontal timeline-style journey */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {growthJourney.map((item, index) => {
            const isExternal = item.url.startsWith("http");
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className={`group relative rounded-2xl border border-dark-section-foreground/10 bg-white/5 backdrop-blur-sm p-8 hover:border-accent/30 hover:shadow-[var(--shadow-elegant)] transition-all duration-300 ${index % 2 === 1 ? "lg:mt-8" : ""}`}
              >
                {/* Top accent */}
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-accent to-secondary rounded-t-2xl" />

                <span className="text-5xl font-heading font-bold text-dark-section-foreground/[0.06] leading-none absolute top-4 right-4">
                  {String(item.step).padStart(2, "0")}
                </span>

                <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent mb-2 font-body">{item.subtitle}</p>
                <h3 className="font-heading text-xl font-bold mb-3 text-dark-section-foreground">{item.title}</h3>
                <p className="text-dark-section-foreground/60 text-sm mb-5 font-body leading-relaxed">{item.description}</p>

                <ul className="space-y-2 mb-6">
                  {item.items.map((listItem, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm font-body text-dark-section-foreground/70">
                      <CheckCircle className="w-3.5 h-3.5 text-accent flex-shrink-0" />
                      {listItem}
                    </li>
                  ))}
                </ul>

                {isExternal ? (
                  <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-auto block">
                    <Button variant="outline" size="sm" className="w-full border-dark-section-foreground/20 text-dark-section-foreground hover:bg-white/10 hover:border-accent/40 transition-colors">
                      {item.cta}
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </a>
                ) : (
                  <Link to={item.url} className="mt-auto block">
                    <Button variant="outline" size="sm" className="w-full border-dark-section-foreground/20 text-dark-section-foreground hover:bg-white/10 hover:border-accent/40 transition-colors">
                      {item.cta}
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksJourney;
