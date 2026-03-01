import { Quote } from "lucide-react";
import { motion } from "framer-motion";

const testimonials = [
  { quote: "This rigorous research bridges the gap between Black Greek Letter Organizations and the church community. Sacred Greeks reminds us that spreading the gospel takes on many forms.", name: "Pastor Demetrius Logwood", org: "Charity Missionary Baptist Church" },
  { quote: "Ignorance has had the mic too long, and Sacred Greeks finally cuts it off. You get biblical guidance, clarity, and confidence to walk boldly in your calling without apology.", name: "Alexis Allen", org: "Zeta Phi Beta Sorority, Inc." },
  { quote: "As a chapter chaplain, I've recommended Sacred Greeks to every brother seeking spiritual clarity. It's theologically sound and culturally relevant.", name: "Dr. Marcus Williams", org: "Alpha Phi Alpha Fraternity, Inc." },
  { quote: "Finally, a resource that doesn't make students choose between their faith and their letters. Sacred Greeks is a game-changer for campus ministry.", name: "Rev. Tanya Brooks", org: "HBCU Campus Ministry" },
];

const SacredGreeksTestimonials = () => (
  <section className="py-24 bg-dark-section relative overflow-hidden noise-overlay">
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-energy mb-4">
            Real Voices
          </span>
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-dark-section-foreground">
            What Others Are <span className="text-gradient">Saying</span>
          </h2>
          <p className="text-lg text-dark-section-foreground/50">Real people finding biblical clarity and peace</p>
        </div>

        {/* Featured quote */}
        <motion.div
          className="mb-10 p-8 md:p-10 rounded-2xl bg-gradient-to-br from-primary/10 to-secondary/5 border border-primary/20"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Quote className="w-10 h-10 text-primary/30 mb-4" />
          <p className="text-xl md:text-2xl text-dark-section-foreground/90 italic leading-relaxed mb-6">
            "{testimonials[0].quote}"
          </p>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-primary-foreground font-bold text-sm">
              {testimonials[0].name.charAt(0)}
            </div>
            <div>
              <p className="font-bold text-dark-section-foreground">{testimonials[0].name}</p>
              <p className="text-sm text-dark-section-foreground/50">{testimonials[0].org}</p>
            </div>
          </div>
        </motion.div>

        {/* Remaining testimonials */}
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.slice(1).map((testimonial, index) => (
            <motion.div
              key={index}
              className="p-6 rounded-2xl bg-dark-section-foreground/5 border border-dark-section-foreground/10 hover:border-primary/30 transition-all"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Quote className="w-6 h-6 text-primary/20 mb-3" />
              <p className="text-dark-section-foreground/70 italic text-sm leading-relaxed mb-4">
                "{testimonial.quote}"
              </p>
              <div className="border-t border-dark-section-foreground/10 pt-4">
                <p className="font-semibold text-sm text-dark-section-foreground">{testimonial.name}</p>
                <p className="text-xs text-dark-section-foreground/40">{testimonial.org}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksTestimonials;
