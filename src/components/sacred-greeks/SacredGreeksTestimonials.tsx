import { Quote } from "lucide-react";
import { motion } from "framer-motion";
import avatarPastorLogwood from "@/assets/avatars/avatar-pastor-logwood.jpg";
import avatarAlexis from "@/assets/avatars/avatar-alexis.jpg";
import avatarDrWilliams from "@/assets/avatars/avatar-dr-williams.jpg";
import avatarRevBrooks from "@/assets/avatars/avatar-rev-brooks.jpg";

const testimonials = [
  { quote: "This rigorous research bridges the gap between Black Greek Letter Organizations and the church community. Sacred Greeks reminds us that spreading the gospel takes on many forms.", name: "Pastor Demetrius Logwood", org: "Charity Missionary Baptist Church", avatar: avatarPastorLogwood },
  { quote: "Ignorance has had the mic too long, and Sacred Greeks finally cuts it off. You get biblical guidance, clarity, and confidence to walk boldly in your calling without apology.", name: "Alexis Allen", org: "Zeta Phi Beta Sorority, Inc.", avatar: avatarAlexis },
  { quote: "As a chapter chaplain, I've recommended Sacred Greeks to every brother seeking spiritual clarity. It's theologically sound and culturally relevant.", name: "Dr. Marcus Williams", org: "Alpha Phi Alpha Fraternity, Inc.", avatar: avatarDrWilliams },
  { quote: "Finally, a resource that doesn't make students choose between their faith and their letters. Sacred Greeks is a game-changer for campus ministry.", name: "Rev. Tanya Brooks", org: "HBCU Campus Ministry", avatar: avatarRevBrooks },
];

const SacredGreeksTestimonials = () => (
  <section className="py-28 bg-muted/30 relative overflow-hidden">
    <div className="absolute top-0 right-0 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-6xl mx-auto">
        {/* Editorial header */}
        <div className="mb-16">
          <div className="w-12 h-1 bg-accent mb-6 rounded-full" />
          <h2 className="font-heading text-4xl md:text-5xl font-bold mb-4">What Others Are Saying</h2>
          <p className="text-lg text-muted-foreground font-body">Real people finding biblical clarity and peace</p>
        </div>

        {/* Featured quote + grid */}
        <div className="grid lg:grid-cols-5 gap-8">
          {/* Large featured quote */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-2 flex flex-col justify-center"
          >
            <Quote className="w-12 h-12 text-accent/20 mb-6" />
            <blockquote className="font-heading text-lg sm:text-2xl md:text-3xl font-bold leading-snug mb-8 text-foreground/90 break-words">
              "{testimonials[0].quote}"
            </blockquote>
            <div className="flex items-center gap-3">
              <img src={testimonials[0].avatar} alt={testimonials[0].name} className="w-12 h-12 rounded-full object-cover border-2 border-accent/30" width={48} height={48} loading="lazy" />
              <div>
                <p className="font-bold">{testimonials[0].name}</p>
                <p className="text-sm text-muted-foreground">{testimonials[0].org}</p>
              </div>
            </div>
          </motion.div>

          {/* Remaining quotes */}
          <div className="lg:col-span-3 space-y-4">
            {testimonials.slice(1).map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: 15 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="rounded-xl border border-border/50 bg-card/80 backdrop-blur-sm p-6 hover:border-accent/30 transition-all duration-300"
              >
                <div className="w-8 h-0.5 bg-accent mb-4" />
                <p className="text-muted-foreground italic text-sm leading-relaxed mb-4 font-body">
                  "{t.quote}"
                </p>
                <div className="flex items-center gap-3">
                  <img src={t.avatar} alt={t.name} className="w-9 h-9 rounded-full object-cover border border-accent/20" width={36} height={36} loading="lazy" />
                  <div>
                    <p className="font-bold text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.org}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksTestimonials;
