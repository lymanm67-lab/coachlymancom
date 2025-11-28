import { Award, BookOpen, Shield, Users } from "lucide-react";

const credentials = [
  { icon: Award, text: "PhD in Human Resources Management" },
  { icon: Shield, text: "LEAN Six Sigma Black Belt" },
  { icon: BookOpen, text: "Published Author" },
  { icon: Users, text: "20+ Years Experience" },
];

const About = () => {
  return (
    <section id="about" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-4xl md:text-5xl font-bold">
                Dr. Lyman A. Montgomery
              </h2>
              <p className="text-xl text-muted-foreground leading-relaxed">
                For more than two decades, Dr. Lyman A. Montgomery has helped individuals and organizations achieve alignment in their lives, leadership, and service. His work centers on a simple truth: <span className="text-accent font-semibold">focus is freedom.</span>
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Whether guiding agencies through the maze of compliance, helping professionals reclaim clarity, or teaching faith communities how culture can be redeemed, his message remains the same: structure and spirit belong together.
              </p>
              
              <div className="grid grid-cols-2 gap-4 pt-4">
                {credentials.map((cred, index) => {
                  const Icon = cred.icon;
                  return (
                    <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                      <Icon className="w-5 h-5 text-accent flex-shrink-0" />
                      <span className="text-sm font-medium">{cred.text}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="bg-muted/30 rounded-2xl p-8 border-2 border-border">
                <h3 className="text-2xl font-bold mb-4">Why Leaders Trust Dr. Lyman</h3>
                <ul className="space-y-4">
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0" />
                    <span className="text-muted-foreground">Hundreds of leaders coached to greater focus, confidence, and follow through.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0" />
                    <span className="text-muted-foreground">DODD providers supported through reviews, plans of correction, and training so they can stay open and serve longer.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-accent mt-2 flex-shrink-0" />
                    <span className="text-muted-foreground">Christian Greek members guided with biblical clarity so they can walk in peace, not pressure.</span>
                  </li>
                </ul>
              </div>
              
              <div className="bg-gradient-to-br from-accent/10 to-accent/5 rounded-2xl p-6 border border-accent/20">
                <p className="text-lg italic text-foreground">
                  "I work with leaders who carry real weight. DODD agency owners facing reviews. Believers wrestling with Greek life and faith. High performers who are tired of wearing a mask in every room."
                </p>
                <p className="text-sm text-muted-foreground mt-3">— Dr. Lyman Montgomery</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
