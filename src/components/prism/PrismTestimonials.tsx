import { motion } from "framer-motion";
import { Quote } from "lucide-react";

const testimonials = [
  {
    quote: "I finally see where my money goes every month. Prism helped me catch subscriptions I forgot about and start planning instead of stressing.",
    name: "Rachel M.",
    role: "Everyday User — Personal Plan",
    initials: "RM",
  },
  {
    quote: "The forecasting and tax prep tools saved me hours of scrambling at year-end. Having everything in one place changed how I manage my finances.",
    name: "David K.",
    role: "Freelance Consultant — Premium Plan",
    initials: "DK",
  },
  {
    quote: "Running a small business while managing personal finances used to be a mess. Prism gave me one place to see both clearly and plan confidently.",
    name: "Tanya S.",
    role: "Small Business Owner — Business Pro",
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
          <h2 className="font-heading text-display-sm md:text-display text-foreground">
            Built for people who want clarity, not confusion
          </h2>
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
