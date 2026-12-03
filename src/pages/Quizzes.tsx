import { useState, useCallback } from "react";
import confetti from "canvas-confetti";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { ArrowRight, ArrowLeft, RotateCcw, Heart, Target, Shield, Calendar, CheckCircle2, Sparkles, Mail, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";
import Header from "@/components/Header";
import Breadcrumbs from "@/components/Breadcrumbs";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Question {
  text: string;
  subtitle: string;
  options: { label: string; description: string; scores: { greeks: number; coaching: number; compliance: number } }[];
}

const questions: Question[] = [
  {
    text: "What is your biggest challenge right now?",
    subtitle: "This helps us understand where you need the most support.",
    options: [
      { label: "Faith & Identity", description: "Feeling torn between my faith and my cultural identity", scores: { greeks: 3, coaching: 0, compliance: 0 } },
      { label: "Focus & Direction", description: "Lacking focus, clarity, or direction in my life and leadership", scores: { greeks: 0, coaching: 3, compliance: 0 } },
      { label: "Business Compliance", description: "Keeping my agency compliant and scaling sustainably", scores: { greeks: 0, coaching: 0, compliance: 3 } },
      { label: "All of the Above", description: "I need help on multiple fronts", scores: { greeks: 1, coaching: 1, compliance: 1 } },
    ],
  },
  {
    text: "Which best describes your professional role?",
    subtitle: "We'll tailor recommendations to your career stage.",
    options: [
      { label: "Ministry Leader", description: "Ministry leader, chaplain, or faith community organizer", scores: { greeks: 3, coaching: 1, compliance: 0 } },
      { label: "Executive / Entrepreneur", description: "Executive, entrepreneur, or high-capacity professional", scores: { greeks: 0, coaching: 3, compliance: 1 } },
      { label: "Agency Owner", description: "DODD or HCBS agency owner or operator", scores: { greeks: 0, coaching: 1, compliance: 3 } },
      { label: "Emerging Leader", description: "Student, emerging leader, or career changer", scores: { greeks: 1, coaching: 2, compliance: 0 } },
    ],
  },
  {
    text: "What kind of support would help you most?",
    subtitle: "Choose the option that resonates most strongly.",
    options: [
      { label: "Community & Teaching", description: "Biblical teaching and a community that understands my journey", scores: { greeks: 3, coaching: 0, compliance: 0 } },
      { label: "Personal Coaching", description: "A personal coach to help me build discipline and follow through", scores: { greeks: 0, coaching: 3, compliance: 0 } },
      { label: "Systems & Frameworks", description: "Systems, frameworks, and audit preparation for my business", scores: { greeks: 0, coaching: 0, compliance: 3 } },
      { label: "Blended Approach", description: "A mix of personal development and operational guidance", scores: { greeks: 0, coaching: 2, compliance: 2 } },
    ],
  },
  {
    text: "Are you a member of a Black Greek Letter Organization?",
    subtitle: "This helps us personalize your faith integration pathway.",
    options: [
      { label: "Yes — Faith Matters", description: "Yes, and faith integration matters deeply to me", scores: { greeks: 3, coaching: 0, compliance: 0 } },
      { label: "Yes — Business Focused", description: "Yes, but my main focus is leadership or business growth", scores: { greeks: 1, coaching: 2, compliance: 1 } },
      { label: "No — Faith Curious", description: "No, but I am interested in faith and identity topics", scores: { greeks: 1, coaching: 1, compliance: 0 } },
      { label: "No — Business Focused", description: "No, my focus is business operations and compliance", scores: { greeks: 0, coaching: 0, compliance: 3 } },
    ],
  },
  {
    text: "What does success look like in the next 12 months?",
    subtitle: "Your answer shapes our final recommendation.",
    options: [
      { label: "Values Alignment", description: "Living fully aligned with my faith and values without compromise", scores: { greeks: 3, coaching: 1, compliance: 0 } },
      { label: "Unstoppable Momentum", description: "Having crystal clear priorities and unstoppable momentum", scores: { greeks: 0, coaching: 3, compliance: 0 } },
      { label: "Audit-Ready Growth", description: "Passing every audit and growing my agency with confidence", scores: { greeks: 0, coaching: 0, compliance: 3 } },
      { label: "Peace & Purpose", description: "Leading with peace, purpose, and a sustainable plan", scores: { greeks: 1, coaching: 1, compliance: 1 } },
    ],
  },
];

const pathways = {
  greeks: {
    title: "Sacred Greeks",
    subtitle: "Identity and Faith Integration",
    description: "You are searching for clarity at the intersection of faith, culture, and calling. Sacred Greeks will help you reconcile your identity and walk confidently in your purpose.",
    icon: Heart,
    link: "/sacred-greeks",
    color: "bg-yellow-400",
  },
  coaching: {
    title: "Focused Driven Coaching",
    subtitle: "Personal Clarity and Leadership Alignment",
    description: "You are ready to sharpen your focus, build sustainable habits, and lead with intention. The Focused Driven Clarity App and personalized coaching will transform your leadership.",
    icon: Target,
    link: "/focus-driven-coaching",
    color: "bg-yellow-400",
  },
  compliance: {
    title: "FocusOS and Compliance",
    subtitle: "Structure, Compliance, and Sustainable Wealth",
    description: "You need systems, compliance support, and a clear operational framework to protect and scale your agency. FocusOS will help you build with confidence.",
    icon: Shield,
    link: "/focused-driven-compliance",
    color: "bg-yellow-400",
  },
};

const Quizzes = () => {
  const isMobile = useIsMobile();
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [scores, setScores] = useState({ greeks: 0, coaching: 0, compliance: 0 });
  const [showResult, setShowResult] = useState(false);
  const [showEmailCapture, setShowEmailCapture] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [emailSubmitting, setEmailSubmitting] = useState(false);
  const [started, setStarted] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [slideDirection, setSlideDirection] = useState<"left" | "right">("left");
  const [isAnimating, setIsAnimating] = useState(false);

  const handleSelect = (index: number) => {
    setSelectedOption(index);
  };

  const handleContinue = () => {
    if (selectedOption === null) return;
    const optionScores = questions[currentQuestion].options[selectedOption].scores;
    const newScores = {
      greeks: scores.greeks + optionScores.greeks,
      coaching: scores.coaching + optionScores.coaching,
      compliance: scores.compliance + optionScores.compliance,
    };
    setScores(newScores);
    setAnswers([...answers, selectedOption]);

    if (currentQuestion < questions.length - 1) {
      setSlideDirection("left");
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedOption(null);
        setIsAnimating(false);
      }, 250);
    } else {
      setShowEmailCapture(true);
      // Fire celebration confetti
      const end = Date.now() + 1500;
      const colors = ["#facc15", "#ffffff", "#3b82f6"];
      (function frame() {
        confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0 }, colors });
        confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1 }, colors });
        if (Date.now() < end) requestAnimationFrame(frame);
      })();
    }
  };

  const handleEmailSubmit = async () => {
    if (!email || !/^[^@]+@[^@]+\.[^@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setEmailSubmitting(true);
    try {
      const result = getResult();
      await supabase.from("email_subscribers").insert({
        email: email.trim(),
        name: name.trim() || null,
        source: `quiz_result_${result.title.toLowerCase().replace(/\s+/g, "_")}`,
      });
      toast.success("Your results have been saved! Check your inbox soon.");
    } catch (err) {
      // Silently continue — don't block the user from seeing results
      console.error(err);
    } finally {
      setEmailSubmitting(false);
      setShowEmailCapture(false);
      setShowResult(true);
      // Store pathway result for Training page filtering
      const pathway = getResult();
      const pathwayKey = scores.greeks >= scores.coaching && scores.greeks >= scores.compliance ? "greeks" : scores.coaching >= scores.compliance ? "coaching" : "compliance";
      localStorage.setItem("quiz_pathway", pathwayKey);
    }
  };

  const handleSkipEmail = () => {
    setShowEmailCapture(false);
    setShowResult(true);
    // Store pathway result for Training page filtering
    const pathwayKey = scores.greeks >= scores.coaching && scores.greeks >= scores.compliance ? "greeks" : scores.coaching >= scores.compliance ? "coaching" : "compliance";
    localStorage.setItem("quiz_pathway", pathwayKey);
  };

  const handleBack = () => {
    if (currentQuestion > 0) {
      const prevAnswer = answers[answers.length - 1];
      const prevScores = questions[currentQuestion - 1].options[prevAnswer].scores;
      setSlideDirection("right");
      setIsAnimating(true);
      setTimeout(() => {
        setScores({
          greeks: scores.greeks - prevScores.greeks,
          coaching: scores.coaching - prevScores.coaching,
          compliance: scores.compliance - prevScores.compliance,
        });
        setAnswers(answers.slice(0, -1));
        setCurrentQuestion(currentQuestion - 1);
        setSelectedOption(prevAnswer);
        setIsAnimating(false);
      }, 250);
    } else {
      setStarted(false);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setScores({ greeks: 0, coaching: 0, compliance: 0 });
    setShowResult(false);
    setShowEmailCapture(false);
    setEmail("");
    setName("");
    setStarted(false);
    setSelectedOption(null);
    setAnswers([]);
  };

  const getResult = () => {
    const max = Math.max(scores.greeks, scores.coaching, scores.compliance);
    if (scores.greeks === max) return pathways.greeks;
    if (scores.coaching === max) return pathways.coaching;
    return pathways.compliance;
  };

  const getSecondary = () => {
    const result = getResult();
    const remaining = Object.entries(pathways).filter(([, v]) => v.title !== result.title);
    remaining.sort((a, b) => {
      const scoreA = scores[a[0] as keyof typeof scores];
      const scoreB = scores[b[0] as keyof typeof scores];
      return scoreB - scoreA;
    });
    return remaining[0][1];
  };

  const progressPercent = started ? ((currentQuestion + 1) / questions.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-[#0a0e27] text-white">
      <Helmet>
        <title>Pathway Quiz | Find Your Leadership Path | Dr. Lyman Montgomery</title>
        <meta name="description" content="Take this short quiz to discover which Focused Driven Leadership pathway is right for you — Sacred Greeks, Coaching, or FocusOS Compliance." />
        <link rel="canonical" href="https://www.coachlyman.com/quizzes" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Quiz",
          name: "Pathway Quiz — Find Your Leadership Path",
          description: "Discover which Focused Driven Leadership pathway is right for you — Sacred Greeks, Coaching, or FocusOS Compliance.",
          url: "https://www.coachlyman.com/quizzes",
          author: { "@type": "Person", name: "Dr. Lyman A. Montgomery", url: "https://www.coachlyman.com" },
          isAccessibleForFree: true
        })}</script>
        <meta property="og:title" content="Pathway Quiz | Which Leadership Path Is Right for You?" />
        <meta property="og:description" content="Answer 5 quick questions to discover your ideal pathway in the Focused Driven Leadership Ecosystem by Dr. Lyman Montgomery." />
        <meta property="og:url" content="https://www.coachlyman.com/quizzes" />
        <meta property="og:image" content="https://www.coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
      </Helmet>
      {isMobile && <Header />}
      {isMobile && <Breadcrumbs items={[{ label: "Pathway Quiz" }]} />}

      {/* Top bar with progress */}
      {started && !showResult && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-[#0a0e27]/95 backdrop-blur-sm border-b border-white/10">
          <div className="h-1 bg-white/10">
            <div
              className="h-full bg-yellow-400 transition-all duration-700 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
            <button onClick={handleBack} className="flex items-center gap-1.5 text-sm text-white/60 hover:text-white transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <span className="text-sm text-white/50 font-medium">
              {currentQuestion + 1} of {questions.length}
            </span>
            <button onClick={resetQuiz} className="text-sm text-white/40 hover:text-white/70 transition-colors">
              Start over
            </button>
          </div>
        </div>
      )}

      {/* Start Screen */}
      {!started && !showResult && (
        <div className="min-h-screen flex items-center justify-center px-4">
          <div className="max-w-2xl mx-auto text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-yellow-400/10 border border-yellow-400/30 text-yellow-400 text-sm font-semibold uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              Find Your Path
            </div>

            <h1 className="text-5xl md:text-7xl font-bold leading-[1.1] tracking-tight">
              Where are you in your{" "}
              <span className="text-yellow-400">leadership journey?</span>
            </h1>

            <p className="text-lg md:text-xl text-white/60 max-w-xl mx-auto leading-relaxed">
              Answer 5 quick questions to discover which part of the Focused Driven Leadership Ecosystem is the best fit for where you are right now.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <button
                onClick={() => setStarted(true)}
                className="group flex items-center gap-3 px-8 py-4 bg-yellow-400 hover:bg-yellow-300 text-[#0a0e27] font-bold text-lg rounded-xl transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_40px_rgba(250,204,21,0.3)]"
              >
                Get Started
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </button>
              <span className="text-sm text-white/40">Takes less than 2 minutes</span>
            </div>
          </div>
        </div>
      )}

      {/* Questions */}
      {started && !showResult && (
        <div className="min-h-screen flex items-center justify-center px-4 pt-20 pb-8">
          <div
            className={`max-w-2xl mx-auto w-full transition-all duration-300 ease-out ${
              isAnimating
                ? slideDirection === "left"
                  ? "opacity-0 -translate-x-8"
                  : "opacity-0 translate-x-8"
                : "opacity-100 translate-x-0"
            }`}
            key={currentQuestion}
          >
            <div className="space-y-8">
              {/* Question */}
              <div className="space-y-3">
                <h2 className="text-3xl md:text-4xl font-bold leading-tight">
                  {questions[currentQuestion].text}
                </h2>
                <p className="text-white/50 text-lg">
                  {questions[currentQuestion].subtitle}
                </p>
              </div>

              {/* Options */}
              <div className="space-y-3">
                {questions[currentQuestion].options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleSelect(index)}
                    className={`w-full text-left p-5 rounded-xl border-2 transition-all duration-200 group ${
                      selectedOption === index
                        ? "border-yellow-400 bg-yellow-400/10 shadow-[0_0_30px_rgba(250,204,21,0.1)]"
                        : "border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/10"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                        selectedOption === index
                          ? "border-yellow-400 bg-yellow-400"
                          : "border-white/30"
                      }`}>
                        {selectedOption === index && (
                          <CheckCircle2 className="w-4 h-4 text-[#0a0e27]" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`font-semibold text-lg transition-colors ${
                          selectedOption === index ? "text-yellow-400" : "text-white"
                        }`}>
                          {option.label}
                        </p>
                        <p className="text-white/50 text-sm mt-1">{option.description}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Continue button */}
              <div className="pt-4">
                <button
                  onClick={handleContinue}
                  disabled={selectedOption === null}
                  className={`w-full flex items-center justify-center gap-3 px-8 py-4 font-bold text-lg rounded-xl transition-all duration-300 ${
                    selectedOption !== null
                      ? "bg-yellow-400 hover:bg-yellow-300 text-[#0a0e27] hover:scale-[1.01] hover:shadow-[0_0_40px_rgba(250,204,21,0.3)]"
                      : "bg-white/10 text-white/30 cursor-not-allowed"
                  }`}
                >
                  {currentQuestion === questions.length - 1 ? "See My Results" : "Continue"}
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Email Capture */}
      {showEmailCapture && (
        <div className="min-h-screen flex items-center justify-center px-4 py-12">
          <div className="max-w-md mx-auto w-full space-y-8 animate-fade-in text-center">
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-yellow-400/10 border border-yellow-400/30 text-yellow-400 text-sm font-semibold uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              Results Ready
            </div>

            <div className="w-16 h-16 rounded-2xl bg-yellow-400/20 flex items-center justify-center mx-auto">
              <Mail className="w-8 h-8 text-yellow-400" />
            </div>

            <h2 className="text-3xl md:text-4xl font-bold">
              Your pathway is ready!
            </h2>
            <p className="text-white/60 text-lg leading-relaxed">
              Enter your email to receive your personalized recommendation with next steps, resources, and a free guide.
            </p>

            <div className="space-y-3 text-left">
              <input
                type="text"
                placeholder="Your name (optional)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border-2 border-white/10 text-white placeholder:text-white/30 focus:border-yellow-400 focus:outline-none transition-colors"
              />
              <input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border-2 border-white/10 text-white placeholder:text-white/30 focus:border-yellow-400 focus:outline-none transition-colors"
              />
            </div>

            <button
              onClick={handleEmailSubmit}
              disabled={emailSubmitting}
              className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-yellow-400 hover:bg-yellow-300 text-[#0a0e27] font-bold text-lg rounded-xl transition-all hover:scale-[1.01] hover:shadow-[0_0_40px_rgba(250,204,21,0.3)] disabled:opacity-60"
            >
              {emailSubmitting ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Saving...</>
              ) : (
                <>Send My Results <ArrowRight className="w-5 h-5" /></>
              )}
            </button>

            <button
              onClick={handleSkipEmail}
              className="text-white/40 hover:text-white/60 text-sm transition-colors"
            >
              Skip — just show my results
            </button>
          </div>
        </div>
      )}

      {/* Results */}
      {showResult && (() => {
        const result = getResult();
        const secondary = getSecondary();
        const ResultIcon = result.icon;
        const SecondaryIcon = secondary.icon;

        return (
          <div className="min-h-screen flex items-center justify-center px-4 py-12">
            <div className="max-w-2xl mx-auto w-full space-y-10 animate-fade-in">
              {/* Result header */}
              <div className="text-center space-y-6">
                <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-yellow-400/10 border border-yellow-400/30 text-yellow-400 text-sm font-semibold uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" />
                  Your Recommended Pathway
                </div>

                <div className="w-20 h-20 rounded-2xl bg-yellow-400 flex items-center justify-center mx-auto">
                  <ResultIcon className="w-10 h-10 text-[#0a0e27]" />
                </div>

                <h2 className="text-4xl md:text-5xl font-bold">{result.title}</h2>
                <p className="text-yellow-400 text-xl font-semibold">{result.subtitle}</p>
                <p className="text-white/60 text-lg max-w-lg mx-auto leading-relaxed">{result.description}</p>
              </div>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {"external" in result && result.external ? (
                  <a href={result.link} target="_blank" rel="noopener noreferrer">
                    <button className="w-full flex items-center justify-center gap-2 px-8 py-4 bg-yellow-400 hover:bg-yellow-300 text-[#0a0e27] font-bold text-lg rounded-xl transition-all hover:scale-[1.02] hover:shadow-[0_0_40px_rgba(250,204,21,0.3)]">
                      Explore {result.title}
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </a>
                ) : (
                  <Link to={result.link}>
                    <button className="w-full flex items-center justify-center gap-2 px-8 py-4 bg-yellow-400 hover:bg-yellow-300 text-[#0a0e27] font-bold text-lg rounded-xl transition-all hover:scale-[1.02] hover:shadow-[0_0_40px_rgba(250,204,21,0.3)]">
                      Explore {result.title}
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </Link>
                )}
                <a href="https://koalendar.com/e/meet-with-lyman-montgomery" target="_blank" rel="noopener noreferrer">
                  <button className="w-full flex items-center justify-center gap-2 px-8 py-4 border-2 border-white/20 hover:border-white/40 text-white font-bold text-lg rounded-xl transition-all hover:bg-white/5">
                    <Calendar className="w-5 h-5" />
                    Book a Clarity Call
                  </button>
                </a>
                <Link to={`/training?pathway=${scores.greeks >= scores.coaching && scores.greeks >= scores.compliance ? "greeks" : scores.coaching >= scores.compliance ? "coaching" : "compliance"}`}>
                  <button className="w-full flex items-center justify-center gap-2 px-8 py-4 border-2 border-yellow-400/30 hover:border-yellow-400/50 text-yellow-400 font-bold text-lg rounded-xl transition-all hover:bg-yellow-400/5">
                    View Your Training Tools
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </Link>
              </div>

              {/* Secondary recommendation */}
              <div className="border-2 border-dashed border-white/15 rounded-xl p-6">
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                    <SecondaryIcon className="w-7 h-7 text-yellow-400" />
                  </div>
                  <div className="text-center sm:text-left flex-1">
                    <p className="text-sm text-white/40">You may also benefit from</p>
                    <p className="font-bold text-lg">{secondary.title}</p>
                    <p className="text-sm text-white/50">{secondary.subtitle}</p>
                  </div>
                  {"external" in secondary && secondary.external ? (
                    <a href={secondary.link} target="_blank" rel="noopener noreferrer">
                      <button className="text-yellow-400 hover:text-yellow-300 text-sm font-semibold flex items-center gap-1 transition-colors">
                        Learn More <ArrowRight className="w-4 h-4" />
                      </button>
                    </a>
                  ) : (
                    <Link to={secondary.link}>
                      <button className="text-yellow-400 hover:text-yellow-300 text-sm font-semibold flex items-center gap-1 transition-colors">
                        Learn More <ArrowRight className="w-4 h-4" />
                      </button>
                    </Link>
                  )}
                </div>
              </div>

              {/* Restart */}
              <div className="text-center">
                <button onClick={resetQuiz} className="text-white/40 hover:text-white/70 text-sm flex items-center gap-2 mx-auto transition-colors">
                  <RotateCcw className="w-4 h-4" />
                  Take the Quiz Again
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default Quizzes;
