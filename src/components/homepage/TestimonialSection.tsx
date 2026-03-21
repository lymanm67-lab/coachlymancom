import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";
import { Quote } from "lucide-react";

const testimonials = [
  {
    quote: "Working with Dr. Lyman gave me the clarity I needed to stop second-guessing every decision. My agency is finally growing with confidence.",
    name: "Regional Agency Director",
    focus: "Clarity gained",
  },
  {
    quote: "I went from dreading audits to welcoming them. The systems we built together changed everything about how I run my organization.",
    name: "DODD Provider Owner",
    focus: "Confidence in compliance",
  },
  {
    quote: "Dr. Lyman helped me see that my business and my purpose do not have to be separate. That shift transformed my leadership.",
    name: "Healthcare Executive",
    focus: "Personal transformation",
  },
];

const TestimonialSection = () => (
  <section className="py-16 md:py-24 bg-muted/20" aria-label="Testimonials">
    <div className="container mx-auto px-4">
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="max-w-5xl mx-auto space-y-10"
      >
        <div className="text-center space-y-4">
          <motion.p variants={fadeUp} className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body">
            Testimonials
          </motion.p>
          <motion.h2 variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-foreground">
            What Leaders Are Saying
          </motion.h2>
        </div>

        <motion.div variants={fadeUp} className="grid md:grid-cols-3 gap-6">
          {testimonials.map(({ quote, name, focus }) => (
            <div
              key={name}
              className="p-6 rounded-2xl bg-background border border-border/50 space-y-4"
            >
              <Quote className="w-8 h-8 text-accent/30" />
              <p className="font-body text-sm text-foreground/80 leading-relaxed italic">"{quote}"</p>
              <div>
                <p className="font-heading text-sm font-bold text-foreground">{name}</p>
                <p className="font-body text-xs text-accent">{focus}</p>
              </div>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  </section>
);

export default TestimonialSection;
