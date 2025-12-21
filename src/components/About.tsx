import { Award, BookOpen, Shield, Users, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const credentials = [
  { icon: Award, text: "PhD in Human Resources Management" },
  { icon: Shield, text: "LEAN Six Sigma Black Belt" },
  { icon: BookOpen, text: "Published Author" },
  { icon: Users, text: "20+ Years Experience" },
];

const trustPoints = [
  "Hundreds of leaders coached to greater focus, confidence, and follow through.",
  "DODD providers supported through reviews, plans of correction, and training so they can stay open and serve longer.",
  "Christian Greek members guided with biblical clarity so they can walk in peace, not pressure.",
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
          {/* Brand Story Section */}
          <div className="text-center mb-16">
            <h2 className="font-heading text-4xl md:text-5xl font-bold mb-6">
              Dr. Lyman A. Montgomery — Brand Story
            </h2>
            <div className="max-w-4xl mx-auto space-y-6 text-lg text-muted-foreground leading-relaxed font-body">
              <p>
                For more than two decades, Dr. Lyman A. Montgomery has helped individuals and organizations achieve alignment in their lives, leadership, and service. His work centers on a simple truth: <span className="text-accent font-semibold">focus is freedom.</span> Whether guiding agencies through the maze of compliance, helping professionals reclaim clarity, or teaching faith communities how culture can be redeemed, his message remains the same: structure and spirit belong together.
              </p>
              <p>
                Through <strong>Sacred Greeks,</strong> Dr. Montgomery leads a growing movement proving that faith and culture can coexist with integrity. As founder of <strong>Focused Compliance Advisors</strong>, he helps DODD agencies and HR leaders build engaged teams, strong systems, and sustainable compliance. And through <strong>Focused Driven Lifestyle Coaching</strong>, he equips leaders to master their focus and live with purpose.
              </p>
            </div>
          </div>

          {/* Success Alignment Statement */}
          <div className="bg-muted/30 rounded-2xl p-8 md:p-12 mb-16 text-center border border-border">
            <h3 className="font-heading text-2xl md:text-3xl font-bold mb-4">
              Success doesn't happen by accident. It happens by alignment.
            </h3>
            <p className="text-lg text-muted-foreground font-body max-w-3xl mx-auto">
              We help leaders, teams, and organizations align faith, structure, and focus to achieve lasting excellence and sustainable results. Three paths. One purpose.
            </p>
          </div>

          {/* Why Leaders Trust Dr. Lyman */}
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div className="space-y-6">
              <h3 className="font-heading text-2xl md:text-3xl font-bold">
                Why leaders trust Dr. Lyman
              </h3>
              <p className="text-lg text-muted-foreground leading-relaxed font-body">
                For more than twenty years, I have helped DODD agencies, Christian Greek life members, and high performing leaders find clarity where there was confusion. As a PhD in Human Resources Management, LEAN Six Sigma Black Belt, and seasoned compliance advisor, I bridge faith, structure, and strategy so you can protect your license, protect your witness, and protect your peace:
              </p>
              
              <div className="grid grid-cols-2 gap-4 pt-4">
                {credentials.map((cred, index) => {
                  const Icon = cred.icon;
                  return (
                    <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border">
                      <Icon className="w-5 h-5 text-accent flex-shrink-0" />
                      <span className="text-sm font-medium font-body">{cred.text}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="bg-accent/10 rounded-2xl p-8 border border-accent/20">
                <ul className="space-y-4">
                  {trustPoints.map((point, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                      <span className="text-foreground font-body">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              
              <Button 
                onClick={openCalendly}
                size="lg" 
                className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold"
              >
                See how we can work together
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;