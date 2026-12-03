import { BookOpen, Shield, MessageCircle, Search, BookMarked, Smartphone, Calendar, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, lineGrow, textReveal } from "@/lib/motion";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: BookOpen,
    title: "Keynote Speaking",
    description: "Dynamic messages on faith, identity, and Greek life for your church, conference, or campus event.",
    color: "from-secondary/20 to-secondary/5",
    border: "border-secondary/30",
    iconBg: "bg-secondary/15",
    iconColor: "text-secondary",
    tag: "Most Popular",
  },
  {
    icon: Shield,
    title: "P.R.O.O.F. Framework",
    description: "A biblical framework addressing the 5 common objections to Greek life — Pledging, Rituals, Oaths, Obscurity, Founders.",
    color: "from-accent/20 to-accent/5",
    border: "border-accent/30",
    iconBg: "bg-accent/15",
    iconColor: "text-accent",
    tag: "Signature",
  },
  {
    icon: MessageCircle,
    title: "Pastor & Ministry Workshops",
    description: "Half-day or full-day workshops for church leaders who want to understand and support Greek members.",
    color: "from-primary/20 to-primary/5",
    border: "border-primary/30",
    iconBg: "bg-primary/15",
    iconColor: "text-primary",
  },
  {
    icon: Search,
    title: "Youth Leader Curriculum",
    description: "Ready-to-use lesson plans and discussion guides for youth pastors navigating Greek life conversations.",
    color: "from-[hsl(280,60%,60%)]/20 to-[hsl(280,60%,60%)]/5",
    border: "border-[hsl(280,60%,60%)]/30",
    iconBg: "bg-[hsl(280,60%,60%)]/15",
    iconColor: "text-[hsl(280,60%,60%)]",
  },
  {
    icon: BookMarked,
    title: "University & Campus Programming",
    description: "Custom programming for Greek advisors, campus chaplains, and student affairs teams.",
    color: "from-[hsl(170,60%,45%)]/20 to-[hsl(170,60%,45%)]/5",
    border: "border-[hsl(170,60%,45%)]/30",
    iconBg: "bg-[hsl(170,60%,45%)]/15",
    iconColor: "text-[hsl(170,60%,45%)]",
  },
  {
    icon: Smartphone,
    title: "Sacred Greeks Resources",
    description: "Free web app with devotionals, MythBusters, anti-hazing tools, and the Symbols & Rituals Guide.",
    color: "from-secondary/20 to-accent/5",
    border: "border-secondary/20",
    iconBg: "bg-secondary/15",
    iconColor: "text-secondary",
    tag: "Free",
  },
];

const SacredGreeksFeatures = () => (
  <section className="py-28 bg-dark-section relative overflow-hidden">
    <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
    <div className="absolute top-20 left-0 w-72 h-72 bg-secondary/5 rounded-full blur-3xl" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mb-16"
        >
          <div className="grid lg:grid-cols-2 gap-8 items-end">
            <div>
              <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full" />
              <motion.h2 variants={textReveal} className="font-heading text-4xl md:text-5xl font-bold leading-tight text-dark-section-foreground">
                Training &amp; Speaking for Your Ministry
              </motion.h2>
            </div>
            <motion.p variants={fadeUp} className="text-lg text-dark-section-foreground/60 font-body leading-relaxed lg:pb-2">
              Keynotes, workshops, and curriculum designed for pastors, youth leaders, and universities ready to engage Greek life with grace and truth.
            </motion.p>
          </div>
        </motion.div>

        {/* Feature cards grid */}
        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                variants={fadeUp}
                whileHover={{ y: -6, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={`relative rounded-2xl border ${feature.border} bg-gradient-to-br ${feature.color} backdrop-blur-sm p-7 group cursor-default overflow-hidden`}
              >
                {/* Decorative corner glow */}
                <div className={`absolute -top-12 -right-12 w-32 h-32 rounded-full ${feature.iconBg} blur-2xl opacity-50 group-hover:opacity-80 transition-opacity duration-500`} />

                {/* Tag badge */}
                {feature.tag && (
                  <span className={`absolute top-4 right-4 text-[10px] font-bold uppercase tracking-[0.15em] px-2.5 py-1 rounded-full ${feature.iconBg} ${feature.iconColor} font-body`}>
                    {feature.tag}
                  </span>
                )}

                {/* Icon */}
                <div className={`w-14 h-14 rounded-2xl ${feature.iconBg} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className={`w-7 h-7 ${feature.iconColor}`} />
                </div>

                {/* Content */}
                <h3 className="font-heading text-lg font-bold mb-2 text-dark-section-foreground">{feature.title}</h3>
                <p className="text-dark-section-foreground/60 font-body text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Prominent Book CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-14 text-center"
        >
          <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer">
            <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground text-lg px-10 py-7 group">
              <Calendar className="w-5 h-5 mr-2" />
              Book Dr. Lyman for Your Event
              <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
            </Button>
          </a>
          <p className="text-sm text-dark-section-foreground/70 mt-3 font-body">
            Keynotes · Workshops · Campus Programming · Church Events
          </p>
        </motion.div>
      </div>
    </div>
  </section>
);

export default SacredGreeksFeatures;
