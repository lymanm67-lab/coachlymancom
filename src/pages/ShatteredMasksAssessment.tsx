import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { ArrowRight, ArrowLeft, Layers, Eye, Heart, Flame, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface Q { id: number; category: string; question: string; options: { label: string; score: number; archetype: string }[]; }

const QUESTIONS: Q[] = [
  { id: 1, category: "Self-Perception", question: "When facing a major life challenge, what is your instinctive response?",
    options: [
      { label: "I push through with sheer willpower — showing weakness isn't an option", score: 1, archetype: "The Armored Achiever" },
      { label: "I withdraw and process internally before anyone sees me struggle", score: 2, archetype: "The Silent Carrier" },
      { label: "I seek counsel and community — I know I can't do it alone", score: 3, archetype: "The Connected Leader" },
      { label: "I lean into the discomfort, knowing growth comes from honest struggle", score: 4, archetype: "The Authentic Transformer" },
    ]},
  { id: 2, category: "Self-Perception", question: "How honest are you about your real struggles with those closest to you?",
    options: [
      { label: "Almost never — I present the version people expect to see", score: 1, archetype: "The Armored Achiever" },
      { label: "Rarely — I share selectively and only safe struggles", score: 2, archetype: "The Silent Carrier" },
      { label: "Sometimes — I'm learning to be more open but it's hard", score: 3, archetype: "The Connected Leader" },
      { label: "Regularly — I've learned that vulnerability creates deeper connections", score: 4, archetype: "The Authentic Transformer" },
    ]},
  { id: 3, category: "Identity & Masks", question: "If people saw the 'real you' behind your public persona, what would they find?",
    options: [
      { label: "Someone very different — my public image is carefully constructed", score: 1, archetype: "The Armored Achiever" },
      { label: "Someone more tired and uncertain than I let on", score: 2, archetype: "The Silent Carrier" },
      { label: "Someone similar but with deeper doubts I don't share", score: 3, archetype: "The Connected Leader" },
      { label: "Mostly the same person — I've worked hard on authenticity", score: 4, archetype: "The Authentic Transformer" },
    ]},
  { id: 4, category: "Identity & Masks", question: "Which 'mask' do you wear most often?",
    options: [
      { label: "The mask of strength — 'I have it all together'", score: 1, archetype: "The Armored Achiever" },
      { label: "The mask of contentment — 'Everything is fine'", score: 2, archetype: "The Silent Carrier" },
      { label: "The mask of competence — 'I know what I'm doing'", score: 3, archetype: "The Connected Leader" },
      { label: "I've been shedding my masks — it's an ongoing journey", score: 4, archetype: "The Authentic Transformer" },
    ]},
  { id: 5, category: "Relationships", question: "How do you handle conflict in your most important relationships?",
    options: [
      { label: "I dominate or control — conflict means someone wins and someone loses", score: 1, archetype: "The Armored Achiever" },
      { label: "I avoid it entirely — peace at any price", score: 2, archetype: "The Silent Carrier" },
      { label: "I engage but struggle to be fully honest about my needs", score: 3, archetype: "The Connected Leader" },
      { label: "I pursue honest resolution even when it's uncomfortable", score: 4, archetype: "The Authentic Transformer" },
    ]},
  { id: 6, category: "Relationships", question: "Do you have people in your life who know your deepest fears and struggles?",
    options: [
      { label: "No — that level of vulnerability feels dangerous", score: 1, archetype: "The Armored Achiever" },
      { label: "Maybe one person, but even they don't know everything", score: 2, archetype: "The Silent Carrier" },
      { label: "A small circle, but I still hold back on some things", score: 3, archetype: "The Connected Leader" },
      { label: "Yes — I've built a trusted inner circle for accountability", score: 4, archetype: "The Authentic Transformer" },
    ]},
  { id: 7, category: "Purpose & Impact", question: "What drives your ambition and desire for success?",
    options: [
      { label: "Proving my worth — I need to show people I'm enough", score: 1, archetype: "The Armored Achiever" },
      { label: "Security — I need to protect myself and my family from struggle", score: 2, archetype: "The Silent Carrier" },
      { label: "Impact — I want to make a meaningful difference", score: 3, archetype: "The Connected Leader" },
      { label: "Purpose — I'm aligned with something bigger than myself", score: 4, archetype: "The Authentic Transformer" },
    ]},
  { id: 8, category: "Purpose & Impact", question: "If you could change one thing about how you show up in the world, what would it be?",
    options: [
      { label: "I would stop performing and just be myself", score: 1, archetype: "The Armored Achiever" },
      { label: "I would ask for help instead of carrying everything alone", score: 2, archetype: "The Silent Carrier" },
      { label: "I would speak my truth even when it's risky", score: 3, archetype: "The Connected Leader" },
      { label: "I would double down on the authenticity I've already started building", score: 4, archetype: "The Authentic Transformer" },
    ]},
  { id: 9, category: "Transformation Readiness", question: "How ready are you to do the deep work of personal transformation?",
    options: [
      { label: "I'm not sure I need to change — I'm doing fine", score: 1, archetype: "The Armored Achiever" },
      { label: "I know I need to change but it feels overwhelming", score: 2, archetype: "The Silent Carrier" },
      { label: "I'm ready to start but need guidance and structure", score: 3, archetype: "The Connected Leader" },
      { label: "I'm actively pursuing transformation and want to go deeper", score: 4, archetype: "The Authentic Transformer" },
    ]},
  { id: 10, category: "Transformation Readiness", question: "What would it mean for your life if you could fully 'shatter the mask'?",
    options: [
      { label: "I'd lose the respect and control I've built", score: 1, archetype: "The Armored Achiever" },
      { label: "I'd feel exposed but maybe finally free", score: 2, archetype: "The Silent Carrier" },
      { label: "I'd have deeper relationships and greater peace", score: 3, archetype: "The Connected Leader" },
      { label: "I'd live with full integrity — my inside matching my outside", score: 4, archetype: "The Authentic Transformer" },
    ]},
];

type Archetype = "The Armored Achiever" | "The Silent Carrier" | "The Connected Leader" | "The Authentic Transformer";
const ARCHETYPE_INFO: Record<Archetype, { icon: typeof Layers; color: string; description: string }> = {
  "The Armored Achiever": { icon: Layers, color: "text-destructive", description: "You've built impressive walls of competence and control, but they're keeping out connection and vulnerability. Your next breakthrough isn't another achievement — it's learning to lead without armor." },
  "The Silent Carrier": { icon: Eye, color: "text-amber-500", description: "You carry enormous weight silently, believing that asking for help is weakness. Your strength is real, but sustainable leadership requires sharing the load and letting others in." },
  "The Connected Leader": { icon: Heart, color: "text-accent", description: "You've started the journey toward authenticity and have real connections. You're ready for deeper work — moving from occasional vulnerability to consistent, courageous transparency." },
  "The Authentic Transformer": { icon: Flame, color: "text-green-500", description: "You're living with increasing alignment between who you are and how you lead. Continue deepening your practice and help others begin their own transformation journey." },
};

const ShatteredMasksAssessment = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<"questions" | "info" | "results">("questions");
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, { score: number; archetype: string }>>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [orgName, setOrgName] = useState("");
  const [role, setRole] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const progress = step === "questions" ? ((currentQ) / QUESTIONS.length) * 100 : step === "info" ? 90 : 100;
  const totalScore = Object.values(answers).reduce((s, v) => s + v.score, 0);
  const maxScore = QUESTIONS.length * 4;
  const pct = Math.round((totalScore / maxScore) * 100);

  // Determine dominant archetype
  const archetypeCounts: Record<string, number> = {};
  Object.values(answers).forEach((a) => { archetypeCounts[a.archetype] = (archetypeCounts[a.archetype] || 0) + 1; });
  const dominantArchetype = (Object.entries(archetypeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "The Silent Carrier") as Archetype;
  const info = ARCHETYPE_INFO[dominantArchetype];

  const categoryScores: Record<string, { score: number; max: number }> = {};
  QUESTIONS.forEach((q) => {
    if (!categoryScores[q.category]) categoryScores[q.category] = { score: 0, max: 0 };
    categoryScores[q.category].max += 4;
    if (answers[q.id]) categoryScores[q.category].score += answers[q.id].score;
  });

  const handleAnswer = (score: number, archetype: string) => {
    setAnswers((p) => ({ ...p, [QUESTIONS[currentQ].id]: { score, archetype } }));
    if (currentQ < QUESTIONS.length - 1) setTimeout(() => setCurrentQ((c) => c + 1), 200);
    else setTimeout(() => setStep("info"), 300);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) { toast({ title: "Please enter a valid email", variant: "destructive" }); return; }
    setSubmitting(true);
    try {
      const rawAnswers: Record<number, number> = {};
      Object.entries(answers).forEach(([k, v]) => { rawAnswers[Number(k)] = v.score; });
      await supabase.from("compliance_scorecard_results" as any).insert({
        name, email, agency_name: orgName || null, role_title: role || null,
        answers: rawAnswers, total_score: totalScore, max_score: maxScore,
        category_scores: categoryScores, risk_level: dominantArchetype,
      });
      await supabase.from("broadcast_contacts" as any).upsert(
        { email, name, source: "shattered_masks_assessment", tags: ["assessment-lead", "faith", dominantArchetype.toLowerCase().replace(/\s+/g, "-")] },
        { onConflict: "email" }
      );
      setStep("results");
    } catch { toast({ title: "Something went wrong", variant: "destructive" }); }
    finally { setSubmitting(false); }
  };

  return (
    <>
      <Helmet>
        <title>Shattered Masks Archetype Assessment | Coach Lyman</title>
        <meta name="description" content="Discover which 'mask' you wear and begin the journey toward authentic leadership with Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://coachlyman.com/shattered-masks-assessment" />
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
                          <button key={opt.score} onClick={() => handleAnswer(opt.score, opt.archetype)}
                            className={`w-full text-left p-4 rounded-lg border transition-all font-body text-sm ${answers[QUESTIONS[currentQ].id]?.score === opt.score ? "border-accent bg-accent/10" : "border-border hover:border-accent/40"}`}>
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
                        <Layers className="w-10 h-10 text-accent mx-auto mb-3" />
                        <h2 className="font-heading text-2xl font-bold mb-2">Your Archetype Is Ready</h2>
                        <p className="text-sm text-muted-foreground font-body">Enter your details to discover which mask you wear.</p>
                      </div>
                      <form onSubmit={handleSubmit} className="space-y-4">
                        <Input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required className="h-12" />
                        <Input type="email" placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} required className="h-12" />
                        <Input placeholder="Organization (optional)" value={orgName} onChange={(e) => setOrgName(e.target.value)} className="h-12" />
                        <Input placeholder="Your role (optional)" value={role} onChange={(e) => setRole(e.target.value)} className="h-12" />
                        <Button type="submit" disabled={submitting} className="w-full h-14 text-lg font-bold bg-accent hover:bg-accent/90 text-accent-foreground" size="lg">
                          {submitting ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <>Reveal My Archetype <ArrowRight className="w-5 h-5 ml-2" /></>}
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
                      <info.icon className={`w-16 h-16 mx-auto mb-4 ${info.color}`} />
                      <h2 className="font-heading text-2xl font-bold mb-2">Your Archetype</h2>
                      <p className={`text-3xl font-heading font-bold mb-1 ${info.color}`}>{dominantArchetype}</p>
                      <p className="text-lg text-muted-foreground font-body mb-2">{totalScore} / {maxScore} points</p>
                      <p className="text-sm text-muted-foreground font-body mb-8 max-w-md mx-auto">{info.description}</p>
                      <div className="space-y-3 mb-8 text-left">
                        {Object.entries(categoryScores).map(([cat, { score, max }]) => (
                          <div key={cat}>
                            <div className="flex justify-between text-sm font-body mb-1"><span className="font-medium">{cat}</span><span className="text-muted-foreground">{Math.round((score / max) * 100)}%</span></div>
                            <Progress value={Math.round((score / max) * 100)} className="h-2" />
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-col gap-3">
                        <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold" onClick={() => navigate("/sacred-not-sinful")}>Explore Shattered Masks <ArrowRight className="w-4 h-4 ml-2" /></Button>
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

export default ShatteredMasksAssessment;
