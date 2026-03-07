import { Quote } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { staggerContainer, fadeUp } from "@/lib/motion";

const testimonials = [
  {
    quote: "I've worked with coaches before, but Dr. Lyman is different. He doesn't just motivate — he equips. I now lead with clarity, confidence, and conviction.",
    name: "Tanya S.",
    title: "Nonprofit Executive Director",
    result: "Promoted within 6 months",
  },
  {
    quote: "The coaching experience completely transformed how I approach my career and leadership. I went from feeling stuck to having a clear path forward with actionable strategies.",
    name: "Jeff T.",
    title: "Senior Operations Manager",
    result: "2x revenue in 90 days",
  },
  {
    quote: "Before coaching, I was overwhelmed and reactive. Now I operate from a place of calm focus. My team respects me more because I respect my own time and priorities.",
    name: "Keisha M.",
    title: "Healthcare Administrator",
    result: "Reduced burnout by 80%",
  },
  {
    quote: "Dr. Montgomery helped me see what I couldn't see myself. His 90-day sprint gave me the structure I needed to stop dreaming and start executing.",
    name: "David L.",
    title: "Entrepreneur & Author",
    result: "Launched 2 products in 90 days",
  },
  {
    quote: "Dr. Montgomery's coaching helped me go from 'I can't lead my team' to 'I will build a culture of excellence.' The transformation has been incredible.",
    name: "Michael R.",
    title: "Executive Director",
    result: "Culture transformation",
  },
  {
    quote: "The book coaching process was exactly what I needed. I went from scattered ideas to a published book in 12 months. Highly recommend!",
    name: "Sarah K.",
    title: "Author & Consultant",
    result: "Published in 12 months",
  },
  {
    quote: "His keynote at our conference was powerful. Our members are still talking about it months later. The PROOF Framework resonated deeply.",
    name: "James L.",
    title: "Fraternity Chapter President",
    result: "Lasting audience impact",
  },
];

const CoachingTestimonials = () => (
  <section className="py-24 relative overflow-hidden bg-gradient-to-br from-[hsl(225,30%,12%)] via-[hsl(225,25%,16%)] to-[hsl(225,20%,14%)]">
    <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/[0.06] rounded-full blur-3xl" />
    <div className="absolute top-20 right-[10%] w-72 h-72 bg-secondary/[0.05] rounded-full blur-3xl" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-16">
          <div className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mb-6 rounded-full" />
          <h2 className="font-heading text-4xl md:text-5xl font-bold mb-4 text-dark-section-foreground">
            Client Transformations
          </h2>
          <p className="text-lg text-dark-section-foreground/60 font-body max-w-2xl">
            Leaders who invested in clarity and walked away with results
          </p>
        </div>

        {/* Featured + grid */}
        <div className="grid lg:grid-cols-5 gap-8">
          {/* Large featured */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-2 flex flex-col justify-center"
          >
            <Quote className="w-12 h-12 text-accent/20 mb-6" />
            <blockquote className="font-heading text-lg sm:text-2xl md:text-3xl font-bold leading-snug mb-6 text-dark-section-foreground/90 break-words">
              "{testimonials[0].quote}"
            </blockquote>
            <div>
              <p className="font-bold text-dark-section-foreground">{testimonials[0].name}</p>
              <p className="text-sm text-dark-section-foreground/60">{testimonials[0].title}</p>
              <p className="text-sm text-accent font-semibold mt-1">{testimonials[0].result}</p>
            </div>
          </motion.div>

          {/* Cards */}
          <div className="lg:col-span-3 space-y-4">
            {testimonials.slice(1).map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 15 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="rounded-xl border border-white/10 bg-white/[0.05] backdrop-blur-sm p-6 hover:border-accent/30 transition-all duration-300"
              >
                <div className="w-8 h-0.5 bg-accent mb-4" />
                <p className="text-dark-section-foreground/70 italic text-sm leading-relaxed mb-4 font-body">
                  "{t.quote}"
                </p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm text-dark-section-foreground">{t.name}</p>
                    <p className="text-xs text-dark-section-foreground/50">{t.title}</p>
                  </div>
                  <span className="text-xs font-semibold text-accent bg-accent/10 px-3 py-1 rounded-full">
                    {t.result}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default CoachingTestimonials;
