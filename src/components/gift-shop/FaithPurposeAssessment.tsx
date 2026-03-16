import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lightbulb, ArrowRight, ArrowLeft, X, ChevronRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  subscriberId: string | null;
  onClose: () => void;
  onClaim: () => void;
}

interface Question {
  text: string;
  category: "purpose" | "faith" | "leadership" | "community";
  options: { label: string; score: number }[];
}

const QUESTIONS: Question[] = [
  { text: "How clear are you about your God-given purpose right now?", category: "purpose", options: [
    { label: "Very clear — I know exactly what I'm called to do", score: 4 },
    { label: "Mostly clear — I have a general direction", score: 3 },
    { label: "Somewhat unclear — I'm still searching", score: 2 },
    { label: "Not clear at all — I feel lost or confused", score: 1 },
  ]},
  { text: "How consistently do you spend time in prayer, meditation, or scripture?", category: "faith", options: [
    { label: "Daily — it's a non-negotiable part of my life", score: 4 },
    { label: "Several times a week", score: 3 },
    { label: "Occasionally — when I remember or need it", score: 2 },
    { label: "Rarely — I've fallen out of rhythm", score: 1 },
  ]},
  { text: "Do you feel your daily actions align with your spiritual values?", category: "purpose", options: [
    { label: "Strongly — my life reflects my faith", score: 4 },
    { label: "Mostly — with some gaps I'm working on", score: 3 },
    { label: "Somewhat — there's a disconnect I notice", score: 2 },
    { label: "Not really — I feel out of alignment", score: 1 },
  ]},
  { text: "How confident are you in leading others through faith-driven principles?", category: "leadership", options: [
    { label: "Very confident — I actively lead with my faith", score: 4 },
    { label: "Growing — I'm learning to integrate faith and leadership", score: 3 },
    { label: "Unsure — I struggle to connect the two", score: 2 },
    { label: "Not at all — I keep my faith and leadership separate", score: 1 },
  ]},
  { text: "Do you have a faith community that supports and challenges you?", category: "community", options: [
    { label: "Yes — I'm deeply connected to my community", score: 4 },
    { label: "Somewhat — I have a group but want deeper connection", score: 3 },
    { label: "Not really — I attend but don't feel connected", score: 2 },
    { label: "No — I'm disconnected from community", score: 1 },
  ]},
  { text: "How often do you feel God's guidance in your decisions?", category: "faith", options: [
    { label: "Regularly — I actively seek and hear from God", score: 4 },
    { label: "Sometimes — in the big decisions", score: 3 },
    { label: "Rarely — I mostly rely on my own judgment", score: 2 },
    { label: "Never — I don't feel that connection", score: 1 },
  ]},
  { text: "Are you using your gifts and talents to serve others?", category: "purpose", options: [
    { label: "Actively — I serve in multiple areas", score: 4 },
    { label: "Starting to — I'm exploring where I fit", score: 3 },
    { label: "I want to but don't know how or where", score: 2 },
    { label: "Not currently — I'm focused on my own needs", score: 1 },
  ]},
  { text: "How would you describe your spiritual growth over the past year?", category: "faith", options: [
    { label: "Significant — I've grown deeply", score: 4 },
    { label: "Steady — slow but consistent progress", score: 3 },
    { label: "Stagnant — I feel stuck spiritually", score: 2 },
    { label: "Declining — I've drifted from my faith", score: 1 },
  ]},
  { text: "Do you feel equipped to mentor or disciple someone in faith?", category: "leadership", options: [
    { label: "Yes — I actively mentor others", score: 4 },
    { label: "I could with some guidance", score: 3 },
    { label: "Not yet — I don't feel ready", score: 2 },
    { label: "No — I need mentoring myself first", score: 1 },
  ]},
  { text: "How hopeful do you feel about the next season of your life?", category: "purpose", options: [
    { label: "Very hopeful — I sense God is doing something new", score: 4 },
    { label: "Cautiously optimistic", score: 3 },
    { label: "Uncertain — I'm not sure what's ahead", score: 2 },
    { label: "Discouraged — I'm struggling to see a path forward", score: 1 },
  ]},
  { text: "Are you living with intentional daily rhythms (prayer, gratitude, reflection)?", category: "faith", options: [
    { label: "Yes — I have a consistent spiritual rhythm", score: 4 },
    { label: "I'm building one but it's not consistent yet", score: 3 },
    { label: "I've tried but can't seem to stick with it", score: 2 },
    { label: "No — I don't have any spiritual rhythms", score: 1 },
  ]},
  { text: "How connected do you feel to a vision bigger than yourself?", category: "purpose", options: [
    { label: "Deeply — I know I'm part of something larger", score: 4 },
    { label: "Growing — I'm starting to see it", score: 3 },
    { label: "Faintly — I want to but can't quite grasp it", score: 2 },
    { label: "Disconnected — I'm just trying to survive right now", score: 1 },
  ]},
];

