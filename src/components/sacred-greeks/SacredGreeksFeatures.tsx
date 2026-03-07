import { BookOpen, Shield, MessageCircle, Search, BookMarked, Calendar, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, lineGrow, textReveal } from "@/lib/motion";
import { Button } from "@/components/ui/button";

const features = [
  { icon: BookOpen, title: "Keynote Speaking", description: "Book Dr. Lyman for your church, conference, or campus event — dynamic messages on faith, identity, and Greek life." },
  { icon: Shield, title: "P.R.O.O.F. Framework Training", description: "Equip your staff with a biblical framework to evaluate Greek practices — Pledge, Ritual, Oaths, Obscurity, Founders." },
  { icon: MessageCircle, title: "Pastor & Ministry Workshops", description: "Half-day or full-day workshops designed for church leaders who want to understand and support Greek members." },
  { icon: Search, title: "Youth Leader Curriculum", description: "Ready-to-use lesson plans and discussion guides for youth pastors navigating Greek life conversations." },
  { icon: BookMarked, title: "University & Campus Programming", description: "Custom programming for Greek advisors, campus chaplains, and student affairs teams." },
  { icon: Shield, title: "Sacred Greeks Resources", description: "Free web app with devotionals, MythBusters, anti-hazing tools, and the Symbols & Rituals Guide." },
];

const SacredGreeksFeatures = () => (
  <section className="py-28 bg-muted/30 relative overflow-hidden">
    <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />

    <div className="container mx-auto px-4 relative z-10">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mb-20"
        >
          <div className="grid lg:grid-cols-2 gap-8 items-end">
            <div>
              <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full" />
              <motion.h2 variants={textReveal} className="font-heading text-4xl md:text-5xl font-bold leading-tight">
                Training &amp; Speaking for Your Ministry
              </motion.h2>
            </div>
            <motion.p variants={fadeUp} className="text-lg text-muted-foreground font-body leading-relaxed lg:pb-2">
              Keynotes, workshops, and curriculum designed for pastors, youth leaders, and universities ready to engage Greek life with grace and truth.
            </motion.p>
          </div>
        </motion.div>

        {/* Feature rows with stagger */}
        <motion.div
          variants={staggerContainer(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="space-y-0"
        >
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const isEven = index % 2 === 0;
            return (
              <motion.div
                key={index}
                variants={fadeUp}
                className={`grid md:grid-cols-12 gap-6 items-center py-8 ${index !== features.length - 1 ? "border-b border-border/40" : ""}`}
              >
                <div className={`md:col-span-1 ${isEven ? "" : "md:order-last"}`}>
                  <span className="text-4xl font-heading font-bold text-foreground/[0.05]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className={`md:col-span-1 ${isEven ? "" : "md:order-3"}`}>
                  <motion.div
                    whileHover={{ scale: 1.15, rotate: 5 }}
                    transition={{ type: "spring", stiffness: 300, damping: 15 }}
                    className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center"
                  >
                    <Icon className="w-6 h-6 text-accent" />
                  </motion.div>
                </div>
                <div className={`md:col-span-10 ${isEven ? "" : "md:order-first md:text-right"}`}>
                  <h3 className="font-heading text-xl font-bold mb-1">{feature.title}</h3>
                  <p className="text-muted-foreground font-body">{feature.description}</p>
                </div>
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
          className="mt-16 text-center"
        >
          <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
            <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-secondary-foreground text-lg px-10 py-7 group">
              <Calendar className="w-5 h-5 mr-2" />
              Book Dr. Lyman for Your Event
              <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
            </Button>
          </a>
          <p className="text-sm text-muted-foreground mt-3 font-body">
            Keynotes · Workshops · Campus Programming · Church Events
          </p>
        </motion.div>
      </div>
    </div>
  </section>
);

export default SacredGreeksFeatures;
