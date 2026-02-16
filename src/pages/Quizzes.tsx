import { useState } from "react";
import { Helmet } from "react-helmet-async";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, RotateCcw, Heart, Target, Shield, Calendar } from "lucide-react";
import { Link } from "react-router-dom";

interface Question {
  text: string;
  options: { label: string; scores: { greeks: number; coaching: number; compliance: number } }[];
}

const questions: Question[] = [
  {
    text: "What is your biggest challenge right now?",
    options: [
      { label: "Feeling torn between my faith and my cultural identity", scores: { greeks: 3, coaching: 0, compliance: 0 } },
      { label: "Lacking focus, clarity, or direction in my life and leadership", scores: { greeks: 0, coaching: 3, compliance: 0 } },
      { label: "Keeping my agency compliant and scaling sustainably", scores: { greeks: 0, coaching: 0, compliance: 3 } },
      { label: "All of the above — I need help on multiple fronts", scores: { greeks: 1, coaching: 1, compliance: 1 } },
    ],
  },
  {
    text: "Which best describes your professional role?",
    options: [
      { label: "Ministry leader, chaplain, or faith community organizer", scores: { greeks: 3, coaching: 1, compliance: 0 } },
      { label: "Executive, entrepreneur, or high-capacity professional", scores: { greeks: 0, coaching: 3, compliance: 1 } },
      { label: "DODD or HCBS agency owner or operator", scores: { greeks: 0, coaching: 1, compliance: 3 } },
      { label: "Student, emerging leader, or career changer", scores: { greeks: 1, coaching: 2, compliance: 0 } },
    ],
  },
  {
    text: "What kind of support would help you most?",
    options: [
      { label: "Biblical teaching and a community that understands my journey", scores: { greeks: 3, coaching: 0, compliance: 0 } },
      { label: "A personal coach to help me build discipline and follow through", scores: { greeks: 0, coaching: 3, compliance: 0 } },
      { label: "Systems, frameworks, and audit preparation for my business", scores: { greeks: 0, coaching: 0, compliance: 3 } },
      { label: "A mix of personal development and operational guidance", scores: { greeks: 0, coaching: 2, compliance: 2 } },
    ],
  },
  {
    text: "Are you a member of a Black Greek Letter Organization (BGLO)?",
    options: [
      { label: "Yes, and faith integration matters deeply to me", scores: { greeks: 3, coaching: 0, compliance: 0 } },
      { label: "Yes, but my main focus is leadership or business growth", scores: { greeks: 1, coaching: 2, compliance: 1 } },
      { label: "No, but I am interested in faith and identity topics", scores: { greeks: 1, coaching: 1, compliance: 0 } },
      { label: "No, my focus is business operations and compliance", scores: { greeks: 0, coaching: 0, compliance: 3 } },
    ],
  },
  {
    text: "What does success look like for you in the next 12 months?",
    options: [
      { label: "Living fully aligned with my faith and values without compromise", scores: { greeks: 3, coaching: 1, compliance: 0 } },
      { label: "Having crystal clear priorities and unstoppable momentum", scores: { greeks: 0, coaching: 3, compliance: 0 } },
      { label: "Passing every audit and growing my agency with confidence", scores: { greeks: 0, coaching: 0, compliance: 3 } },
      { label: "Leading with peace, purpose, and a sustainable plan", scores: { greeks: 1, coaching: 1, compliance: 1 } },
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
    color: "from-accent to-accent/70",
  },
  coaching: {
    title: "Focused Driven Coaching",
    subtitle: "Personal Clarity and Leadership Alignment",
    description: "You are ready to sharpen your focus, build sustainable habits, and lead with intention. The Focused Driven Clarity App and personalized coaching will transform your leadership.",
    icon: Target,
    link: "https://www.focuseddriven.com",
    external: true,
    color: "from-secondary to-secondary/70",
  },
  compliance: {
    title: "FocusOS and Compliance",
    subtitle: "Structure, Compliance, and Sustainable Wealth",
    description: "You need systems, compliance support, and a clear operational framework to protect and scale your agency. FocusOS will help you build with confidence.",
    icon: Shield,
    link: "/focused-driven-compliance",
    color: "from-primary to-primary/70",
  },
};

const Quizzes = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [scores, setScores] = useState({ greeks: 0, coaching: 0, compliance: 0 });
  const [showResult, setShowResult] = useState(false);
  const [started, setStarted] = useState(false);

  const handleAnswer = (optionScores: { greeks: number; coaching: number; compliance: number }) => {
    const newScores = {
      greeks: scores.greeks + optionScores.greeks,
      coaching: scores.coaching + optionScores.coaching,
      compliance: scores.compliance + optionScores.compliance,
    };
    setScores(newScores);

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowResult(true);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setScores({ greeks: 0, coaching: 0, compliance: 0 });
    setShowResult(false);
    setStarted(false);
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

  return (
    <div className="min-h-screen">
      <Helmet>
        <title>Pathway Quiz | Find Your Leadership Path | Dr. Lyman Montgomery</title>
        <meta name="description" content="Take this short quiz to discover which Focused Driven Leadership pathway is right for you — Sacred Greeks, Coaching, or FocusOS Compliance." />
        <link rel="canonical" href="https://coachlyman.com/quizzes" />
        <meta property="og:title" content="Pathway Quiz | Which Leadership Path Is Right for You?" />
        <meta property="og:description" content="Answer 5 quick questions to discover your ideal pathway in the Focused Driven Leadership Ecosystem by Dr. Lyman Montgomery." />
        <meta property="og:url" content="https://coachlyman.com/quizzes" />
        <meta property="og:image" content="https://coachlyman.com/og-image.jpg" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Pathway Quiz | Dr. Lyman Montgomery" />
        <meta name="twitter:description" content="Find your ideal leadership pathway in under 2 minutes." />
        <meta name="twitter:image" content="https://coachlyman.com/og-image.jpg" />
      </Helmet>
      <Header />

      <section className="pt-24 lg:pt-8 pb-20 min-h-[80vh] flex items-center">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">

            {/* Start Screen */}
            {!started && !showResult && (
              <div className="text-center space-y-6">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent to-secondary flex items-center justify-center mx-auto">
                  <Target className="w-10 h-10 text-accent-foreground" />
                </div>
                <h1 className="text-4xl md:text-5xl font-bold">
                  Find Your Pathway
                </h1>
                <p className="text-lg text-muted-foreground max-w-lg mx-auto">
                  Answer 5 quick questions to discover which part of the Focused Driven Leadership Ecosystem is the best fit for where you are right now.
                </p>
                <p className="text-sm text-muted-foreground">Takes less than 2 minutes</p>
                <Button
                  size="lg"
                  className="bg-accent hover:bg-accent/90 text-accent-foreground"
                  onClick={() => setStarted(true)}
                >
                  Start the Quiz
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            )}

            {/* Questions */}
            {started && !showResult && (
              <div className="space-y-8">
                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Question {currentQuestion + 1} of {questions.length}</span>
                    <span>{Math.round(((currentQuestion + 1) / questions.length) * 100)}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-accent h-2 rounded-full transition-all duration-500"
                      style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                    />
                  </div>
                </div>

                <h2 className="text-2xl md:text-3xl font-bold">
                  {questions[currentQuestion].text}
                </h2>

                <div className="space-y-3">
                  {questions[currentQuestion].options.map((option, index) => (
                    <Card
                      key={index}
                      className="cursor-pointer border-2 hover:border-accent/50 hover:shadow-md transition-all"
                      onClick={() => handleAnswer(option.scores)}
                    >
                      <CardContent className="p-4 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full border-2 border-muted-foreground/30 flex items-center justify-center flex-shrink-0 text-sm font-medium text-muted-foreground">
                          {String.fromCharCode(65 + index)}
                        </div>
                        <span className="font-medium">{option.label}</span>
                      </CardContent>
                    </Card>
                  ))}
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
                <div className="space-y-8">
                  <div className="text-center space-y-4">
                    <p className="text-sm font-medium text-accent uppercase tracking-wider">Your Recommended Pathway</p>
                    <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${result.color} flex items-center justify-center mx-auto`}>
                      <ResultIcon className="w-10 h-10 text-accent-foreground" />
                    </div>
                    <h2 className="text-3xl md:text-4xl font-bold">{result.title}</h2>
                    <p className="text-lg text-accent font-medium">{result.subtitle}</p>
                    <p className="text-muted-foreground max-w-lg mx-auto">{result.description}</p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    {"external" in result && result.external ? (
                      <a href={result.link} target="_blank" rel="noopener noreferrer">
                        <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground w-full">
                          Explore {result.title}
                          <ArrowRight className="w-5 h-5 ml-2" />
                        </Button>
                      </a>
                    ) : (
                      <Link to={result.link}>
                        <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground w-full">
                          Explore {result.title}
                          <ArrowRight className="w-5 h-5 ml-2" />
                        </Button>
                      </Link>
                    )}
                    <a href="https://calendly.com/coachlyman" target="_blank" rel="noopener noreferrer">
                      <Button size="lg" variant="outline" className="w-full">
                        <Calendar className="w-5 h-5 mr-2" />
                        Book a Clarity Call
                      </Button>
                    </a>
                  </div>

                  {/* Secondary recommendation */}
                  <Card className="border-2 border-dashed">
                    <CardContent className="p-6 flex flex-col sm:flex-row items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${secondary.color} flex items-center justify-center flex-shrink-0`}>
                        <SecondaryIcon className="w-6 h-6 text-accent-foreground" />
                      </div>
                      <div className="text-center sm:text-left flex-1">
                        <p className="text-sm text-muted-foreground">You may also benefit from</p>
                        <p className="font-bold">{secondary.title}</p>
                        <p className="text-sm text-muted-foreground">{secondary.subtitle}</p>
                      </div>
                      {"external" in secondary && secondary.external ? (
                        <a href={secondary.link} target="_blank" rel="noopener noreferrer">
                          <Button variant="ghost" size="sm">
                            Learn More <ArrowRight className="w-4 h-4 ml-1" />
                          </Button>
                        </a>
                      ) : (
                        <Link to={secondary.link}>
                          <Button variant="ghost" size="sm">
                            Learn More <ArrowRight className="w-4 h-4 ml-1" />
                          </Button>
                        </Link>
                      )}
                    </CardContent>
                  </Card>

                  <div className="text-center">
                    <Button variant="ghost" onClick={resetQuiz} className="text-muted-foreground">
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Take the Quiz Again
                    </Button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Quizzes;
