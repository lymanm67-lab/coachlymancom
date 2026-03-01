import { Award, BookOpen, Shield, Users, CheckCircle, Globe, ExternalLink, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import drLymanHeadshot from "@/assets/dr-lyman-headshot.png";
import MagneticButton from "@/components/MagneticButton";
import StaggerChildren, { staggerItemVariants } from "@/components/StaggerChildren";

const credentials = [
  { icon: Award, text: "PhD in Human Resources" },
  { icon: Shield, text: "LEAN Six Sigma Black Belt" },
  { icon: BookOpen, text: "Published Author" },
  { icon: Users, text: "20+ Years Experience" },
  { icon: Globe, text: "Global Impact" },
];

const highlights = [
  "Uniquely integrates faith-based leadership formation with operational and compliance excellence.",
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
    <section id="about" className="py-28 bg-background relative overflow-hidden section-glow">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Sticky image column */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="lg:col-span-5 lg:sticky lg:top-24"
            >
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-br from-accent/15 to-secondary/10 rounded-3xl blur-2xl" />
                <motion.img
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 200 }}
                  src={drLymanHeadshot}
                  alt="Dr. Lyman A. Montgomery"
                  className="relative w-full rounded-2xl shadow-xl object-cover border border-accent/10"
                  loading="lazy"
                />
              </div>
              {/* Credential chips */}
              <StaggerChildren className="flex flex-wrap gap-2 mt-6" staggerDelay={0.06}>
                {credentials.map((cred, index) => {
                  const Icon = cred.icon;
                  return (
                    <motion.div
                      key={index}
                      variants={staggerItemVariants}
                      whileHover={{ scale: 1.08, y: -2 }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-warm-100 border border-border text-xs font-medium cursor-default"
                    >
                      <Icon className="w-3.5 h-3.5 text-accent" />
                      {cred.text}
                    </motion.div>
                  );
                })}
              </StaggerChildren>
            </motion.div>

            {/* Content column */}
            <div className="lg:col-span-7 space-y-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <p className="text-sm uppercase tracking-[0.2em] text-accent font-semibold mb-4">
                  About Dr. Lyman
                </p>
                <h2 className="mb-6">
                  Where faith formation meets{" "}
                  <span className="text-gradient">operational excellence</span>
                </h2>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Most consultants focus on systems or soul. Dr. Lyman does both. Through Sacred Greeks he addresses identity, calling, and faith integration. Through FocusOS and Focused Driven Compliance, he builds the structures, training, and systems that help agencies pass audits, retain talent, and scale responsibly.
                </p>
              </motion.div>

              {/* Highlights card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="bg-gradient-to-br from-accent/8 to-secondary/5 rounded-2xl p-8 border border-accent/15"
              >
                <h4 className="font-heading text-lg mb-5">Why leaders trust Dr. Lyman</h4>
                <ul className="space-y-4">
                  {highlights.map((point, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -15 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.15 + index * 0.08 }}
                      className="flex items-start gap-3"
                    >
                      <CheckCircle className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                      <span className="text-foreground/90">{point}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>

              {/* Press mention */}
              <motion.a
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                whileHover={{ x: 4, transition: { type: "spring", stiffness: 300 } }}
                href="https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-4 rounded-xl border border-border bg-card p-5 card-elevated"
              >
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <Newspaper className="w-5 h-5 text-accent" />
                </div>
                <div className="flex-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-accent">Featured In</span>
                  <p className="font-heading text-sm mt-1 group-hover:text-accent transition-colors">
                    "Greek Life and Christian Faith Can Coexist. Just Ask Dr. Lyman Montgomery."
                  </p>
                  <span className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    Resolute Magazine <ExternalLink className="w-3 h-3" />
                  </span>
                </div>
              </motion.a>

              <MagneticButton className="inline-block">
                <Button
                  onClick={openCalendly}
                  size="lg"
                  className="btn-premium font-semibold text-base px-8"
                >
                  Schedule a conversation with Dr. Lyman
                </Button>
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
