import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp, Shield, Heart, Calculator } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp } from "@/lib/motion";
import InlineROICalculator from "@/components/InlineROICalculator";

const caseStudies = [
  {
    icon: TrendingUp,
    iconColor: "text-primary",
    iconBg: "bg-primary/10",
    pillar: "Focused Driven™ Coaching",
    headline: "From burnout to 3× revenue in 9 months",
    description:
      "A mid-career executive was stuck at a revenue plateau with no clarity. Through 1-on-1 coaching and the I WILL™ framework, she tripled her business revenue and reclaimed work-life balance.",
    stat: "300%",
    statLabel: "Revenue Growth",
    secondaryStat: "9 mo",
    secondaryLabel: "Time to Result",
    link: "/results",
  },
  {
    icon: Shield,
    iconColor: "text-accent",
    iconBg: "bg-accent/10",
    pillar: "FocusOS™ Compliance",
    headline: "Zero audit findings after 18 months of violations",
    description:
      "An Ohio DODD agency had 14 deficiencies and was facing decertification. With the Compliance Power Day and ongoing support, they achieved a clean audit in under 6 months.",
    stat: "14→0",
    statLabel: "Deficiencies Cleared",
    secondaryStat: "$340K",
    secondaryLabel: "Funding Preserved",
    link: "/results",
  },
  {
    icon: Heart,
    iconColor: "text-secondary",
    iconBg: "bg-secondary/10",
    pillar: "Sacred Greeks™",
    headline: "A campus ministry now bridges faith & Greek life",
    description:
      "A university chaplain used the PROOF™ framework to launch the first faith-and-fraternity dialogue series, drawing 200+ students and healing a decade-long divide on campus.",
    stat: "200+",
    statLabel: "Students Reached",
    secondaryStat: "4",
    secondaryLabel: "Chapters Involved",
    link: "/results",
  },
];

const HomepageCaseStudies = () => (
  <section className="py-20 bg-gradient-to-b from-background to-muted/30" aria-label="Case Studies">
    <div className="container mx-auto px-4">
      <motion.div
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="text-center mb-14"
      >
        <motion.p variants={fadeUp} className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body mb-3">
          Real Results
        </motion.p>
        <motion.h2 variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
          Transformation in <span className="text-gradient">action</span>
        </motion.h2>
        <motion.p variants={fadeUp} className="text-muted-foreground font-body max-w-xl mx-auto">
          See how leaders across all three pathways have achieved measurable breakthroughs.
        </motion.p>
      </motion.div>

      <motion.div
        variants={staggerContainer(0.12)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto"
      >
        {caseStudies.map((cs) => {
          const Icon = cs.icon;
          return (
            <motion.div key={cs.pillar} variants={fadeUp}>
              <Card className="h-full border-border/60 hover:border-primary/30 transition-colors duration-300 group">
                <CardContent className="p-6 flex flex-col h-full">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-10 h-10 rounded-lg ${cs.iconBg} flex items-center justify-center`}>
                      <Icon className={`w-5 h-5 ${cs.iconColor}`} />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground font-body">
                      {cs.pillar}
                    </span>
                  </div>

                  <h3 className="font-heading text-lg font-bold text-foreground mb-2 leading-snug">{cs.headline}</h3>
                  <p className="text-sm text-muted-foreground font-body leading-relaxed mb-6 flex-1">{cs.description}</p>

                  <div className="flex items-end justify-between mt-auto pt-4 border-t border-border/30">
                    <div className="flex gap-6">
                      <div>
                        <p className="font-heading text-3xl font-bold text-foreground">{cs.stat}</p>
                        <p className="text-xs text-muted-foreground font-body">{cs.statLabel}</p>
                      </div>
                      <div>
                        <p className="font-heading text-xl font-bold text-foreground/80">{cs.secondaryStat}</p>
                        <p className="text-xs text-muted-foreground font-body">{cs.secondaryLabel}</p>
                      </div>
                    </div>
                    <Link to={cs.link}>
                      <Button variant="ghost" size="sm" className="group-hover:text-primary transition-colors">
                        Read more <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Inline ROI Calculator */}
      <motion.div
        variants={fadeUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="max-w-4xl mx-auto mt-12"
      >
        <InlineROICalculator variant="coaching" />
      </motion.div>
    </div>
  </section>
);

export default HomepageCaseStudies;
