import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ArrowLeft, BookOpen, Heart, Users, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface Q { id: number; category: string; question: string; options: { label: string; score: number }[]; }

const QUESTIONS: Q[] = [
  { id: 1, category: "Faith Integration", question: "How well do you integrate your faith with your fraternity/sorority values?",
    options: [
      { label: "I keep them completely separate — they don't mix", score: 1 },
      { label: "I see some overlap but haven't explored the connection deeply", score: 2 },
      { label: "I'm beginning to see how they complement each other", score: 3 },
      { label: "My faith and Greek values are deeply integrated in how I live", score: 4 },
    ]},
  { id: 2, category: "Faith Integration", question: "Do you feel tension between cultural expectations in Greek life and your spiritual beliefs?",
    options: [
      { label: "Yes — there's constant conflict I don't know how to resolve", score: 1 },
      { label: "Sometimes — certain events or traditions create discomfort", score: 2 },
      { label: "Occasionally — I've found ways to navigate most situations", score: 3 },
      { label: "Rarely — I've learned to honor both with integrity", score: 4 },
    ]},
  { id: 3, category: "Faith Integration", question: "How comfortable are you discussing faith with your chapter brothers/sisters?",
    options: [
      { label: "Not at all — faith feels taboo in my Greek circles", score: 1 },
      { label: "Only with a few close members privately", score: 2 },
      { label: "I've had meaningful conversations with several members", score: 3 },
      { label: "I openly share and it's welcomed as part of our bond", score: 4 },
    ]},
  { id: 4, category: "Leadership & Service", question: "How does your Greek membership influence your leadership in your community?",
    options: [
      { label: "It doesn't — Greek life is mostly social for me", score: 1 },
      { label: "I participate in service projects when required", score: 2 },
      { label: "I regularly lead service initiatives through my chapter", score: 3 },
      { label: "My Greek values drive significant community leadership and impact", score: 4 },
    ]},
  { id: 5, category: "Leadership & Service", question: "Are you mentoring younger members in both professional development and character growth?",
    options: [
      { label: "No — I'm focused on my own growth right now", score: 1 },
      { label: "I give advice occasionally when asked", score: 2 },
      { label: "I informally mentor a few members", score: 3 },
      { label: "I actively mentor multiple members with intentional structure", score: 4 },
    ]},
  { id: 6, category: "Leadership & Service", question: "How well does your chapter balance social activities with meaningful development?",
    options: [
      { label: "Almost entirely social — development isn't a priority", score: 1 },
      { label: "Mostly social with occasional development events", score: 2 },
      { label: "Good balance — we have regular development programming", score: 3 },
      { label: "Excellence — development is core to our chapter identity", score: 4 },
    ]},
  { id: 7, category: "Cultural Identity", question: "How well do you understand the historical and spiritual roots of your Greek organization?",
    options: [
      { label: "I know the basics but haven't studied deeply", score: 1 },
      { label: "I know our history but not the spiritual connections", score: 2 },
      { label: "I've studied both and see meaningful connections", score: 3 },
      { label: "I deeply understand and actively teach others about our roots", score: 4 },
    ]},
  { id: 8, category: "Cultural Identity", question: "Do you feel Greek life has helped or hindered your spiritual journey?",
    options: [
      { label: "Significantly hindered — it pulled me away from faith", score: 1 },
      { label: "Slightly hindered — some cultural pressures conflict", score: 2 },
      { label: "Neutral — it hasn't affected it either way", score: 3 },
      { label: "Helped — it gave me a community to practice servant leadership", score: 4 },
    ]},
  { id: 9, category: "Personal Growth", question: "How intentionally are you growing as a whole person — spiritually, professionally, and relationally?",
    options: [
      { label: "Not intentionally — I'm mostly going through the motions", score: 1 },
      { label: "I focus on professional growth but neglect other areas", score: 2 },
      { label: "I'm growing in most areas but lack consistent structure", score: 3 },
      { label: "I have intentional practices for holistic growth every week", score: 4 },
    ]},
  { id: 10, category: "Personal Growth", question: "What would it mean for your legacy if you could fully integrate faith, leadership, and Greek life?",
    options: [
      { label: "I haven't thought about legacy in those terms", score: 1 },
      { label: "It would be meaningful but feels impossible", score: 2 },
      { label: "It would transform how I lead and influence others", score: 3 },
      { label: "It's exactly what I'm working toward and I need guidance to get there", score: 4 },
    ]},
];

