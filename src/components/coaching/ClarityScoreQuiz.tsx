import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, ArrowLeft, Sparkles, RotateCcw, Loader2 } from "lucide-react";
import { buttonSpring } from "@/lib/motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const MotionButton = motion.create(Button);

const questions = [
  {
    question: "How often do you feel overwhelmed by competing priorities?",
    options: [
      { label: "Almost every day", score: 1 },
      { label: "A few times a week", score: 2 },
      { label: "Occasionally", score: 3 },
      { label: "Rarely — I feel in control", score: 4 },
    ],
  },
  {
    question: "When you set a goal, how often do you follow through?",
    options: [
      { label: "I rarely finish what I start", score: 1 },
      { label: "About half the time", score: 2 },
      { label: "Most of the time", score: 3 },
      { label: "Almost always", score: 4 },
    ],
  },
  {
    question: "How aligned are your daily actions with your core values?",
    options: [
      { label: "I haven't identified my core values", score: 1 },
      { label: "I know them but don't act on them", score: 2 },
      { label: "Somewhat aligned", score: 3 },
      { label: "Deeply aligned", score: 4 },
    ],
  },
  {
    question: "How confident are you in your leadership decisions?",
    options: [
      { label: "I second-guess almost everything", score: 1 },
      { label: "I often seek others' approval first", score: 2 },
      { label: "Fairly confident with occasional doubt", score: 3 },
      { label: "I lead with calm conviction", score: 4 },
    ],
  },
  {
    question: "How would you describe your current energy and motivation?",
    options: [
      { label: "Burned out and running on fumes", score: 1 },
      { label: "Up and down — inconsistent", score: 2 },
      { label: "Steady but could be better", score: 3 },
      { label: "Energized and purposeful", score: 4 },
    ],
  },
];

type ResultTier = {
  title: string;
  description: string;
  recommendation: string;
  color: string;
};

const getResult = (score: number): ResultTier => {
  if (score <= 8)
    return {
      title: "Clarity Crisis",
      description: "You're operating in survival mode. Without intervention, burnout is inevitable.",
      recommendation: "You need the full 90-Day Clarity Sprint — 1:1 coaching to rebuild from the ground up.",
      color: "text-destructive",
    };
  if (score <= 13)
    return {
      title: "Clarity Gap",
      description: "You have potential but lack the systems and accountability to unlock it consistently.",
      recommendation: "The Focused Driven Lifestyle Coaching program will give you the structure you need.",
      color: "text-secondary",
    };
  if (score <= 17)
    return {
      title: "Clarity Builder",
      description: "You're doing well but leaving growth on the table. Small shifts can create big breakthroughs.",
      recommendation: "A targeted coaching engagement or the Clarity App can accelerate your next level.",
      color: "text-accent",
    };
  return {
    title: "Clarity Leader",
    description: "You're operating at a high level. The next step is multiplying your impact through others.",
    recommendation: "Consider Speaking & Training or Book Writing Coaching to expand your influence.",
    color: "text-accent",
  };
};

