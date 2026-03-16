import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface QuizOption {
  label: string;
  value: string;
}

interface QuizQuestion {
  question: string;
  options: QuizOption[];
}

export interface QuizResult {
  segment: string;
  headline: string;
  description: string;
  recommendedPillar: "compliance" | "coaching" | "faith";
}

const QUESTIONS: QuizQuestion[] = [
  {
    question: "What's your biggest leadership challenge right now?",
    options: [
      { label: "Staying compliant with regulations", value: "compliance" },
      { label: "Growing my business & revenue", value: "growth" },
      { label: "Building & managing my team", value: "team" },
      { label: "Finding purpose & balance", value: "purpose" },
    ],
  },
  {
    question: "Which best describes your role?",
    options: [
      { label: "Agency owner / DODD provider", value: "dodd" },
      { label: "Coach or consultant", value: "coach" },
      { label: "Pastor or ministry leader", value: "pastor" },
      { label: "Entrepreneur / small business owner", value: "entrepreneur" },
    ],
  },
  {
    question: "How much time do you spend on tasks outside your zone of genius?",
    options: [
      { label: "1-5 hours per week", value: "low" },
      { label: "5-15 hours per week", value: "medium" },
      { label: "15+ hours per week", value: "high" },
      { label: "I'm not sure — it all feels heavy", value: "overwhelmed" },
    ],
  },
  {
    question: "What would a breakthrough look like for you in the next 90 days?",
    options: [
      { label: "Zero audit citations", value: "compliance_win" },
      { label: "Doubling my income", value: "revenue_win" },
      { label: "More time with family", value: "balance_win" },
      { label: "Clarity on my next big move", value: "clarity_win" },
    ],
  },
];

const RESULTS: Record<string, QuizResult> = {
  compliance: {
    segment: "compliance-focused",
    headline: "Your Leadership Blind Spot: Compliance Risk",
    description: "You're focused on doing things right. Our compliance resources will help you pass every audit and protect your agency.",
    recommendedPillar: "compliance",
  },
  coaching: {
    segment: "growth-focused",
    headline: "Your Leadership Blind Spot: Untapped Growth",
    description: "You're ready to scale. Our coaching frameworks will help you monetize your expertise and lead with clarity.",
    recommendedPillar: "coaching",
  },
  faith: {
    segment: "purpose-focused",
    headline: "Your Leadership Blind Spot: Purpose Alignment",
    description: "You lead with heart. Our faith-grounded resources will help you find sustainable purpose in your leadership.",
    recommendedPillar: "faith",
  },
};

interface FunnelQuizLeadMagnetProps {
  onComplete: (result: QuizResult) => void;
  onSkip?: () => void;
}

const FunnelQuizLeadMagnet = ({ onComplete, onSkip }: FunnelQuizLeadMagnetProps) => {
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);

  const progress = Math.round(((currentQ + (selected ? 1 : 0)) / QUESTIONS.length) * 100);

  const handleNext = () => {
    if (!selected) return;
    const newAnswers = [...answers, selected];
    setAnswers(newAnswers);
    setSelected(null);

    if (currentQ < QUESTIONS.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      // Calculate result
      const scores: Record<string, number> = { compliance: 0, coaching: 0, faith: 0 };
      newAnswers.forEach((a) => {
        if (["compliance", "compliance_win"].includes(a)) scores.compliance += 2;
        if (a === "dodd") scores.compliance += 2;
        if (["growth", "revenue_win", "high"].includes(a)) scores.coaching += 2;
        if (["coach", "entrepreneur"].includes(a)) scores.coaching += 2;
        if (["purpose", "balance_win", "clarity_win"].includes(a)) scores.faith += 1.5;
        if (a === "pastor") scores.faith += 2;
        if (a === "team") scores.coaching += 1;
        if (a === "overwhelmed") scores.coaching += 1;
        if (a === "medium") scores.coaching += 0.5;
        if (a === "low") scores.faith += 0.5;
      });

      const top = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
      const result = RESULTS[top] || RESULTS.coaching;

      sessionStorage.setItem("audience_segment", result.segment);
      setShowResult(true);

      // Short delay to show result before completing
      setTimeout(() => onComplete(result), 2500);
    }
  };

  const handleBack = () => {
    if (currentQ > 0) {
      setCurrentQ(currentQ - 1);
      setSelected(answers[currentQ - 1] || null);
      setAnswers(answers.slice(0, -1));
    }
  };

  if (showResult) {
    const scores: Record<string, number> = { compliance: 0, coaching: 0, faith: 0 };
    answers.forEach((a) => {
      if (["compliance", "compliance_win", "dodd"].includes(a)) scores.compliance += 2;
      if (["growth", "revenue_win", "high", "coach", "entrepreneur"].includes(a)) scores.coaching += 2;
      if (["purpose", "balance_win", "clarity_win", "pastor"].includes(a)) scores.faith += 1.5;
    });
    const top = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
    const result = RESULTS[top] || RESULTS.coaching;

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-8 px-4"
      >
        <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
          <Sparkles className="w-8 h-8 text-accent" />
        </div>
        <h3 className="font-heading text-2xl font-bold text-white mb-2">{result.headline}</h3>
        <p className="text-white/70 font-body mb-4 max-w-md mx-auto">{result.description}</p>
        <p className="text-xs text-accent font-body animate-pulse">Personalizing your experience...</p>
      </motion.div>
    );
  }

  const q = QUESTIONS[currentQ];

  return (
    <div className="max-w-lg mx-auto">
      <div className="text-center mb-6">
        <h3 className="font-heading text-xl md:text-2xl font-bold text-white mb-2">
          🔍 Discover Your Leadership Blind Spot
        </h3>
        <p className="text-white/60 font-body text-sm">Answer 4 quick questions to get personalized recommendations</p>
      </div>

      <Progress value={progress} className="h-1.5 mb-6" />

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQ}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="border-accent/20 bg-card/95 backdrop-blur">
            <CardContent className="p-5">
              <p className="text-xs text-muted-foreground font-body mb-2">
                Question {currentQ + 1} of {QUESTIONS.length}
              </p>
              <h4 className="font-heading font-bold text-lg mb-4">{q.question}</h4>

              <div className="space-y-2">
                {q.options.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setSelected(opt.value)}
                    className={cn(
                      "w-full text-left p-3 rounded-lg border text-sm font-body transition-all",
                      selected === opt.value
                        ? "border-accent bg-accent/10 text-foreground"
                        : "border-border bg-card hover:border-accent/40"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between mt-5">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={currentQ === 0 ? onSkip : handleBack}
                  className="text-muted-foreground"
                >
                  {currentQ === 0 ? (
                    "Skip quiz"
                  ) : (
                    <>
                      <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back
                    </>
                  )}
                </Button>
                <Button
                  size="sm"
                  onClick={handleNext}
                  disabled={!selected}
                  className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold"
                >
                  {currentQ < QUESTIONS.length - 1 ? "Next" : "See My Result"}
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default FunnelQuizLeadMagnet;