function getLevel(score: number, max: number): { label: string; color: string; description: string } {
  const pct = score / max;
  if (pct >= 0.8) return { label: "Deeply Aligned", color: "hsl(150, 60%, 40%)", description: "Your faith, purpose, and leadership are strongly connected. You're living with intention and making a meaningful impact." };
  if (pct >= 0.6) return { label: "Growing & Grounded", color: "hsl(200, 60%, 45%)", description: "You have a solid foundation but there are areas where deeper alignment and consistency will accelerate your impact." };
  if (pct >= 0.4) return { label: "Seeking Clarity", color: "hsl(35, 70%, 50%)", description: "You're in a season of searching and growth. The desire is there — you need clarity, community, and consistent rhythms." };
  return { label: "Ready for Reset", color: "hsl(0, 60%, 50%)", description: "You're in a season that feels heavy, but this is often where the deepest transformation begins. A reset is exactly what you need." };
}

export default function FaithPurposeAssessment({ subscriberId, onClose, onClaim }: Props) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);

  const totalScore = answers.reduce((sum, a) => sum + a, 0);
  const maxScore = QUESTIONS.length * 4;
  const progress = step === 0 ? 0 : step > QUESTIONS.length ? 100 : (step / QUESTIONS.length) * 100;

  const handleAnswer = (score: number) => {
    const newAnswers = [...answers, score];
    setAnswers(newAnswers);

    if (newAnswers.length === QUESTIONS.length) {
      // Track
      if (subscriberId) {
        const total = newAnswers.reduce((s, a) => s + a, 0);
        const level = getLevel(total, maxScore);
        supabase.from("gift_shop_claims").insert({
          subscriber_id: subscriberId,
          gift_id: "faith_purpose_assessment",
          gift_title: "Faith & Purpose Assessment",
          category: "sacred",
        }).then(() => {});
        supabase.from("gift_shop_subscribers")
          .select("tags")
          .eq("id", subscriberId)
          .single()
          .then(({ data }) => {
            if (data) {
              const tags = Array.from(new Set([
                ...(data.tags || []),
                "gift_faith_purpose_assessment",
                `faith_level_${level.label.toLowerCase().replace(/\s+/g, "_")}`,
              ]));
              supabase.from("gift_shop_subscribers").update({ tags }).eq("id", subscriberId).then(() => {});
            }
          });
      }
      setStep(QUESTIONS.length + 1);
    } else {
      setStep(newAnswers.length);
    }
  };

  const categoryScores = step > QUESTIONS.length ? (() => {
    const cats: Record<string, { total: number; count: number }> = {};
    QUESTIONS.forEach((q, i) => {
      if (!cats[q.category]) cats[q.category] = { total: 0, count: 0 };
      cats[q.category].total += answers[i] || 0;
      cats[q.category].count++;
    });
    return Object.entries(cats).map(([cat, { total, count }]) => ({
      category: cat,
      score: total,
      max: count * 4,
      pct: Math.round((total / (count * 4)) * 100),
    }));
  })() : [];

  const level = getLevel(totalScore, maxScore);
  const categoryLabels: Record<string, string> = { purpose: "Purpose Clarity", faith: "Faith Depth", leadership: "Faith-Led Leadership", community: "Community Connection" };

  return (
    <div className="fixed inset-0 z-50 bg-foreground/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 bg-card border-b border-border/50 p-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-accent" />
            <span className="font-display font-bold text-sm">Faith & Purpose Assessment</span>
          </div>
          <div className="flex items-center gap-3">
            {step > 0 && step <= QUESTIONS.length && (
              <span className="text-xs text-muted-foreground">{step}/{QUESTIONS.length}</span>
            )}
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
          </div>
        </div>
        <Progress value={progress} className="h-1" />

        <div className="p-6 md:p-8">
          <AnimatePresence mode="wait">
            {step === 0 && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="text-center space-y-6">
                <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
                  <Lightbulb className="w-10 h-10 text-accent" />
                </div>
                <div>
                  <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-3">Faith & Purpose Assessment</h2>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    A reflective assessment to measure your spiritual alignment, purpose clarity, and faith-driven leadership readiness.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {Object.values(categoryLabels).map(l => (
                    <Badge key={l} variant="outline" className="text-xs">{l}</Badge>
                  ))}
                </div>
                <Button variant="hero" size="lg" onClick={() => setStep(1)} className="text-base px-8">
                  Begin Assessment <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                <p className="text-xs text-muted-foreground">12 reflective questions · About 5 minutes</p>
              </motion.div>
            )}

            {step >= 1 && step <= QUESTIONS.length && (
              <motion.div key={`q-${step}`} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="space-y-6">
                <Badge variant="outline" className="text-xs capitalize">{categoryLabels[QUESTIONS[step - 1].category]}</Badge>
                <h3 className="font-display text-xl font-bold text-foreground">{QUESTIONS[step - 1].text}</h3>
                <div className="space-y-3">
                  {QUESTIONS[step - 1].options.map((opt, i) => (
                    <button key={i} onClick={() => handleAnswer(opt.score)} className="w-full text-left p-4 rounded-xl border-2 border-border/50 hover:border-accent/50 hover:bg-accent/5 transition-all group">
                      <span className="text-sm font-medium text-foreground group-hover:text-accent transition-colors">{opt.label}</span>
                    </button>
                  ))}
                </div>
                {step > 1 && (
                  <button onClick={() => { setStep(step - 1); setAnswers(answers.slice(0, -1)); }} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
                    <ArrowLeft className="w-3 h-3" /> Back
                  </button>
                )}
              </motion.div>
            )}

            {step > QUESTIONS.length && (
              <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: `${level.color}15`, color: level.color }}>
                    <span className="font-display text-2xl font-bold">{Math.round((totalScore / maxScore) * 100)}</span>
                  </div>
                  <Badge style={{ backgroundColor: `${level.color}15`, color: level.color }} className="mb-3">{level.label}</Badge>
                  <h2 className="font-display text-2xl font-bold text-foreground mb-2">Your Faith & Purpose Score</h2>
                  <p className="text-muted-foreground max-w-md mx-auto">{level.description}</p>
                </div>

                <div className="space-y-3">
                  {categoryScores.map(cs => (
                    <div key={cs.category}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-foreground">{categoryLabels[cs.category]}</span>
                        <span className="text-muted-foreground">{cs.pct}%</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${cs.pct}%` }}
                          transition={{ duration: 1, delay: 0.3 }}
                          className="h-full rounded-full bg-accent"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-3 justify-center pt-2">
                  <Button variant="hero" onClick={() => { onClaim(); onClose(); }}>
                    Save My Results <ChevronRight className="ml-1 w-4 h-4" />
                  </Button>
                  <Button variant="outline" onClick={() => { setStep(0); setAnswers([]); }}>
                    <RotateCcw className="mr-2 w-4 h-4" /> Retake
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
