import { motion } from "framer-motion";
import { Quote } from "lucide-react";

const testimonials = [
  {
    quote: "I discovered over $340 in subscriptions I had completely forgotten about. Prism paid for itself in the first week.",
    name: "Rachel M.",
    role: "Entrepreneur, Personal Plan",
    initials: "RM",
  },
  {
    quote: "For the first time, I can see exactly where every dollar goes in my business and personal life. The clarity alone has changed how I make decisions.",
    name: "David K.",
    role: "Freelance Consultant, Premium Plan",
    initials: "DK",
  },
  {
    quote: "I used to dread looking at my finances. Now I check Prism every morning. The stress is gone because I finally understand my money.",
    name: "Tanya S.",
    role: "Small Business Owner, Business Pro",
    initials: "TS",
  },
];

const PrismTestimonials = () => {
  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="container mx-auto px-4">
        <motion.div
          className="text-center mb-14"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="font-heading text-display-sm md:text-display text-foreground mb-4">
            Entrepreneurs Who Took Back Control
          </h2>
          <p className="text-muted-foreground text-lg">
            Trusted by 600+ entrepreneurs to gain clarity, eliminate waste, and take control of their finances.
          </p>
        </motion.div>

        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map(({ quote, name, role, initials }, i) => (
            <motion.div
              key={name}
              className="p-6 rounded-2xl bg-card border border-border flex flex-col"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Quote className="w-8 h-8 text-[hsl(170_50%_45%/0.3)] mb-4" />
              <p className="text-sm text-foreground leading-relaxed flex-1 mb-6">"{quote}"</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[hsl(170_50%_45%/0.12)] flex items-center justify-center text-sm font-bold text-[hsl(170_50%_45%)]">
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
