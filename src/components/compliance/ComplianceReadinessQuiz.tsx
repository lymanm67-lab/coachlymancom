import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight, ArrowLeft, Shield, RotateCcw, Loader2 } from "lucide-react";
import { buttonSpring } from "@/lib/motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const MotionButton = motion.create(Button);

const questions = [
  {
    question: "How would you rate your agency's current audit readiness?",
    options: [
      { label: "We haven't prepared for an audit", score: 1 },
      { label: "We have some documentation but gaps exist", score: 2 },
      { label: "Mostly ready but need fine-tuning", score: 3 },
      { label: "Fully audit-ready with documented processes", score: 4 },
    ],
  },
  {
    question: "How organized are your employee HR files and compliance records?",
    options: [
      { label: "Scattered across folders, emails, and paper", score: 1 },
      { label: "Partially digital but inconsistent", score: 2 },
      { label: "Organized system but manual updates", score: 3 },
      { label: "Fully digital, automated, and up to date", score: 4 },
    ],
  },
  {
    question: "Do you have a system for tracking training requirements and renewals?",
    options: [
      { label: "No — we react when things expire", score: 1 },
      { label: "Spreadsheets with some tracking", score: 2 },
      { label: "System in place but not automated", score: 3 },
      { label: "Automated alerts and compliance dashboard", score: 4 },
    ],
  },
  {
    question: "How confident are you in your agency's incident reporting process?",
    options: [
      { label: "No formal process exists", score: 1 },
      { label: "Informal — staff know generally what to do", score: 2 },
      { label: "Written policy but inconsistent execution", score: 3 },
      { label: "Documented, trained, and regularly tested", score: 4 },
    ],
  },
  {
    question: "How would you describe your agency's growth infrastructure?",
    options: [
      { label: "Surviving day-to-day — no growth plan", score: 1 },
      { label: "Want to grow but systems can't handle it", score: 2 },
      { label: "Growing slowly with some structure", score: 3 },
      { label: "Scalable systems ready for expansion", score: 4 },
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
      title: "At Risk",
      description: "Your agency has significant compliance gaps that could jeopardize your license. Immediate action is needed to protect your business and the people you serve.",
      recommendation: "Schedule a Compliance Power Day with Dr. Montgomery to assess your gaps and build an action plan before your next audit.",
      color: "text-destructive",
    };
  if (score <= 13)
    return {
      title: "Needs Improvement",
      description: "You have some systems in place but critical gaps remain. An audit could reveal issues that put your license and revenue at risk.",
      recommendation: "The 5S Accelerator™ program will systematize your operations. Start with the HR Compliance Audit to identify your biggest vulnerabilities.",
      color: "text-secondary",
    };
  if (score <= 17)
    return {
      title: "Mostly Compliant",
      description: "Your foundation is solid but there's room for optimization. Small improvements now can prevent costly issues later and position you for growth.",
      recommendation: "Consider the FocusOS platform to automate tracking and reporting. A quarterly compliance review will keep you ahead of changes.",
      color: "text-accent",
    };
  return {
    title: "Audit Ready",
    description: "Congratulations — your agency is well-positioned. Focus now on scaling operations and building sustainable wealth while maintaining compliance.",
    recommendation: "Explore the Compliance + Growth consulting package to scale your agency while maintaining your excellent compliance posture.",
    color: "text-accent",
  };
};

const ComplianceReadinessQuiz = () => {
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
  const progress = (currentQ / questions.length) * 100;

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
        source: `compliance-readiness-quiz:${tier}:${finalScore}`,
      });
      if (error && error.code !== "23505") throw error;
      toast.success("Your compliance report is ready!");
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
    <section className="py-24 relative overflow-hidden bg-gradient-to-br from-[hsl(225,30%,8%)] via-[hsl(225,25%,12%)] to-[hsl(225,20%,16%)]">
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
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-dark-section-foreground">
                  Compliance{" "}
                  <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">
                    Readiness Score
                  </span>
                </h2>
                <p className="font-body text-dark-section-foreground/60 mb-8 max-w-lg mx-auto">
                  Take this 60-second assessment to find out if your agency is audit-ready — and get a personalized compliance action plan.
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
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-heading text-2xl md:text-3xl font-bold text-dark-section-foreground mb-2">
                  Your Compliance Report Is Ready!
                </h3>
                <p className="font-body text-dark-section-foreground/60 mb-8 max-w-md mx-auto">
                  Enter your details to unlock your Compliance Readiness Score and personalized action plan.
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
                  <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer">
                    <MotionButton size="lg" {...buttonSpring} className="btn-premium w-full">
                      Schedule a Compliance Review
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

export default ComplianceReadinessQuiz;
