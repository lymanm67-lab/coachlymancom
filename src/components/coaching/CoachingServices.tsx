import { motion } from "framer-motion";
import { staggerContainer, fadeUp, textReveal, lineGrow, buttonSpring } from "@/lib/motion";
import { Button } from "@/components/ui/button";
import { Users, Crown, Building2, ArrowRight, CheckCircle, Star } from "lucide-react";

const MotionButton = motion.create(Button);

const services = [
  {
    icon: Users,
    title: "Coaching Starter",
    subtitle: "Launch Your Practice with Confidence",
    description:
      "Get everything you need to start coaching professionally. Access the full Focused Driven™ platform with 15+ frameworks, client management, and AI-powered guidance.",
    features: [
      "Full platform access with all 15+ frameworks",
      "Client management & session tracking",
      "Clarity Guide™ AI for framework selection",
      "Monthly group coaching call with Dr. Montgomery",
      "Community access with peer coaches",
    ],
    idealFor: [
      "New coaches building their first practice",
      "Career changers entering the coaching profession",
      "Coaches wanting a structured methodology",
    ],
    investment: "Free – $29/month",
    cta: { label: "Start Free Today", href: "https://www.focuseddriven.com/account/signup" },
    gradient: "from-accent to-primary-glow",
    iconColor: "text-accent",
    iconBg: "bg-accent/15",
    badge: null,
  },
  {
    icon: Crown,
    title: "Master Coach Mentorship",
    subtitle: "1:1 Guidance from Dr. Montgomery",
    description:
      "Work directly with Dr. Lyman Montgomery to accelerate your coaching business. Get personalized mentorship on frameworks, client acquisition, positioning strategy, and thought leadership.",
    features: [
      "Weekly 1:1 mentorship sessions",
      "Business strategy & client acquisition coaching",
      "Framework mastery & certification prep",
      "Book writing & thought leadership guidance",
      "Priority platform features & white-labeling",
    ],
    idealFor: [
      "Established coaches ready to scale to 6 figures",
      "Coaches seeking ICF or certification alignment",
      "Leaders building a coaching organization",
    ],
    investment: "Starting at $500/month",
    cta: { label: "Apply for Mentorship", href: "https://www.focuseddriven.com/packages" },
    gradient: "from-secondary to-secondary/70",
    iconColor: "text-secondary",
    iconBg: "bg-secondary/15",
    badge: "Most Popular",
  },
  {
    icon: Building2,
    title: "Enterprise & Organizations",
    subtitle: "Scale Coaching Across Your Organization",
    description:
      "Deploy the Focused Driven™ platform across your coaching organization, church, or corporate training division. Custom branding, team management, and dedicated support.",
    features: [
      "Unlimited coaches on a single platform",
      "Custom branding & white-label portal",
      "Team analytics & performance dashboards",
      "Custom framework development",
      "Dedicated account manager & SLA",
    ],
    idealFor: [
      "Coaching organizations scaling their team",
      "Churches & nonprofits with coaching ministries",
      "Corporate L&D departments",
    ],
    investment: "Custom investment",
    cta: { label: "Contact for Enterprise", href: "https://coachlyman.com/#contact" },
    gradient: "from-accent/80 to-secondary/80",
    iconColor: "text-accent",
    iconBg: "bg-accent/10",
    badge: null,
  },
];

const CoachingServices = () => (
  <section className="py-24 bg-gradient-to-b from-secondary/[0.04] via-background to-accent/[0.06]" aria-label="Coaching Transformation">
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
          Choose Your Transformation
        </motion.h2>
        <motion.p variants={fadeUp} className="font-body text-muted-foreground max-w-2xl mx-auto text-base leading-relaxed">
          We don't sell products or services — we invest in transformation. Moving you from a balanced lifestyle to a <strong className="text-foreground">Rhythmic Lifestyle</strong> where clarity, discipline, and purpose flow together naturally.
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
              className={`relative grid lg:grid-cols-5 gap-8 items-start rounded-2xl border border-border/40 bg-card p-6 lg:p-10 card-elevated ${service.badge ? "ring-2 ring-accent/30" : ""}`}
            >
              {service.badge && (
                <div className="absolute -top-3 left-8 flex items-center gap-1 bg-accent text-accent-foreground text-xs font-bold px-3 py-1 rounded-full">
                  <Star className="w-3 h-3" />
                  {service.badge}
                </div>
              )}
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
