import { motion } from "framer-motion";
import { staggerContainer, fadeUp, textReveal, lineGrow, buttonSpring } from "@/lib/motion";
import { Button } from "@/components/ui/button";
import { Heart, BookOpen, Mic, ArrowRight, CheckCircle } from "lucide-react";

const MotionButton = motion.create(Button);

const services = [
  {
    icon: Heart,
    title: "Focused Driven Lifestyle Coaching",
    subtitle: "Transform I CAN'T into I WILL",
    description:
      "One-on-one coaching designed to help you break through limiting beliefs and live with intention, worthiness, integrity, learning, and leverage.",
    features: [
      "Weekly 1:1 coaching sessions",
      "GROW Model framework guidance",
      "Goal setting and accountability",
      "Daily check-ins and habit tracking",
      "Access to Focused Driven® methodology",
    ],
    idealFor: [
      "Leaders struggling with self-doubt",
      "Professionals seeking clarity and direction",
      "Anyone ready to transform limiting beliefs",
    ],
    investment: "Starting at $500/month",
    cta: { label: "Schedule Discovery Call", href: "https://www.focuseddriven.com/packages" },
    gradient: "from-accent to-primary-glow",
    iconColor: "text-accent",
    iconBg: "bg-accent/15",
  },
  {
    icon: BookOpen,
    title: "Book Writing Coaching",
    subtitle: "From Concept to Published Author",
    description:
      "Turn your expertise into a published book. Dr. Montgomery guides you through every step — from clarifying your message to holding your finished book.",
    features: [
      "Clarify your book's core message",
      "Create chapter-by-chapter outlines",
      "Develop consistent writing routines",
      "Overcome writer's block",
      "Navigate traditional or self-publishing",
    ],
    idealFor: [
      "Experts ready to share their knowledge",
      "Leaders building thought leadership",
      "Anyone with a story that needs to be told",
    ],
    investment: "Custom packages available",
    cta: { label: "Book a Coaching Call", href: "https://coachlyman.com/#contact" },
    gradient: "from-secondary to-secondary/70",
    iconColor: "text-secondary",
    iconBg: "bg-secondary/15",
  },
  {
    icon: Mic,
    title: "Speaking & Training",
    subtitle: "Inspire Action Through Powerful Messages",
    description:
      "Deliver keynotes, workshops, and training that move audiences from inspiration to action. Perfect for conferences, organizations, and Greek Life events.",
    features: [
      "Customized keynote development",
      "Interactive workshop design",
      "Stage presence coaching",
      "Audience engagement strategies",
      "Post-event follow-up resources",
    ],
    idealFor: [
      "Conference organizers seeking impact",
      "Organizations wanting leadership development",
      "Greek Life chapters needing faith-centered training",
    ],
    investment: "Contact for speaking fees",
    cta: { label: "Request a Talk", href: "/training" },
    gradient: "from-accent/80 to-secondary/80",
    iconColor: "text-accent",
    iconBg: "bg-accent/10",
  },
];

const CoachingServices = () => (
  <section className="py-24 bg-gradient-to-b from-secondary/[0.04] via-background to-accent/[0.06]" aria-label="Coaching Services">
    <div className="container mx-auto px-4">
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        className="max-w-4xl mx-auto text-center mb-16"
      >
        <motion.div variants={lineGrow} className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mb-6 rounded-full mx-auto" />
        <motion.h2 variants={textReveal} className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
          Coaching Services
        </motion.h2>
        <motion.p variants={fadeUp} className="font-body text-muted-foreground max-w-2xl mx-auto">
          Transform your life, write your book, or inspire your audience with proven coaching and training from Dr. Lyman Montgomery.
        </motion.p>
      </motion.div>

      <motion.div
        variants={staggerContainer(0.15)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        className="max-w-6xl mx-auto space-y-8"
      >
        {services.map((service, idx) => {
          const Icon = service.icon;
          const isReversed = idx % 2 === 1;
          return (
            <motion.div
              key={service.title}
              variants={fadeUp}
              className={`grid lg:grid-cols-5 gap-8 items-start rounded-2xl border border-border/40 bg-card p-6 lg:p-10 card-elevated`}
            >
              {/* Main content — 3 cols */}
              <div className={`lg:col-span-3 ${isReversed ? "lg:order-2" : ""}`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-12 h-12 rounded-2xl ${service.iconBg} flex items-center justify-center`}>
                    <Icon className={`w-6 h-6 ${service.iconColor}`} />
                  </div>
                  <div>
                    <h3 className="font-heading text-xl md:text-2xl font-bold leading-tight">{service.title}</h3>
                    <p className={`text-sm font-medium bg-gradient-to-r ${service.gradient} bg-clip-text text-transparent`}>
                      {service.subtitle}
                    </p>
                  </div>
                </div>
                <p className="font-body text-muted-foreground mb-6 leading-relaxed">{service.description}</p>

                <div className="mb-4">
                  <p className="font-heading text-sm font-bold mb-3">What You&apos;ll Get:</p>
                  <ul className="space-y-2">
                    {service.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm font-body">
                        <CheckCircle className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Sidebar — 2 cols */}
              <div className={`lg:col-span-2 ${isReversed ? "lg:order-1" : ""}`}>
                <div className="rounded-xl bg-muted/50 border border-border/30 p-6 space-y-5">
                  <div>
                    <p className="font-heading text-sm font-bold mb-3">Ideal For:</p>
                    <ul className="space-y-2">
                      {service.idealFor.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm font-body text-muted-foreground">
                          <ArrowRight className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="border-t border-border/30 pt-4">
                    <p className="text-xs text-muted-foreground/60 uppercase tracking-wider mb-1">Investment</p>
                    <p className="font-heading font-bold text-lg">{service.investment}</p>
                  </div>
                  <a
                    href={service.cta.href}
                    target={service.cta.href.startsWith("http") ? "_blank" : undefined}
                    rel={service.cta.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  >
                    <MotionButton {...buttonSpring} className="w-full btn-premium">
                      {service.cta.label}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </MotionButton>
                  </a>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  </section>
);

export default CoachingServices;
