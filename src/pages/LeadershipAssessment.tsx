import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ArrowLeft, Compass, Target, Brain, Lightbulb, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface AssessmentQuestion {
  id: number;
  category: string;
  question: string;
  options: { label: string; score: number }[];
}

const QUESTIONS: AssessmentQuestion[] = [
  // Vision & Purpose (3)
  { id: 1, category: "Vision & Purpose", question: "How clearly can you articulate your personal leadership vision and purpose?", options: [
    { label: "I haven't thought much about my leadership vision", score: 1 },
    { label: "I have a vague sense but struggle to articulate it", score: 2 },
    { label: "I can describe it but haven't formalized it", score: 3 },
    { label: "I have a clear, written vision that guides my decisions", score: 4 },
  ]},
  { id: 2, category: "Vision & Purpose", question: "How aligned are your daily actions with your long-term leadership goals?", options: [
    { label: "My days are reactive — I rarely think about long-term goals", score: 1 },
    { label: "I think about goals but daily chaos takes priority", score: 2 },
    { label: "Most days align, but I get pulled off track occasionally", score: 3 },
    { label: "I have systems that keep me aligned every day", score: 4 },
  ]},
  { id: 3, category: "Vision & Purpose", question: "Do you have a clear definition of success that goes beyond financial metrics?", options: [
    { label: "Success for me is mostly about revenue and survival", score: 1 },
    { label: "I know there's more but haven't defined it yet", score: 2 },
    { label: "I have some non-financial goals but they're informal", score: 3 },
    { label: "I have a holistic definition spanning impact, relationships, and growth", score: 4 },
  ]},
  // Decision Making (3)
  { id: 4, category: "Decision Making", question: "How confident are you in making high-stakes decisions under pressure?", options: [
    { label: "I avoid big decisions or delay them as long as possible", score: 1 },
    { label: "I make them but second-guess myself frequently", score: 2 },
    { label: "I'm fairly confident but seek excessive validation", score: 3 },
    { label: "I use a clear framework and decide with confidence", score: 4 },
  ]},
  { id: 5, category: "Decision Making", question: "Do you have a structured approach for evaluating opportunities vs. distractions?", options: [
    { label: "I chase most opportunities that come my way", score: 1 },
    { label: "I try to filter but often say yes to too much", score: 2 },
    { label: "I have informal criteria but sometimes override them", score: 3 },
    { label: "I use a clear evaluation framework before committing", score: 4 },
  ]},
  { id: 6, category: "Decision Making", question: "How well do you handle failure or setbacks in your leadership journey?", options: [
    { label: "Setbacks devastate me — I take them very personally", score: 1 },
    { label: "I recover but it takes a long time and affects my confidence", score: 2 },
    { label: "I bounce back fairly well and try to learn from them", score: 3 },
    { label: "I embrace failure as data and adjust quickly without losing momentum", score: 4 },
  ]},
  // Team & Influence (3)
  { id: 7, category: "Team & Influence", question: "How effectively do you develop and empower the people around you?", options: [
    { label: "I mostly work alone or micromanage others", score: 1 },
    { label: "I delegate but don't invest in developing my team", score: 2 },
    { label: "I coach occasionally but lack a consistent development approach", score: 3 },
    { label: "I actively develop others through coaching, mentoring, and delegation", score: 4 },
  ]},
  { id: 8, category: "Team & Influence", question: "How would your team or peers describe your communication style?", options: [
    { label: "I avoid difficult conversations and people feel unheard", score: 1 },
    { label: "I communicate when necessary but not proactively", score: 2 },
    { label: "I'm a good communicator but could be more strategic", score: 3 },
    { label: "I communicate with clarity, empathy, and strategic intent", score: 4 },
  ]},
  { id: 9, category: "Team & Influence", question: "Do you build relationships that create lasting impact beyond transactions?", options: [
    { label: "Most of my relationships are transactional", score: 1 },
    { label: "I want deeper connections but don't know how to build them", score: 2 },
    { label: "I have some strong relationships but they happen accidentally", score: 3 },
    { label: "I intentionally cultivate relationships that create mutual growth", score: 4 },
  ]},
  // Systems & Sustainability (3)
  { id: 10, category: "Systems & Sustainability", question: "Do you have systems that allow your leadership to scale beyond your personal effort?", options: [
    { label: "Everything depends on me — if I stop, everything stops", score: 1 },
    { label: "I have some systems but they're fragile and manual", score: 2 },
    { label: "Key processes are systematized but gaps remain", score: 3 },
    { label: "My leadership runs on systems that work with or without me", score: 4 },
  ]},
  { id: 11, category: "Systems & Sustainability", question: "How well do you manage your energy, health, and personal sustainability?", options: [
    { label: "I'm burning out — leadership is draining me", score: 1 },
    { label: "I push through but know I'm not sustainable", score: 2 },
    { label: "I manage reasonably well but don't prioritize self-care", score: 3 },
    { label: "I have intentional rhythms for rest, health, and renewal", score: 4 },
  ]},
  { id: 12, category: "Systems & Sustainability", question: "Are you building a legacy that will outlast your direct involvement?", options: [
    { label: "I haven't thought about legacy at all", score: 1 },
    { label: "I want to leave a legacy but haven't started building one", score: 2 },
    { label: "I'm planting seeds but it's not yet intentional", score: 3 },
    { label: "I'm actively building systems, people, and impact that will outlast me", score: 4 },
  ]},
];

