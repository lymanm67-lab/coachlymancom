import { Award, BookOpen, Shield, Users, CheckCircle, Globe, ExternalLink, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/button";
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
    <section id="about" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-heading text-4xl md:text-5xl font-bold mb-6">
              About Dr. Lyman A. Montgomery
            </h2>
            <p className="text-lg text-muted-foreground font-body max-w-3xl mx-auto leading-relaxed">
              For more than two decades, Dr. Montgomery has helped individuals and organizations achieve alignment in their lives, leadership, and service. His work rests on a single truth: when the leader is clear, everything else follows.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div className="space-y-6">
              <div className="rounded-2xl overflow-hidden border-2 border-accent/20 shadow-lg mb-6">
                <img
                  src={drLymanHeadshot}
                  alt="Dr. Lyman A. Montgomery"
                  className="w-full h-auto object-cover"
                  loading="lazy"
                />
              </div>
              <h3 className="font-heading text-2xl md:text-3xl font-bold">
                Where faith formation meets operational excellence
              </h3>
              <p className="text-lg text-muted-foreground leading-relaxed font-body">
                Most consultants focus on systems or soul. Dr. Lyman does both. Through Sacred Greeks he addresses identity, calling, and faith integration. Through FocusOS and Focused Driven Compliance, he builds the structures, training, and systems that help agencies pass audits, retain talent, and scale responsibly. This dual expertise is what makes his leadership ecosystem unlike anything else in the market.
              </p>
              
              <div className="flex flex-wrap gap-3 pt-4">
                {credentials.map((cred, index) => {
                  const Icon = cred.icon;
                  return (
                    <div key={index} className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted/50 border border-border">
                      <Icon className="w-4 h-4 text-accent flex-shrink-0" />
                      <span className="text-sm font-medium font-body">{cred.text}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="bg-accent/10 rounded-2xl p-8 border border-accent/20">
                <h4 className="font-heading text-lg font-bold mb-4">Why leaders trust Dr. Lyman</h4>
                <ul className="space-y-4">
                  {highlights.map((point, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                      <span className="text-foreground font-body">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href="https://www.resolutemag.com/articles/greek-life-christian-faith-lyman-montgomery-sacred-not-sinful"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-3 rounded-xl border border-border bg-muted/30 p-5 hover:border-accent/40 hover:shadow-md transition-all duration-200"
              >
                <Newspaper className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-accent">Featured In</span>
                  <p className="font-heading text-sm font-bold mt-1 group-hover:text-accent transition-colors">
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
                className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold"
              >
                Schedule a conversation with Dr. Lyman
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
