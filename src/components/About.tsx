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
    <section id="about" className="py-28 bg-background relative overflow-hidden">
      {/* Decorative accent */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-accent/5 to-transparent rounded-full -translate-y-1/2 translate-x-1/3" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-7xl mx-auto">
          {/* Editorial split — image takes visual weight */}
          <div className="grid lg:grid-cols-12 gap-0 lg:gap-16 items-start">
            
            {/* Left column — oversized image with overlapping credential strip */}
            <div className="lg:col-span-5 mb-12 lg:mb-0">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7 }}
                className="relative"
              >
                {/* Accent frame behind image */}
                <div className="absolute -inset-3 bg-gradient-to-br from-accent/10 via-secondary/10 to-transparent rounded-3xl" />
                <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                  <img
                    src={drLymanHeadshot}
                    alt="Dr. Lyman A. Montgomery"
                    className="w-full h-auto object-cover"
                    loading="lazy"
                  />
                </div>

                {/* Overlapping credential badges */}
                <div className="relative -mt-8 mx-4 z-10">
                  <div className="glass rounded-xl p-4 flex flex-wrap gap-2 justify-center">
                    {credentials.map((cred, index) => {
                      const Icon = cred.icon;
                      return (
                        <div key={index} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-background/80 border border-border/50 text-xs font-medium font-body">
                          <Icon className="w-3.5 h-3.5 text-accent flex-shrink-0" />
                          <span>{cred.text}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Right column — editorial text content */}
            <div className="lg:col-span-7 space-y-8">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <div className="w-12 h-1 bg-accent mb-6 rounded-full" />
                <h2 className="font-heading text-4xl md:text-5xl font-bold mb-6 leading-tight">
                  About Dr. Lyman A. Montgomery
                </h2>
                <p className="text-lg text-muted-foreground font-body leading-relaxed mb-4">
                  For more than two decades, Dr. Montgomery has helped individuals and organizations achieve alignment in their lives, leadership, and service.
                </p>
                <p className="text-lg text-muted-foreground font-body leading-relaxed">
                  Most consultants focus on systems or soul. Dr. Lyman does both. Through Sacred Greeks he addresses identity, calling, and faith integration. Through FocusOS and Focused Driven Compliance, he builds the structures, training, and systems that help agencies pass audits, retain talent, and scale responsibly.
                </p>
              </motion.div>

              {/* Highlights in editorial card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="bg-gradient-to-br from-accent/8 to-accent/3 rounded-2xl p-8 border border-accent/15"
              >
                <h4 className="font-heading text-lg font-bold mb-5">Why leaders trust Dr. Lyman</h4>
                <ul className="space-y-4">
                  {highlights.map((point, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                      <span className="text-foreground font-body leading-relaxed">{point}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>

              {/* Press mention + CTA row */}
              <div className="grid sm:grid-cols-2 gap-4">
                <a
                  href="https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col gap-2 rounded-xl border border-border bg-card p-5 hover:border-accent/40 hover:shadow-md transition-all duration-200"
                >
                  <div className="flex items-center gap-2">
                    <Newspaper className="w-4 h-4 text-accent flex-shrink-0" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-accent">Featured In</span>
                  </div>
                  <p className="font-heading text-sm font-bold leading-snug group-hover:text-accent transition-colors">
                    "Greek Life and Christian Faith Can Coexist."
                  </p>
                  <span className="text-xs text-muted-foreground flex items-center gap-1 mt-auto">
                    Resolute Magazine <ExternalLink className="w-3 h-3" />
                  </span>
                </a>

                <Button
                  onClick={openCalendly}
                  size="lg"
                  className="h-full min-h-[120px] bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold text-base rounded-xl"
                >
                  Schedule a conversation with Dr. Lyman
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
