import { CheckCircle } from "lucide-react";
import drLymanHeadshot from "@/assets/dr-lyman-headshot.png";

const audiences = [
  "You feel torn between your walk with Christ and your organization",
  "You have been told you need to denounce but it does not feel right",
  "You want honest conversations about faith and Greek life",
  "You love Jesus AND your letters",
  "You're a pastor or ministry leader seeking to understand and support Greek members",
];

const SacredGreeksAudience = () => (
  <section className="py-20">
    <div className="container mx-auto px-4">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-center mb-6">You Are Not Alone</h2>
        <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
          If you have wrestled with guilt, confusion, or pressure to denounce, you are not alone.
          Sacred Greeks is where Christians in Black Greek life stop hiding and start healing.
        </p>
        <div className="grid lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-3 bg-gradient-to-br from-accent/10 to-accent/5 rounded-2xl p-8 border border-accent/20">
            <p className="text-lg font-semibold mb-4">Sacred Greeks is for you if:</p>
            <ul className="space-y-3">
              {audiences.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="hidden lg:block lg:col-span-2">
            <div className="rounded-2xl overflow-hidden border-2 border-accent/20 shadow-lg">
              <img
                src={drLymanHeadshot}
                alt="Dr. Lyman A. Montgomery"
                className="w-full h-auto object-cover"
                loading="lazy"
              />
            </div>
            <p className="text-center text-sm text-muted-foreground mt-3 font-medium">
              Dr. Lyman A. Montgomery, III
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default SacredGreeksAudience;
