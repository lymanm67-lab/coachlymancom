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
    question: "How many different tools do you use to manage your coaching practice?",
    options: [
      { label: "5+ tools — I'm drowning in apps", score: 1 },
      { label: "3–4 tools — it's messy but works", score: 2 },
      { label: "1–2 tools — fairly organized", score: 3 },
      { label: "I have one integrated system", score: 4 },
    ],
  },
  {
    question: "How confident are you in choosing the right coaching framework for each client?",
    options: [
      { label: "I mostly wing it with no clear framework", score: 1 },
      { label: "I know one framework but need more", score: 2 },
      { label: "I use 2–3 frameworks comfortably", score: 3 },
      { label: "I confidently deploy 5+ frameworks", score: 4 },
    ],
  },
  {
    question: "How would you describe your client pipeline right now?",
    options: [
      { label: "I struggle to find any clients", score: 1 },
      { label: "Inconsistent — feast or famine", score: 2 },
      { label: "Steady but want to grow", score: 3 },
      { label: "Full pipeline — need to scale systems", score: 4 },
    ],
  },
  {
    question: "Do you have a mentor or master coach guiding your practice?",
    options: [
      { label: "No — I'm completely on my own", score: 1 },
      { label: "I've taken some courses but no mentor", score: 2 },
      { label: "I have peers but no dedicated mentor", score: 3 },
      { label: "Yes — I have active mentorship", score: 4 },
    ],
  },
  {
    question: "How would you rate your business systems (positioning, contracts, tracking)?",
    options: [
      { label: "Non-existent — I need everything", score: 1 },
      { label: "Basic — spreadsheets and notebooks", score: 2 },
      { label: "Decent but not scalable", score: 3 },
      { label: "Professional and automated", score: 4 },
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
      title: "Foundation Builder",
      description: "You're in the early stages of building your coaching practice. The right platform and mentorship will accelerate your path dramatically.",
      recommendation: "Start with the free Focused Driven™ platform to get your frameworks, tools, and systems in place — then apply for mentorship to fast-track your growth.",
      color: "text-destructive",
    };
  if (score <= 13)
    return {
      title: "Growing Coach",
      description: "You have coaching skills but your business infrastructure is holding you back. Systems and mentorship will unlock your next level.",
      recommendation: "The Starter investment ($29/mo) gives you unlimited clients and all 15+ frameworks. Consider mentorship to refine positioning and value alignment.",
      color: "text-secondary",
    };
  if (score <= 17)
    return {
      title: "Scaling Professional",
      description: "You're doing well but leaving growth on the table. The right systems and strategic guidance can double your impact.",
      recommendation: "The Professional plan with 1:1 mentorship will help you scale, systemize, and potentially build a team.",
      color: "text-accent",
    };
  return {
    title: "Master-Level Coach",
    description: "You're operating at a high level. The next step is thought leadership, building a team, or creating your own methodology.",
    recommendation: "Consider Enterprise access or applying for the Master Coach Mentorship to develop your unique framework and scale your organization.",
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
        source: `coach-readiness-quiz:${tier}:${finalScore}`,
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
                  Coach{" "}
                  <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">
                    Readiness Score
                  </span>
                </h2>
                <p className="font-body text-dark-section-foreground/60 mb-8 max-w-lg mx-auto">
                  Take this 60-second assessment to discover where your coaching practice stands — and get a personalized growth recommendation.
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
                  Enter your details to unlock your Coach Readiness Score and personalized growth plan.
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
                  <a href="https://www.focuseddriven.com/account/signup" target="_blank" rel="noopener noreferrer">
                    <MotionButton size="lg" {...buttonSpring} className="btn-premium w-full">
                      Start Your Practice Free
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