const ClarityScoreQuiz = () => {
  const [started, setStarted] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showLeadCapture, setShowLeadCapture] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [saving, setSaving] = useState(false);

  const totalScore = answers.reduce((a, b) => a + b, 0);
  const quizDone = answers.length === questions.length;
  const result = quizDone ? getResult(totalScore) : null;
  const progress = ((currentQ) / questions.length) * 100;

  const handleSelect = (score: number, index: number) => {
    setSelectedOption(index);
    setTimeout(() => {
      const newAnswers = [...answers];
      newAnswers[currentQ] = score;
      setAnswers(newAnswers);
      setSelectedOption(null);
      if (currentQ < questions.length - 1) {
        setCurrentQ(currentQ + 1);
      } else {
        // Last question answered — show lead capture
        setTimeout(() => setShowLeadCapture(true), 300);
      }
    }, 400);
  };

  const handleBack = () => {
    if (currentQ > 0) {
      setCurrentQ(currentQ - 1);
      setAnswers(answers.slice(0, -1));
    }
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const finalScore = answers.reduce((a, b) => a + b, 0);
      const tier = getResult(finalScore).title;
      const { error } = await supabase.from("email_subscribers").insert({
        email: leadEmail.trim(),
        name: leadName.trim() || null,
        source: `clarity-quiz:${tier}:${finalScore}`,
      });
      if (error) {
        if (error.code === "23505") {
          // duplicate — still show results
        } else {
          throw error;
        }
      }
      toast.success("Your results are ready!");
    } catch {
      toast.error("Something went wrong. Showing your results anyway.");
    } finally {
      setSaving(false);
      setShowLeadCapture(false);
      setShowResult(true);
    }
  };

  const handleSkip = () => {
    setShowLeadCapture(false);
    setShowResult(true);
  };

  const handleReset = () => {
    setStarted(false);
    setCurrentQ(0);
    setAnswers([]);
    setSelectedOption(null);
    setShowLeadCapture(false);
    setShowResult(false);
    setLeadName("");
    setLeadEmail("");
  };

  return (
    <section className="py-24 relative overflow-hidden bg-gradient-to-br from-[#0d1321] via-[#131b2e] to-[#17203a]">
      <div className="absolute top-20 left-[15%] w-80 h-80 bg-accent/[0.06] rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-[10%] w-72 h-72 bg-secondary/[0.05] rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-2xl mx-auto">
          <AnimatePresence mode="wait">
            {!started ? (
              <motion.div
                key="intro"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="text-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-secondary flex items-center justify-center mx-auto mb-6">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-dark-section-foreground">
                  What&apos;s Your{" "}
                  <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">
                    Clarity Score
                  </span>
                  ?
                </h2>
                <p className="font-body text-dark-section-foreground/60 mb-8 max-w-lg mx-auto">
                  Take this 60-second assessment to discover where you stand on the clarity spectrum — and get a personalized coaching recommendation.
                </p>
                <MotionButton
                  size="lg"
                  onClick={() => setStarted(true)}
                  {...buttonSpring}
                  className="btn-premium"
                >
                  Start the Assessment
                  <ArrowRight className="w-5 h-5 ml-2" />
                </MotionButton>
              </motion.div>

            ) : showLeadCapture && !showResult ? (
              <motion.div
                key="lead-capture"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="text-center"
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent to-secondary flex items-center justify-center mx-auto mb-6">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-heading text-2xl md:text-3xl font-bold text-dark-section-foreground mb-2">
                  Your Results Are Ready!
                </h3>
                <p className="font-body text-dark-section-foreground/60 mb-8 max-w-md mx-auto">
                  Enter your name and email to unlock your personalized Clarity Score and coaching recommendation.
                </p>
                <form onSubmit={handleLeadSubmit} className="space-y-4 max-w-sm mx-auto">
                  <Input
                    placeholder="Your name"
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    className="bg-white/[0.06] border-white/10 text-dark-section-foreground placeholder:text-dark-section-foreground/40 focus:border-accent"
                  />
                  <Input
                    type="email"
                    required
                    placeholder="Your email address"
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    className="bg-white/[0.06] border-white/10 text-dark-section-foreground placeholder:text-dark-section-foreground/40 focus:border-accent"
                  />
                  <MotionButton
                    type="submit"
                    size="lg"
                    disabled={saving}
                    {...buttonSpring}
                    className="btn-premium w-full"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving…
                      </>
                    ) : (
                      <>
                        See My Results
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </MotionButton>
                  <button
                    type="button"
                    onClick={handleSkip}
                    className="text-sm text-dark-section-foreground/40 hover:text-dark-section-foreground/60 transition-colors"
                  >
                    Skip — show my results
                  </button>
                </form>
              </motion.div>

            ) : showResult && result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="text-center"
              >
                <div className="mb-6">
                  <span className="text-6xl font-heading font-bold text-dark-section-foreground">
                    {totalScore}
                  </span>
                  <span className="text-2xl text-dark-section-foreground/40 font-heading">/20</span>
                </div>
                <h3 className={`font-heading text-2xl md:text-3xl font-bold mb-3 ${result.color}`}>
                  {result.title}
                </h3>
                <p className="font-body text-dark-section-foreground/70 mb-4">
                  {result.description}
                </p>
                <div className="rounded-xl bg-white/[0.05] border border-accent/20 p-6 mb-8">
                  <p className="text-sm text-dark-section-foreground/50 uppercase tracking-wider mb-2">
                    Our Recommendation
                  </p>
                  <p className="font-body text-dark-section-foreground/80">
                    {result.recommendation}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <a href="https://www.focusosapp.com" target="_blank" rel="noopener noreferrer">
                    <MotionButton size="lg" {...buttonSpring} className="btn-premium w-full">
                      Schedule Your Clarity Call
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </MotionButton>
                  </a>
                  <MotionButton
                    size="lg"
                    variant="outline"
                    onClick={handleReset}
                    {...buttonSpring}
                    className="border-dark-section-foreground/30 text-dark-section-foreground hover:bg-dark-section-foreground/10"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Retake Quiz
                  </MotionButton>
                </div>
              </motion.div>

            ) : (
              <motion.div
                key={`q-${currentQ}`}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.3 }}
              >
                {/* Progress bar */}
                <div className="mb-8">
                  <div className="flex justify-between text-sm text-dark-section-foreground/50 mb-2">
                    <span>Question {currentQ + 1} of {questions.length}</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-accent to-secondary rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.4 }}
                    />
                  </div>
                </div>

                <h3 className="font-heading text-xl md:text-2xl font-bold text-dark-section-foreground mb-6">
                  {questions[currentQ].question}
                </h3>

                <div className="space-y-3">
                  {questions[currentQ].options.map((option, i) => (
                    <motion.button
                      key={i}
                      onClick={() => handleSelect(option.score, i)}
                      className={`w-full text-left rounded-xl border p-4 transition-all duration-300 ${
                        selectedOption === i
                          ? "border-accent bg-accent/20 text-dark-section-foreground"
                          : "border-white/10 bg-white/[0.03] hover:border-accent/40 hover:bg-white/[0.06] text-dark-section-foreground/80"
                      }`}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <span className="font-body">{option.label}</span>
                    </motion.button>
                  ))}
                </div>

                {currentQ > 0 && (
                  <button
                    onClick={handleBack}
                    className="flex items-center gap-2 text-dark-section-foreground/50 hover:text-dark-section-foreground/80 mt-6 text-sm transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Previous question
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default ClarityScoreQuiz;
