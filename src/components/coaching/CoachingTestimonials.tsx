import { Quote } from "lucide-react";
import { motion } from "framer-motion";
import avatarSarah from "@/assets/avatars/avatar-sarah.jpg";
import avatarMarcus from "@/assets/avatars/avatar-marcus.jpg";
import avatarJennifer from "@/assets/avatars/avatar-jennifer.jpg";
import avatarDavid from "@/assets/avatars/avatar-david.jpg";
import avatarKeisha from "@/assets/avatars/avatar-keisha.jpg";
import avatarMichael from "@/assets/avatars/avatar-michael.jpg";
import avatarAngela from "@/assets/avatars/avatar-angela.jpg";

const testimonials = [
  {
    quote: "Before Focused Driven™, I was using 5 different apps to run my coaching practice. Now everything is in one place — frameworks, client notes, scheduling, and analytics. My practice grew 3x in 6 months.",
    name: "Sarah M.",
    title: "Life & Wellness Coach",
    result: "3x client retention",
    avatar: avatarSarah,
  },
  {
    quote: "Having 15 coaching frameworks in one platform saved me hours every week. I can pivot from GROW to OSCAR to Appreciative Inquiry based on what my client needs. It's a game changer for professional coaches.",
    name: "Marcus J.",
    title: "Executive Business Coach",
    result: "$50K+ first year",
    avatar: avatarMarcus,
  },
  {
    quote: "Dr. Montgomery's mentorship transformed my coaching business. He helped me find my niche, position my services with confidence, and build systems that let me serve more clients without burning out.",
    name: "Jennifer L.",
    title: "Career & Leadership Coach",
    result: "95% client satisfaction",
    avatar: avatarJennifer,
  },
  {
    quote: "The Clarity Guide™ AI is like having a coaching mentor available 24/7. It helps me choose the right framework and keeps me organized. My clients see results faster because I'm more prepared.",
    name: "David T.",
    title: "Faith-Based Coach",
    result: "Doubled client base",
    avatar: avatarDavid,
  },
  {
    quote: "I went from coaching 3 clients to 15 in under a year. The platform handles the business side so I can focus on what I do best — coaching. Dr. Montgomery's mentorship was the catalyst.",
    name: "Keisha W.",
    title: "Transformation Coach",
    result: "5x client growth",
    avatar: avatarKeisha,
  },
  {
    quote: "The I WILL™ Framework completely changed how I approach coaching sessions. It gives my clients a clear path from resistance to empowered action. My retention rates have never been higher.",
    name: "Michael R.",
    title: "Executive Coach",
    result: "90% retention rate",
    avatar: avatarMichael,
  },
  {
    quote: "As a new coach, I was overwhelmed by all the different methodologies. Focused Driven™ organized everything into one ecosystem with guided frameworks. I felt confident from my very first session.",
    name: "Angela P.",
    title: "New Coach · Cohort 3",
    result: "First 5 clients in 60 days",
    avatar: avatarAngela,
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
            Coaches Who Transformed Their Practice
          </h2>
          <p className="text-lg text-dark-section-foreground/60 font-body max-w-2xl">
            Real coaches who stopped juggling apps and started scaling their impact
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
            <div className="flex items-center gap-3">
              <img src={testimonials[0].avatar} alt={testimonials[0].name} className="w-12 h-12 rounded-full object-cover border-2 border-accent/30" width={48} height={48} loading="lazy" />
              <div>
                <p className="font-bold text-dark-section-foreground">{testimonials[0].name}</p>
                <p className="text-sm text-dark-section-foreground/60">{testimonials[0].title}</p>
                <p className="text-sm text-accent font-semibold mt-0.5">{testimonials[0].result}</p>
              </div>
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
                  <div className="flex items-center gap-3">
                    <img src={t.avatar} alt={t.name} className="w-9 h-9 rounded-full object-cover border border-accent/20" width={36} height={36} loading="lazy" />
                    <div>
                      <p className="font-bold text-sm text-dark-section-foreground">{t.name}</p>
                      <p className="text-xs text-dark-section-foreground/50">{t.title}</p>
                    </div>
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
