import { Award, BookOpen, Shield, Users, CheckCircle, Globe, ExternalLink, Newspaper, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { staggerContainer, fadeUp, fadeLeft, fadeRight, textReveal, lineGrow, scaleIn } from "@/lib/motion";
import drLymanHeadshot from "@/assets/dr-lyman-headshot.webp";
import heroCoachFallback from "@/assets/hero-coach.jpg";

const credentials = [
  { icon: Award, text: "PhD in Human Resources Management" },
  { icon: Shield, text: "LEAN Six Sigma Black Belt" },
  { icon: BookOpen, text: "Published Author" },
  { icon: Users, text: "25+ Years Experience" },
  { icon: Globe, text: "Global Training Impact" },
  { icon: Mic, text: "National Speaker & Consultant" },
];

const highlights = [
  "Uniquely integrates faith based leadership formation with operational and compliance excellence.",
  "Hundreds of leaders coached to greater clarity, discipline, and sustainable impact.",
  "DODD providers supported through reviews, plans of correction, and audit readiness.",
  "Greek Life members guided to reconcile faith and culture with biblical integrity.",
];

const CALENDLY_URL = "https://calendly.com/coachlyman";

const About = () => {
  const openCalendly = () => {
    window.open(CALENDLY_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <section id="about" className="py-16 lg:py-20 bg-dark-section text-dark-section-foreground relative overflow-hidden" aria-label="About Dr. Lyman Montgomery">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-accent/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/3" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-0 lg:gap-12 items-stretch">

            {/* Left — image, credentials, and trust highlights */}
            <div className="lg:col-span-5 mb-12 lg:mb-0 flex flex-col">
              <motion.div
                variants={fadeLeft}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="relative"
              >
                <div className="absolute -inset-3 bg-gradient-to-br from-accent/10 via-secondary/10 to-transparent rounded-3xl" />
                <motion.div
                  className="relative rounded-2xl overflow-hidden shadow-2xl bg-muted"
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                >
                  <img
                    src={drLymanHeadshot}
                    alt="Dr. Lyman A. Montgomery – Leadership Coach and Compliance Consultant"
                    className="w-full h-auto object-contain"
                    loading="lazy"
                    width="600"
                    height="600"
                    onError={(e) => {
                      e.currentTarget.src = heroCoachFallback;
                    }}
                  />
                </motion.div>

                <motion.div
                  variants={staggerContainer(0.08, 0.3)}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="mt-5 grid grid-cols-2 gap-3"
                >
                  {credentials.map((cred, index) => {
                    const Icon = cred.icon;
                    return (
                      <motion.div
                        key={index}
                        variants={fadeUp}
                        className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 shadow-sm"
                      >
                        <div className="w-9 h-9 rounded-lg bg-accent/15 flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4 text-accent" />
                        </div>
                        <span className="text-xs font-semibold font-body text-dark-section-foreground/80 leading-tight">{cred.text}</span>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </motion.div>

              {/* Why leaders trust — left column */}
              <motion.div
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="mt-6 bg-white/5 rounded-2xl p-6 border border-white/10 flex-1"
              >
                <h3 className="font-heading text-lg font-bold mb-4">Why leaders trust Dr. Lyman</h3>
                <motion.ul
                  variants={staggerContainer(0.08)}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="space-y-3"
                >
                  {highlights.map((point, index) => (
                    <motion.li key={index} variants={fadeUp} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-dark-section-foreground/80 font-body leading-relaxed">{point}</span>
                    </motion.li>
                  ))}
                </motion.ul>
              </motion.div>
            </div>

            {/* Right — editorial text */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <motion.div
                variants={staggerContainer(0.1)}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <motion.div variants={lineGrow} className="w-12 h-1 bg-accent mb-6 rounded-full" />
                <motion.h2 variants={textReveal} className="font-heading text-4xl md:text-5xl font-bold mb-6 leading-tight">
                  About Dr. Lyman A. Montgomery
                </motion.h2>
                <motion.p variants={fadeUp} className="text-lg text-dark-section-foreground/70 font-body leading-relaxed mb-4">
                  For more than two decades, Dr. Montgomery has coached and trained over 50,000 individuals worldwide, helping them achieve alignment in their lives, leadership, and service.
                </motion.p>
                <motion.p variants={fadeUp} className="text-lg text-dark-section-foreground/70 font-body leading-relaxed">
                  Most consultants focus on systems or soul. Dr. Lyman does both. Through Sacred Greeks he addresses identity, calling, and faith integration. Through FocusOS and Focused Driven Compliance, he builds the structures, training, and systems that help agencies pass audits, retain talent, and scale responsibly.
                </motion.p>
              </motion.div>

              {/* Why leaders trust — right column */}
              <motion.div
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="bg-white/5 rounded-2xl p-6 border border-white/10"
              >
                <h3 className="font-heading text-lg font-bold mb-4">Why leaders trust Dr. Lyman</h3>
                <motion.ul
                  variants={staggerContainer(0.08)}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="space-y-3"
                >
                  {highlights.map((point, index) => (
                    <motion.li key={index} variants={fadeUp} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-dark-section-foreground/80 font-body leading-relaxed">{point}</span>
                    </motion.li>
                  ))}
                </motion.ul>
              </motion.div>

              {/* Press + CTA cards grid */}
              <motion.div
                variants={staggerContainer(0.1)}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="grid sm:grid-cols-2 gap-4 mt-auto"
              >
                {/* Press card 1 */}
                <motion.a
                  variants={fadeUp}
                  href="https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col gap-2 rounded-xl border border-white/15 bg-white/10 p-5 hover:border-accent/40 hover:shadow-md transition-all duration-200"
                  whileHover={{ y: -4 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <div className="flex items-center gap-2">
                    <Newspaper className="w-4 h-4 text-accent flex-shrink-0" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-accent">Featured In</span>
                  </div>
                  <p className="font-body text-sm font-bold leading-snug text-dark-section-foreground group-hover:text-accent transition-colors">
                    "Greek Life and Christian Faith Can Coexist."
                  </p>
                  <span className="text-xs text-dark-section-foreground/60 flex items-center gap-1 mt-auto">
                    Resolute Magazine <ExternalLink className="w-3 h-3" />
                  </span>
                </motion.a>

                {/* Signature approach card */}
                <motion.div
                  variants={fadeUp}
                  className="rounded-xl border border-white/15 bg-white/10 p-5 flex flex-col gap-3"
                >
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-accent flex-shrink-0" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-accent">Signature Approach</span>
                  </div>
                  <p className="font-body text-sm font-bold leading-snug text-dark-section-foreground">
                    The FocusOS™ Framework
                  </p>
                  <p className="text-xs text-dark-section-foreground/60 leading-relaxed mt-auto">
                    A proven system combining faith-based identity work with operational excellence to produce measurable, lasting transformation.
                  </p>
                </motion.div>

                {/* Impact stat card */}
                <motion.div
                  variants={fadeUp}
                  className="rounded-xl border border-white/15 bg-gradient-to-br from-accent/15 to-accent/5 p-5 flex flex-col gap-3 justify-center items-center text-center"
                >
                  <span className="font-heading text-4xl font-bold text-accent">50,000+</span>
                  <p className="font-body text-sm font-semibold text-dark-section-foreground leading-snug">
                    Leaders Coached & Trained Worldwide
                  </p>
                  <p className="text-xs text-dark-section-foreground/60">
                    Across churches, agencies, Greek organizations, and Fortune 500 companies
                  </p>
                </motion.div>

                {/* CTA card */}
                <motion.div variants={fadeUp}>
                  <Button
                    onClick={openCalendly}
                    size="lg"
                    className="h-full min-h-[120px] bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold text-sm md:text-base rounded-xl w-full whitespace-normal text-center leading-snug px-4"
                  >
                    Schedule a Conversation with Dr. Lyman
                  </Button>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
