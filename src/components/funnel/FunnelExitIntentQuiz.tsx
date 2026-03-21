import { useState, useEffect, useCallback } from "react";
import { X } from "lucide-react";
import FunnelQuizLeadMagnet from "@/components/funnel/FunnelQuizLeadMagnet";
import type { QuizResult } from "@/components/funnel/FunnelQuizLeadMagnet";

interface FunnelExitIntentQuizProps {
  fallbackHeadline?: string;
  fallbackOffer?: string;
  onClaim?: () => void;
  quizTitle?: string;
  quizSubtitle?: string;
  quizQuestions?: { question: string; options: { label: string; value: string }[] }[];
  quizResults?: Record<string, QuizResult>;
  quizScoreCalculator?: (answers: string[]) => string;
}

const FunnelExitIntentQuiz = ({ fallbackHeadline, fallbackOffer, onClaim, quizTitle, quizSubtitle, quizQuestions, quizResults, quizScoreCalculator }: FunnelExitIntentQuizProps) => {
  const [show, setShow] = useState(false);

  const handleMouseLeave = useCallback((e: MouseEvent) => {
    if (e.clientY <= 5 && !sessionStorage.getItem("funnel_exit_quiz_shown") && !sessionStorage.getItem("funnel_exit_quiz_dismissed")) {
      if (!sessionStorage.getItem("audience_segment")) {
        setShow(true);
        sessionStorage.setItem("funnel_exit_quiz_shown", "true");
      }
    }
  }, []);

  useEffect(() => {
    document.addEventListener("mouseleave", handleMouseLeave);
    return () => document.removeEventListener("mouseleave", handleMouseLeave);
  }, [handleMouseLeave]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-foreground/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="relative max-w-lg mx-4 w-full">
        <button
          onClick={() => { sessionStorage.setItem("funnel_exit_quiz_dismissed", "true"); setShow(false); }}
          className="absolute -top-2 -right-2 z-10 w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground hover:text-foreground shadow-lg"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="bg-card border border-border rounded-2xl shadow-xl p-6">
          <p className="text-center text-sm text-accent font-semibold font-body mb-4">
            ⚡ Before you go — take 30 seconds to unlock personalized recommendations
          </p>
          <FunnelQuizLeadMagnet
            onComplete={() => {
              setShow(false);
              onClaim?.();
            }}
            onSkip={() => setShow(false)}
            title={quizTitle}
            subtitle={quizSubtitle}
            questions={quizQuestions}
            results={quizResults}
            scoreCalculator={quizScoreCalculator}
          />
        </div>
      </div>
    </div>
  );
};

export default FunnelExitIntentQuiz;
