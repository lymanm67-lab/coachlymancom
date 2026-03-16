import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Compass, Shield, Heart, Sparkles, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";

const questions = [
  {
    q: "What best describes your primary role?",
    options: [
      { label: "Executive / Business Leader", value: "coaching" },
      { label: "HR / Compliance Professional", value: "compliance" },
      { label: "Pastor / Ministry Leader", value: "faith" },
      { label: "Entrepreneur / Coach", value: "rejection" },
    ],
  },
  {
    q: "What's your biggest leadership challenge right now?",
    options: [
      { label: "Building confidence & resilience", value: "rejection" },
      { label: "Staying compliant & audit-ready", value: "compliance" },
      { label: "Aligning faith with leadership", value: "faith" },
      { label: "Scaling my impact & team", value: "coaching" },
    ],
  },
  {
    q: "How do you prefer to learn?",
    options: [
      { label: "1-on-1 coaching & mentorship", value: "coaching" },
      { label: "Self-paced tools & frameworks", value: "rejection" },
      { label: "Structured programs & certifications", value: "compliance" },
      { label: "Community & group experiences", value: "faith" },
    ],
  },
];

const pathways: Record<string, { title: string; description: string; icon: React.ReactNode; link: string; color: string; nextSteps: string[]; resourceLink: string; resourceLabel: string }> = {
  coaching: {
    title: "Focused Driven™ Coaching",
    description: "1-on-1 executive coaching to scale your leadership and build high-performance teams.",
    icon: <Sparkles className="w-6 h-6" />,
    link: "/focus-driven-coaching",
    color: "bg-primary text-primary-foreground",
    nextSteps: ["Book a free Clarity Call", "Take the Leadership Assessment", "Read the Coaching Pillar Guide"],
    resourceLink: "/leadership-coaching",
    resourceLabel: "Read the Complete Leadership Coaching Guide →",
  },
  compliance: {
    title: "FocusOS™ Compliance",
    description: "Audit-ready compliance systems and DODD training for HR professionals.",
    icon: <Shield className="w-6 h-6" />,
    link: "/focused-driven-compliance",
    color: "bg-accent text-accent-foreground",
    nextSteps: ["Take the Compliance Scorecard", "Explore FocusOS™ Platform", "Schedule a Compliance Consultation"],
    resourceLink: "/compliance-training",
    resourceLabel: "Read the Complete Compliance Training Guide →",
  },
  faith: {
    title: "Sacred Greeks™ Leadership",
    description: "Biblical identity frameworks for pastors and ministry leaders.",
    icon: <Heart className="w-6 h-6" />,
    link: "/sacred-greeks",
    color: "bg-secondary text-secondary-foreground",
    nextSteps: ["Explore the PROOF™ Framework", "Join the Sacred Greeks™ Community", "Listen to the Podcast"],
    resourceLink: "/leadership-coaching",
    resourceLabel: "Read the Leadership Coaching Guide →",
  },
  rejection: {
    title: "Rejection Advantage™",
    description: "Transform fear of rejection into your greatest leadership superpower.",
    icon: <Compass className="w-6 h-6" />,
    link: "/rejection-advantage",
    color: "bg-accent text-accent-foreground",
    nextSteps: ["Start the 100 Rejections Challenge™", "Take the Rejection Assessment", "Try the AI Shield Coach"],
    resourceLink: "/rejection-resilience",
    resourceLabel: "Read the Complete Rejection Resilience Guide →",
  },
};

const FindYourPathQuiz = () => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);

  const handleAnswer = (value: string) => {
    const newAnswers = [...answers, value];
    setAnswers(newAnswers);
    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      setStep(questions.length); // show result
    }
  };

  const getResult = (): string => {
    const counts: Record<string, number> = {};
    answers.forEach((a) => {
      counts[a] = (counts[a] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "coaching";
  };

  const reset = () => {
    setStep(0);
    setAnswers([]);
  };

  const isResult = step >= questions.length;
  const result = isResult ? pathways[getResult()] : null;

  return (
    <section className="py-16 md:py-20 bg-gradient-to-b from-warm-50 to-background relative overflow-hidden" id="find-your-path">
      <div className="absolute inset-0 opacity-20" style={{
        backgroundImage: `radial-gradient(circle at 30% 40%, hsl(var(--accent) / 0.1), transparent 50%), radial-gradient(circle at 70% 60%, hsl(var(--secondary) / 0.1), transparent 50%)`,
      }} />
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-accent font-body mb-2">Not Sure Where to Start?</p>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground">
            Find Your <span className="text-gradient">Leadership Path</span>
          </h2>
          <p className="text-muted-foreground font-body mt-2 max-w-lg mx-auto">
            Answer 3 quick questions and we'll recommend the perfect starting point for your journey.
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          {/* Progress */}
          {!isResult && (
            <div className="flex items-center gap-2 mb-6 justify-center">
              {questions.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i <= step ? "w-12 bg-accent" : "w-8 bg-border"
                  }`}
                />
              ))}
            </div>
          )}

          {!isResult ? (
            <div key={step} className="animate-fade-in">
              <h3 className="font-heading text-xl md:text-2xl font-bold text-foreground text-center mb-6">
                {questions[step].q}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {questions[step].options.map((opt) => (
                  <button
                    key={opt.value + opt.label}
                    onClick={() => handleAnswer(opt.value)}
                    className="p-4 rounded-xl border-2 border-border hover:border-accent bg-card text-left transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 group"
                  >
                    <span className="font-body font-semibold text-foreground group-hover:text-accent transition-colors">
                      {opt.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : result ? (
            <div className="animate-fade-in text-center">
              <div className="inline-flex items-center gap-2 mb-4 text-accent">
                <CheckCircle className="w-5 h-5" />
                <span className="font-body font-semibold text-sm">Your Recommended Path</span>
              </div>
              <div className="bg-card border-2 border-accent/30 rounded-2xl p-8 max-w-md mx-auto shadow-lg">
                <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl ${result.color} mb-4`}>
                  {result.icon}
                </div>
                <h3 className="font-heading text-2xl font-bold text-foreground mb-2">{result.title}</h3>
                <p className="text-muted-foreground font-body mb-4">{result.description}</p>

                {/* Personalized next steps */}
                <div className="text-left mb-6 bg-muted/30 rounded-xl p-4">
                  <p className="text-xs font-bold uppercase tracking-widest text-accent mb-2">Your Next Steps</p>
                  <ol className="space-y-2">
                    {result.nextSteps.map((step, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-foreground font-body">
                        <span className="w-5 h-5 rounded-full bg-accent/10 text-accent text-xs font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="flex flex-col gap-3">
                  <Button asChild className="bg-accent hover:bg-accent/90 text-accent-foreground">
                    <Link to={result.link}>
                      Explore This Path <ArrowRight className="w-4 h-4 ml-1" />
                    </Link>
                  </Button>
                  <Link to={result.resourceLink} className="text-sm text-accent hover:underline font-body font-medium">
                    {result.resourceLabel}
                  </Link>
                  <Button variant="ghost" size="sm" onClick={reset} className="text-muted-foreground">
                    Retake Quiz
                  </Button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
};

export default FindYourPathQuiz;