type Level = "Emerging" | "Developing" | "Advancing" | "Transformational";
const getLevel = (pct: number): { level: Level; color: string; icon: typeof Compass; description: string } => {
  if (pct < 40) return { level: "Emerging", color: "text-destructive", icon: Compass, description: "You're at the beginning of your leadership clarity journey. The good news? Awareness is the first step. A structured coaching program will accelerate your growth dramatically." };
  if (pct < 60) return { level: "Developing", color: "text-amber-500", icon: Target, description: "You have foundational awareness but lack the systems and frameworks to consistently lead at your potential. Targeted development will unlock your next level." };
  if (pct < 80) return { level: "Advancing", color: "text-accent", icon: Brain, description: "You're leading well in many areas. Strategic refinement and accountability will help you close the remaining gaps and multiply your impact." };
  return { level: "Transformational", color: "text-green-500", icon: Star, description: "You're operating at a high leadership level. Continue sharpening your edge through advanced coaching, peer communities, and continuous learning." };
};

const LeadershipAssessment = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<"questions" | "info" | "results">("questions");
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [orgName, setOrgName] = useState("");
  const [role, setRole] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const progress = step === "questions" ? ((currentQ) / QUESTIONS.length) * 100 : step === "info" ? 90 : 100;
  const totalScore = Object.values(answers).reduce((s, v) => s + v, 0);
  const maxScore = QUESTIONS.length * 4;
  const pct = Math.round((totalScore / maxScore) * 100);
  const result = getLevel(pct);

  const categoryScores: Record<string, { score: number; max: number }> = {};
  QUESTIONS.forEach((q) => {
    if (!categoryScores[q.category]) categoryScores[q.category] = { score: 0, max: 0 };
    categoryScores[q.category].max += 4;
    if (answers[q.id]) categoryScores[q.category].score += answers[q.id];
  });

  const handleAnswer = (score: number) => {
    setAnswers((p) => ({ ...p, [QUESTIONS[currentQ].id]: score }));
    if (currentQ < QUESTIONS.length - 1) setTimeout(() => setCurrentQ((c) => c + 1), 200);
    else setTimeout(() => setStep("info"), 300);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) { toast({ title: "Please enter a valid email", variant: "destructive" }); return; }
    setSubmitting(true);
    try {
      await supabase.from("compliance_scorecard_results" as any).insert({
        name, email, agency_name: orgName || null, role_title: role || null,
        answers, total_score: totalScore, max_score: maxScore,
        category_scores: categoryScores, risk_level: result.level,
      });
      await supabase.from("broadcast_contacts" as any).upsert(
        { email, name, source: "leadership_assessment", tags: ["assessment-lead", "coaching", result.level.toLowerCase()] },
        { onConflict: "email" }
      );
      setStep("results");
    } catch { toast({ title: "Something went wrong", variant: "destructive" }); }
    finally { setSubmitting(false); }
  };

  return (
    <>
      <Helmet>
        <title>Leadership Clarity Assessment | Coach Lyman</title>
        <meta name="description" content="Discover your leadership strengths and blind spots with this free assessment from Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://coachlyman.com/leadership-assessment" />
      </Helmet>

      <section className="relative min-h-screen flex items-center" style={{ background: "var(--gradient-dark)" }}>
        <div className="absolute inset-0 bg-[var(--gradient-radial-glow)] opacity-40" />
        <div className="container mx-auto px-4 py-16 relative z-10">
          <div className="max-w-2xl mx-auto">
            <Progress value={progress} className="mb-8 h-2" />

            <AnimatePresence mode="wait">
              {step === "questions" && (
                <motion.div key={`q-${currentQ}`} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
                  <Card className="border-accent/20 bg-card/95 backdrop-blur">
                    <CardContent className="p-8">
                      <Badge className="bg-accent/10 text-accent border-accent/30 mb-4">{QUESTIONS[currentQ].category}</Badge>
                      <p className="text-xs text-muted-foreground font-body mb-2">Question {currentQ + 1} of {QUESTIONS.length}</p>
                      <h2 className="font-heading text-xl font-bold mb-6">{QUESTIONS[currentQ].question}</h2>
                      <div className="space-y-3">
                        {QUESTIONS[currentQ].options.map((opt) => (
                          <button key={opt.score} onClick={() => handleAnswer(opt.score)}
                            className={`w-full text-left p-4 rounded-lg border transition-all font-body text-sm ${answers[QUESTIONS[currentQ].id] === opt.score ? "border-accent bg-accent/10" : "border-border hover:border-accent/40"}`}>
                            {opt.label}
                          </button>
                        ))}
                      </div>
                      {currentQ > 0 && (
                        <Button variant="ghost" size="sm" className="mt-4" onClick={() => setCurrentQ((c) => c - 1)}>
                          <ArrowLeft className="w-4 h-4 mr-1" /> Back
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {step === "info" && (
                <motion.div key="info" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                  <Card className="border-accent/20 bg-card/95 backdrop-blur">
                    <CardContent className="p-8">
                      <div className="text-center mb-6">
                        <Lightbulb className="w-10 h-10 text-accent mx-auto mb-3" />
                        <h2 className="font-heading text-2xl font-bold mb-2">Your Results Are Ready!</h2>
                        <p className="text-sm text-muted-foreground font-body">Enter your details to see your Leadership Clarity Score.</p>
                      </div>
                      <form onSubmit={handleSubmit} className="space-y-4">
                        <Input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required className="h-12" />
                        <Input type="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-12" />
                        <Input placeholder="Organization (optional)" value={orgName} onChange={(e) => setOrgName(e.target.value)} className="h-12" />
                        <Input placeholder="Your role (optional)" value={role} onChange={(e) => setRole(e.target.value)} className="h-12" />
                        <Button type="submit" disabled={submitting} className="w-full h-14 text-lg font-bold bg-accent hover:bg-accent/90 text-accent-foreground" size="lg">
                          {submitting ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <>See My Results <ArrowRight className="w-5 h-5 ml-2" /></>}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {step === "results" && (
                <motion.div key="results" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                  <Card className="border-accent/20 bg-card/95 backdrop-blur">
                    <CardContent className="p-8 text-center">
                      <result.icon className={`w-16 h-16 mx-auto mb-4 ${result.color}`} />
                      <h2 className="font-heading text-3xl font-bold mb-2">Your Leadership Level</h2>
                      <p className={`text-4xl font-heading font-bold mb-1 ${result.color}`}>{result.level}</p>
                      <p className="text-lg text-muted-foreground font-body mb-2">{totalScore} / {maxScore} points ({pct}%)</p>
                      <p className="text-sm text-muted-foreground font-body mb-8 max-w-md mx-auto">{result.description}</p>

                      <div className="space-y-3 mb-8 text-left">
                        {Object.entries(categoryScores).map(([cat, { score, max }]) => {
                          const catPct = Math.round((score / max) * 100);
                          return (
                            <div key={cat}>
                              <div className="flex justify-between text-sm font-body mb-1">
                                <span className="font-medium">{cat}</span>
                                <span className="text-muted-foreground">{catPct}%</span>
                              </div>
                              <Progress value={catPct} className="h-2" />
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex flex-col gap-3">
                        <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold" onClick={() => navigate("/webinar")}>
                          Attend Free Training <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                        <Button size="lg" variant="outline" onClick={() => navigate("/strategy-call")}>Book a Strategy Call</Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </>
  );
};

export default LeadershipAssessment;
