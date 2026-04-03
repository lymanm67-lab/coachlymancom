import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, Sparkles, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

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

const DEFAULT_QUESTIONS: QuizQuestion[] = [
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

const DEFAULT_RESULTS: Record<string, QuizResult> = {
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

export const FINANCIAL_QUESTIONS: QuizQuestion[] = [
  {
    question: "What's your biggest financial challenge right now?",
    options: [
      { label: "I don't know where my money is going", value: "visibility" },
      { label: "I can't separate personal & business finances", value: "separation" },
      { label: "Hidden subscriptions and recurring charges", value: "waste" },
      { label: "No confidence in my spending decisions", value: "confidence" },
    ],
  },
  {
    question: "How do you currently track your finances?",
    options: [
      { label: "Spreadsheets or manual tracking", value: "manual" },
      { label: "Multiple banking apps", value: "fragmented" },
      { label: "I check my balance and hope for the best", value: "guessing" },
      { label: "An app that doesn't give me the full picture", value: "incomplete" },
    ],
  },
  {
    question: "What would financial clarity mean for you?",
    options: [
      { label: "Knowing exactly what I can safely spend", value: "safe_spend" },
      { label: "Eliminating waste and unnecessary expenses", value: "eliminate_waste" },
      { label: "Seeing personal and business money in one place", value: "unified" },
      { label: "Planning ahead without financial surprises", value: "forecasting" },
    ],
  },
  {
    question: "What would a financial breakthrough look like in the next 30 days?",
    options: [
      { label: "Finding and cancelling hidden subscriptions", value: "cut_waste" },
      { label: "Having a clear picture of my cash flow", value: "cash_flow" },
      { label: "Feeling confident about my daily spending", value: "daily_confidence" },
      { label: "Being organized for taxes and growth", value: "tax_ready" },
    ],
  },
];

export const FINANCIAL_RESULTS: Record<string, QuizResult> = {
  visibility: {
    segment: "visibility-focused",
    headline: "Your Financial Blind Spot: Lack of Visibility",
    description: "You're earning well but can't see the full picture. Prism gives you one unified dashboard to see, understand, and control every dollar.",
    recommendedPillar: "coaching",
  },
  control: {
    segment: "control-focused",
    headline: "Your Financial Blind Spot: Hidden Waste",
    description: "Unnecessary subscriptions and scattered charges are draining your accounts. Prism finds them and helps you eliminate waste instantly.",
    recommendedPillar: "coaching",
  },
  confidence: {
    segment: "confidence-focused",
    headline: "Your Financial Blind Spot: Decision Uncertainty",
    description: "You're making financial decisions without full data. Prism's safe-to-spend and forecasting tools give you the confidence to act decisively.",
    recommendedPillar: "coaching",
  },
};

const defaultScoreCalculator = (answers: string[]): string => {
  const scores: Record<string, number> = { compliance: 0, coaching: 0, faith: 0 };
  answers.forEach((a) => {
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
  return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
};

const financialScoreCalculator = (answers: string[]): string => {
  const scores: Record<string, number> = { visibility: 0, control: 0, confidence: 0 };
  answers.forEach((a) => {
    if (["visibility", "separation", "fragmented", "guessing", "unified", "cash_flow"].includes(a)) scores.visibility += 1;
    if (["waste", "incomplete", "eliminate_waste", "cut_waste"].includes(a)) scores.control += 1;
    if (["confidence", "manual", "safe_spend", "forecasting", "daily_confidence", "tax_ready"].includes(a)) scores.confidence += 1;
  });
  return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
};

interface FunnelQuizLeadMagnetProps {
  onComplete: (result: QuizResult) => void;
  onSkip?: () => void;
  title?: string;
  subtitle?: string;
  questions?: QuizQuestion[];
  results?: Record<string, QuizResult>;
  scoreCalculator?: (answers: string[]) => string;
}

const FunnelQuizLeadMagnet = ({
  onComplete,
  onSkip,
  title = "🔍 Discover Your Leadership Blind Spot",
  subtitle = "Answer 4 quick questions to get personalized recommendations",
  questions: customQuestions,
  results: customResults,
  scoreCalculator: customScoreCalculator,
}: FunnelQuizLeadMagnetProps) => {
  const QUESTIONS = customQuestions || DEFAULT_QUESTIONS;
  const RESULTS = customResults || DEFAULT_RESULTS;
  const calcScore = customScoreCalculator || defaultScoreCalculator;
  const { toast } = useToast();

  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [phase, setPhase] = useState<"quiz" | "email" | "result">("quiz");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [computedResult, setComputedResult] = useState<QuizResult | null>(null);

  const progress = phase === "email" ? 100 : Math.round(((currentQ + (selected ? 1 : 0)) / QUESTIONS.length) * 100);

  const handleNext = () => {
    if (!selected) return;
    const newAnswers = [...answers, selected];
    setAnswers(newAnswers);
    setSelected(null);

    if (currentQ < QUESTIONS.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      // Quiz complete — compute result and show email gate
      const top = calcScore(newAnswers);
      const result = RESULTS[top] || Object.values(RESULTS)[0];
      setComputedResult(result);
      sessionStorage.setItem("audience_segment", result.segment);
      setPhase("email");
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !computedResult) return;
    setIsSubmitting(true);

    try {
      await supabase.from("email_subscribers").upsert(
        {
          email: email.trim().toLowerCase(),
          name: name.trim() || null,
          source: `funnel_quiz_${computedResult.segment}`,
        },
        { onConflict: "email" }
      );

      toast({ title: "Results on the way!", description: "Check your inbox for your personalized results." });
      setPhase("result");
      setTimeout(() => onComplete(computedResult), 2500);
    } catch {
      toast({ title: "Something went wrong", description: "Please try again.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    if (currentQ > 0) {
      setCurrentQ(currentQ - 1);
      setSelected(answers[currentQ - 1] || null);
      setAnswers(answers.slice(0, -1));
    }
  };

  if (phase === "result" && computedResult) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-8 px-4"
      >
        <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
          <Sparkles className="w-8 h-8 text-accent" />
        </div>
        <h3 className="font-heading text-2xl font-bold mb-2">{computedResult.headline}</h3>
        <p className="text-muted-foreground font-body mb-4 max-w-md mx-auto">{computedResult.description}</p>
        <p className="text-xs text-accent font-body animate-pulse">Personalizing your experience...</p>
      </motion.div>
    );
  }

  if (phase === "email") {
    return (
      <div className="max-w-lg mx-auto">
        <Progress value={100} className="h-1.5 mb-6" />
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="border-accent/20 bg-card/95 backdrop-blur">
            <CardContent className="p-6 text-center">
              <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                <Mail className="w-7 h-7 text-accent" />
              </div>
              <h4 className="font-heading font-bold text-xl mb-2">Your Results Are Ready!</h4>
              <p className="text-muted-foreground font-body text-sm mb-5">
                Enter your email to unlock your personalized results and get a detailed action plan sent to your inbox.
              </p>
              <form onSubmit={handleEmailSubmit} className="space-y-3">
                <Input
                  type="text"
                  placeholder="Your first name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                  className="h-11"
                  aria-label="Your first name"
                  autoComplete="given-name"
                />
                <Input
                  type="email"
                  placeholder="Your best email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  maxLength={255}
                  className="h-11"
                  aria-label="Your email address"
                  autoComplete="email"
                />
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold"
                >
                  {isSubmitting ? "Unlocking..." : "Unlock My Results"}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </form>
              <p className="text-xs text-muted-foreground mt-3">We respect your privacy. Unsubscribe anytime.</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  const q = QUESTIONS[currentQ];

  return (
    <div className="max-w-lg mx-auto">
      <div className="text-center mb-6">
        <h3 className="font-heading text-xl md:text-2xl font-bold mb-2">
          {title}
        </h3>
        <p className="text-muted-foreground font-body text-sm">{subtitle}</p>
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
