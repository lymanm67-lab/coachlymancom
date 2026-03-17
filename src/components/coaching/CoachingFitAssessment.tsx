import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, ArrowRight, CheckCircle } from "lucide-react";
import { useAIInsight } from "@/hooks/useAIInsight";
import ReactMarkdown from "react-markdown";

const QUESTIONS = [
  {
    q: "What's your biggest coaching challenge right now?",
    options: [
      "Getting new clients consistently",
      "Keeping clients engaged long-term",
      "Scaling beyond 1-on-1 sessions",
      "Building confidence in my coaching ability",
    ],
  },
  {
    q: "How long have you been coaching?",
    options: [
      "Haven't started yet — still exploring",
      "Less than 1 year",
      "1-3 years",
      "3+ years",
    ],
  },
  {
    q: "What would make the biggest difference for your practice?",
    options: [
      "Proven frameworks and structure",
      "Business systems and automation",
      "A mentor who's been there",
      "A community of like-minded coaches",
    ],
  },
];

export default function CoachingFitAssessment() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const { response, loading, error, generate, reset } = useAIInsight();

  const handleAnswer = (answer: string) => {
    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);

    if (newAnswers.length === QUESTIONS.length) {
      generate("coaching-fit",
        `My answers: 1) Challenge: ${newAnswers[0]}. 2) Experience: ${newAnswers[1]}. 3) Need: ${newAnswers[2]}. What's my coaching readiness and recommended path?`,
        { answers: newAnswers }
      );
      setStep(3); // results
    } else {
      setStep(step + 1);
    }
  };

  const handleReset = () => {
    setStep(0);
    setAnswers([]);
    reset();
  };

  return (
    <Card className="border-accent/20 bg-gradient-to-br from-accent/5 to-transparent overflow-hidden">
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-accent" />
          <h3 className="font-heading font-bold">Is Coaching Right for You?</h3>
        </div>

        <AnimatePresence mode="wait">
          {step < 3 ? (
            <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <p className="text-xs text-muted-foreground mb-1">Question {step + 1} of 3</p>
              <p className="font-body text-sm font-medium mb-4">{QUESTIONS[step].q}</p>
              <div className="space-y-2">
                {QUESTIONS[step].options.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => handleAnswer(opt)}
                    className="w-full text-left p-3 rounded-lg border border-border/50 hover:border-accent/40 hover:bg-accent/5 transition-all text-sm font-body"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div key="results" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              {loading && !response && (
                <div className="flex items-center gap-2 text-accent py-4">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm font-body">Analyzing your coaching readiness...</span>
                </div>
              )}

              {(response || loading) && (
                <div className="prose prose-sm max-w-none text-muted-foreground font-body">
                  <ReactMarkdown>{response}</ReactMarkdown>
                  {loading && <span className="inline-block w-2 h-4 bg-accent/60 animate-pulse ml-0.5" />}
                </div>
              )}

              {error && <p className="text-sm text-destructive">{error}</p>}

              {!loading && response && (
                <div className="flex gap-2 mt-4">
                  <Button onClick={handleReset} variant="ghost" size="sm" className="text-muted-foreground text-xs">
                    Retake
                  </Button>
                  <Button asChild size="sm" className="bg-accent hover:bg-accent/90 text-accent-foreground">
                    <a href="/strategy-call">Book a Strategy Call <ArrowRight className="w-3 h-3 ml-1" /></a>
                  </Button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
