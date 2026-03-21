import { motion } from "framer-motion";
import { Quote } from "lucide-react";

const testimonials = [
  {
    quote: "I discovered over $340 in subscriptions I had completely forgotten about. Prism paid for itself in the first week.",
    name: "Rachel M.",
    role: "Entrepreneur",
    stat: "Saved $340+",
    initials: "RM",
  },
  {
    quote: "For the first time, I can see exactly where every dollar goes in my business and personal life. I make decisions in minutes now, not hours.",
    name: "David K.",
    role: "Freelance Consultant",
    stat: "4+ hrs saved/week",
    initials: "DK",
  },
  {
    quote: "I used to dread looking at my finances. Now I check Prism every morning. The stress is gone because I finally understand my money.",
    name: "Tanya S.",
    role: "Small Business Owner",
    stat: "Complete clarity",
    initials: "TS",
  },
];

const PrismTestimonials = () => {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="font-heading text-display-sm md:text-display text-foreground mb-3">
            Entrepreneurs Who Took Back Control
          </h2>
          <p className="text-muted-foreground text-base">
            Real results from real users — savings, clarity, and confidence.
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5">
          {testimonials.map(({ quote, name, role, stat, initials }, i) => (
            <motion.div
              key={name}
              className="p-5 rounded-2xl bg-card border border-border flex flex-col"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="flex items-center justify-between mb-3">
                <Quote className="w-7 h-7 text-[hsl(170_50%_45%/0.3)]" />
                <span className="text-xs font-bold text-[hsl(170_50%_50%)] bg-[hsl(170_50%_45%/0.1)] px-2.5 py-1 rounded-full">
                  {stat}
                </span>
              </div>
              <p className="text-sm text-foreground leading-relaxed flex-1 mb-5">"{quote}"</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-[hsl(170_50%_45%/0.12)] flex items-center justify-center text-xs font-bold text-[hsl(170_50%_45%)]">
                  {initials}
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{name}</p>
                  <p className="text-xs text-muted-foreground">{role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PrismTestimonials;
