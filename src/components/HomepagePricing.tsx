import { ArrowRight, Check, Calendar } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, lineGrow, textReveal } from "@/lib/motion";

const packages = [
  {
    name: "Clarity Intensive",
    price: "$297",
    period: "one-time",
    description: "90-minute deep-dive session for leaders who need immediate clarity.",
    features: ["90-minute 1-on-1 session", "Personalized action plan", "30-day email follow-up", "Recording included"],
    cta: "Book Session",
    ctaUrl: "https://koalendar.com/e/meet-with-lyman-montgomery",
    external: true,
    pillar: "Coaching",
    cls: "border-primary/30 hover:border-primary/60",
  },
  {
    name: "Focused Driven™ Coaching",
    price: "$997",
    period: "/month",
    description: "Ongoing 1-on-1 coaching for sustained transformation and accountability.",
    features: ["Weekly 60-min sessions", "Unlimited Voxer access", "Custom growth roadmap", "Quarterly strategy reviews", "Community access included"],
    cta: "Apply Now",
    ctaUrl: "/focus-driven-coaching#contact",
    popular: true,
    pillar: "Coaching",
    cls: "border-accent/50 shadow-lg shadow-accent/10",
  },
  {
    name: "Compliance Power Day",
    price: "$2,500",
    period: "per day",
    description: "Full-day on-site compliance audit, training, and policy implementation.",
    features: ["Full compliance audit", "Staff training included", "Policy documentation", "90-day support plan", "Audit-ready guarantee"],
    cta: "Schedule Consultation",
    ctaUrl: "https://koalendar.com/e/meet-with-lyman-montgomery",
    external: true,
    pillar: "Compliance",
    cls: "border-secondary/30 hover:border-secondary/60",
  },
];

const HomepagePricing = () => (
  <section className="py-20 bg-background relative overflow-hidden" aria-label="Coaching packages and pricing" id="pricing">
    <div className="container mx-auto px-4">
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="max-w-6xl mx-auto"
      >
        <div className="text-center mb-14">
          <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full mx-auto" />
          <motion.h2 variants={textReveal} className="font-heading text-3xl md:text-4xl font-bold leading-tight mb-4">
            Invest in Your Transformation
          </motion.h2>
          <motion.p variants={fadeUp} className="text-lg text-muted-foreground font-body max-w-2xl mx-auto">
            Transparent pricing. No hidden fees. Choose the pathway that fits your needs.
          </motion.p>
        </div>

        <motion.div
          variants={staggerContainer(0.12)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid md:grid-cols-3 gap-6"
        >
          {packages.map((pkg) => (
            <motion.div key={pkg.name} variants={fadeUp}>
              <Card className={`h-full relative ${pkg.cls} transition-all duration-300 hover:-translate-y-1`}>
                {pkg.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground font-semibold px-4">
                    Most Popular
                  </Badge>
                )}
                <CardContent className="p-7 flex flex-col h-full">
                  <Badge variant="outline" className="w-fit mb-4 text-xs">{pkg.pillar}</Badge>
                  <h3 className="font-heading text-xl font-bold mb-1">{pkg.name}</h3>
                  <div className="flex items-baseline gap-1 mb-3">
                    <span className="font-heading text-3xl font-bold text-accent">{pkg.price}</span>
                    <span className="text-sm text-muted-foreground font-body">{pkg.period}</span>
                  </div>
                  <p className="text-sm text-muted-foreground font-body mb-6">{pkg.description}</p>
                  <ul className="space-y-2 mb-8 flex-1">
                    {pkg.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm font-body">
                        <Check className="w-4 h-4 text-accent flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  {pkg.external ? (
                    <a href={pkg.ctaUrl} target="_blank" rel="noopener noreferrer">
                      <Button className={`w-full font-semibold ${pkg.popular ? "bg-accent hover:bg-accent/90 text-accent-foreground" : ""}`}>
                        <Calendar className="w-4 h-4 mr-2" />
                        {pkg.cta}
                        <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    </a>
                  ) : (
                    <Link to={pkg.ctaUrl}>
                      <Button className={`w-full font-semibold ${pkg.popular ? "bg-accent hover:bg-accent/90 text-accent-foreground" : ""}`}>
                        {pkg.cta}
                        <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mt-8">
          <Link to="/training" className="text-sm text-accent hover:underline font-semibold font-body">
            View all training packages & workshops →
          </Link>
        </motion.div>
      </motion.div>
    </div>
  </section>
);

export default HomepagePricing;