type Level = "Exploring" | "Reflecting" | "Integrating" | "Illuminating";
const getLevel = (pct: number): { level: Level; color: string; icon: typeof BookOpen; description: string } => {
  if (pct < 40) return { level: "Exploring", color: "text-destructive", icon: BookOpen, description: "You're at the beginning of understanding how faith and Greek life connect. This is a powerful starting point — many members never even ask these questions. Guided exploration will unlock transformative insights." };
  if (pct < 60) return { level: "Reflecting", color: "text-amber-500", icon: Heart, description: "You're starting to see the connections between your faith, Greek values, and leadership. With structured reflection and mentorship, you can deepen these connections significantly." };
  if (pct < 80) return { level: "Integrating", color: "text-accent", icon: Users, description: "You're actively building bridges between your spiritual life and your Greek identity. Continue this journey to become a model of integrated leadership for your chapter and community." };
  return { level: "Illuminating", color: "text-green-500", icon: Sparkles, description: "You've achieved a beautiful integration of faith, leadership, and Greek life. Your example is powerful — consider how you can mentor others on this same journey." };
};

const SacredGreeksAssessment = () => {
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
        { email, name, source: "sacred_greeks_assessment", tags: ["assessment-lead", "faith", "greek-life", result.level.toLowerCase()] },
        { onConflict: "email" }
      );
      setStep("results");
    } catch { toast({ title: "Something went wrong", variant: "destructive" }); }
    finally { setSubmitting(false); }
  };

  return (
    <>
      <Helmet>
        <title>Sacred Greeks Life Reflection | Coach Lyman</title>
        <meta name="description" content="Explore how faith and Greek life intersect in your leadership journey. Free assessment from Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://coachlyman.com/sacred-greeks-assessment" />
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
                      {currentQ > 0 && <Button variant="ghost" size="sm" className="mt-4" onClick={() => setCurrentQ((c) => c - 1)}><ArrowLeft className="w-4 h-4 mr-1" /> Back</Button>}
                    </CardContent>
                  </Card>
                </motion.div>
              )}
              {step === "info" && (
                <motion.div key="info" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                  <Card className="border-accent/20 bg-card/95 backdrop-blur">
                    <CardContent className="p-8">
                      <div className="text-center mb-6">
                        <Star className="w-10 h-10 text-accent mx-auto mb-3" />
                        <h2 className="font-heading text-2xl font-bold mb-2">Your Reflection Is Ready!</h2>
                        <p className="text-sm text-muted-foreground font-body">Enter your details to see your results.</p>
                      </div>
                      <form onSubmit={handleSubmit} className="space-y-4">
                        <Input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required className="h-12" />
                        <Input type="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-12" />
                        <Input placeholder="Organization or chapter (optional)" value={orgName} onChange={(e) => setOrgName(e.target.value)} className="h-12" />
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
                      <h2 className="font-heading text-2xl font-bold mb-2">Your Reflection Level</h2>
                      <p className={`text-3xl font-heading font-bold mb-1 ${result.color}`}>{result.level}</p>
                      <p className="text-lg text-muted-foreground font-body mb-2">{totalScore} / {maxScore} points ({pct}%)</p>
                      <p className="text-sm text-muted-foreground font-body mb-8 max-w-md mx-auto">{result.description}</p>
                      <div className="space-y-3 mb-8 text-left">
                        {Object.entries(categoryScores).map(([cat, { score, max }]) => (
                          <div key={cat}>
                            <div className="flex justify-between text-sm font-body mb-1"><span className="font-medium">{cat}</span><span className="text-muted-foreground">{Math.round((score / max) * 100)}%</span></div>
                            <Progress value={Math.round((score / max) * 100)} className="h-2" />
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-col gap-3">
                        <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold" onClick={() => navigate("/sacred-greeks")}>Explore Sacred Greeks <ArrowRight className="w-4 h-4 ml-2" /></Button>
                        <Button size="lg" variant="outline" onClick={() => navigate("/strategy-call")}>Book a Coaching Call</Button>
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

export default SacredGreeksAssessment;
