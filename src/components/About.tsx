import { Award, BookOpen, Shield, Users, CheckCircle, Globe, ExternalLink, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import drLymanHeadshot from "@/assets/dr-lyman-headshot.png";

const credentials = [
  { icon: Award, text: "PhD in Human Resources Management" },
  { icon: Shield, text: "LEAN Six Sigma Black Belt" },
  { icon: BookOpen, text: "Published Author" },
  { icon: Users, text: "20+ Years Experience" },
  { icon: Globe, text: "Global Training Impact" },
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
    <section id="about" className="py-28 bg-background relative overflow-hidden">
      {/* Background accent */}
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary mb-4 font-body">The Leader Behind the Ecosystem</p>
            <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black mb-6">
              About <span className="text-gradient">Dr. Lyman A. Montgomery</span>
            </h2>
            <p className="text-lg text-muted-foreground font-body max-w-3xl mx-auto leading-relaxed">
              For more than two decades, Dr. Montgomery has helped individuals and organizations achieve alignment. His work rests on a single truth: <em className="text-foreground font-medium">when the leader is clear, everything else follows.</em>
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <div className="relative rounded-2xl overflow-hidden group">
                <div className="absolute -inset-2 bg-gradient-to-br from-primary/30 to-secondary/20 rounded-3xl blur-xl opacity-60 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative border-gradient rounded-2xl overflow-hidden">
                  <img
                    src={drLymanHeadshot}
                    alt="Dr. Lyman A. Montgomery"
                    className="w-full h-auto object-cover"
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                {credentials.map((cred, index) => {
                  const Icon = cred.icon;
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted/70 border border-border hover:border-primary/30 transition-colors"
                    >
                      <Icon className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="text-sm font-medium font-body">{cred.text}</span>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="space-y-6"
            >
              <h3 className="font-heading text-2xl md:text-3xl font-black">
                Where faith formation meets
                <span className="text-gradient"> operational excellence</span>
              </h3>
              <p className="text-lg text-muted-foreground leading-relaxed font-body">
                Most consultants focus on systems or soul. Dr. Lyman does both. Through Sacred Greeks he addresses identity, calling, and faith integration. Through FocusOS and Focused Driven Compliance, he builds the structures, training, and systems that help agencies pass audits, retain talent, and scale responsibly.
              </p>

              <div className="bg-dark-section rounded-2xl p-8 border border-dark-section-foreground/10">
                <h4 className="font-heading text-lg font-bold mb-5 text-dark-section-foreground">Why leaders trust Dr. Lyman</h4>
                <ul className="space-y-4">
                  {highlights.map((point, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-dark-section-foreground/80 font-body">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href="https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful"
                target="_blank"
                rel="noopener noreferrer"
                className="group/press flex items-start gap-3 rounded-xl border-2 border-border bg-muted/30 p-5 hover:border-primary/40 hover:shadow-[var(--shadow-elegant)] transition-all duration-300"
              >
                <Newspaper className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">Featured In</span>
                  <p className="font-heading text-sm font-bold mt-1 group-hover/press:text-primary transition-colors">
                    "Greek Life and Christian Faith Can Coexist. Just Ask Dr. Lyman Montgomery."
                  </p>
                  <span className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    Resolute Magazine <ExternalLink className="w-3 h-3" />
                  </span>
                </div>
              </a>
              
              <Button 
                onClick={openCalendly}
                size="lg" 
                className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold text-base py-6 hover:shadow-[0_20px_40px_-12px_hsl(18,85%,52%/0.3)] transition-all duration-300"
              >
                Schedule a conversation with Dr. Lyman
              </Button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
