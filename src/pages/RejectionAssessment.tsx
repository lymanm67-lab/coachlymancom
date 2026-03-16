import { Helmet } from "react-helmet-async";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Shield, ArrowRight, ArrowLeft, ChevronRight, Heart, Users, Briefcase, Target, Flame, Brain, Award, BookOpen } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Question {
  id: number;
  text: string;
  domain: "personal" | "family" | "work";
  category: "avoidance" | "emotional" | "action" | "reframe";
}

const QUESTIONS: Question[] = [
  { id: 1, text: "When someone criticizes my ideas, I tend to stop sharing them.", domain: "work", category: "avoidance" },
  { id: 2, text: "I avoid difficult conversations with family members to keep the peace.", domain: "family", category: "avoidance" },
  { id: 3, text: "I take social rejection very personally and replay it in my mind.", domain: "personal", category: "emotional" },
  { id: 4, text: "I hesitate to pitch ideas or proposals because I fear being told no.", domain: "work", category: "avoidance" },
  { id: 5, text: "When my partner disagrees with me, I feel emotionally wounded.", domain: "family", category: "emotional" },
  { id: 6, text: "I avoid posting content online because people might judge me.", domain: "personal", category: "avoidance" },
  { id: 7, text: "After being rejected, I can quickly reframe it as useful feedback.", domain: "work", category: "reframe" },
  { id: 8, text: "I can set boundaries with family even when I know they'll push back.", domain: "family", category: "action" },
  { id: 9, text: "I actively seek out situations where I might be told no.", domain: "personal", category: "action" },
  { id: 10, text: "I can make cold calls or outreach without anxiety affecting my performance.", domain: "work", category: "action" },
  { id: 11, text: "I view criticism as data rather than a personal attack.", domain: "personal", category: "reframe" },
  { id: 12, text: "I can lead tough conversations even when I know people will resist.", domain: "work", category: "action" },
  { id: 13, text: "I struggle to speak up when a family member dismisses my feelings.", domain: "family", category: "avoidance" },
  { id: 14, text: "I often wear a 'mask' to avoid showing vulnerability.", domain: "personal", category: "emotional" },
  { id: 15, text: "When a client says no, I ask questions to understand their reasoning.", domain: "work", category: "reframe" },
  { id: 16, text: "I can disagree with my spouse or partner without feeling like the relationship is threatened.", domain: "family", category: "reframe" },
  { id: 17, text: "I have asked for something I wanted this week, knowing I might be refused.", domain: "personal", category: "action" },
  { id: 18, text: "I handle public speaking or presentations even when I'm nervous about audience reaction.", domain: "work", category: "action" },
  { id: 19, text: "I avoid asking family members for help because I fear being a burden.", domain: "family", category: "emotional" },
  { id: 20, text: "I believe that collecting rejections is a sign of courage, not failure.", domain: "personal", category: "reframe" },
];

const ANSWER_OPTIONS = [
  { value: 1, label: "Strongly Disagree" },
  { value: 2, label: "Disagree" },
  { value: 3, label: "Neutral" },
  { value: 4, label: "Agree" },
  { value: 5, label: "Strongly Agree" },
];

// Questions where higher = worse (avoidance/emotional questions need reverse scoring)
const REVERSE_SCORED = [1, 2, 3, 4, 5, 6, 13, 14, 19];

interface ScoreResult {
  total: number;
  level: string;
  description: string;
  color: string;
  icon: typeof Shield;
  recommendations: string[];
  domainScores: { personal: number; family: number; work: number };
}

function calculateResult(answers: Record<number, number>): ScoreResult {
  let total = 0;
  const domainTotals: Record<string, number> = { personal: 0, family: 0, work: 0 };
  const domainCounts: Record<string, number> = { personal: 0, family: 0, work: 0 };

  QUESTIONS.forEach(q => {
    const raw = answers[q.id] || 3;
    const score = REVERSE_SCORED.includes(q.id) ? (6 - raw) : raw;
    total += score;
    domainTotals[q.domain] += score;
    domainCounts[q.domain]++;
  });

  const pct = Math.round((total / 100) * 100);
  const domainScores = {
    personal: Math.round((domainTotals.personal / (domainCounts.personal * 5)) * 100),
    family: Math.round((domainTotals.family / (domainCounts.family * 5)) * 100),
    work: Math.round((domainTotals.work / (domainCounts.work * 5)) * 100),
  };

  if (pct <= 30) return { total: pct, level: "Avoidance Mode", description: "You're actively avoiding situations where rejection might occur. Fear is controlling your decisions — but awareness is the first step to transformation.", color: "from-red-500 to-red-600", icon: Shield, recommendations: ["Start with the Personal Courage module", "Begin the Rejection Journal", "Try the Daily Courage Loop on easy mode"], domainScores };
  if (pct <= 45) return { total: pct, level: "Sensitive Mode", description: "You feel rejection deeply and it often derails your momentum. You have awareness but need structured training to build resilience.", color: "from-orange-500 to-amber-500", icon: Heart, recommendations: ["Complete the CAN'T Model training", "Use Mirror (AI Identity Coach) for reframing", "Start the 100 Rejections Challenge"], domainScores };
  if (pct <= 60) return { total: pct, level: "Developing Courage", description: "You're building courage but still inconsistent. You handle some rejection well but struggle in certain domains.", color: "from-amber-400 to-yellow-400", icon: Target, recommendations: ["Focus on your weakest domain", "Complete Focus Training sessions", "Build a 7-day Courage Streak"], domainScores };
  if (pct <= 80) return { total: pct, level: "Resilient Leader", description: "You handle rejection with composure and use it as fuel. You're ready for advanced leadership exposure training.", color: "from-emerald-400 to-teal-400", icon: Award, recommendations: ["Take on Level 4-5 Exposure Missions", "Mentor others in the community", "Share your Courage Stories"], domainScores };
  return { total: pct, level: "Bulletproof Leader", description: "Rejection has become your competitive advantage. You seek it out, learn from it, and lead others through it.", color: "from-blue-400 to-indigo-400", icon: Flame, recommendations: ["Lead the community as a Courage Coach", "Create content about your journey", "Help others through advanced missions"], domainScores };
}

export default function RejectionAssessment() {
  const { toast } = useToast();
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [email, setEmail] = useState("");
  const [emailSubmitted, setEmailSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const progress = ((currentQ) / QUESTIONS.length) * 100;
  const question = QUESTIONS[currentQ];
  const result = showResults ? calculateResult(answers) : null;

  const selectAnswer = (value: number) => {
    setAnswers(prev => ({ ...prev, [question.id]: value }));
    if (currentQ < QUESTIONS.length - 1) {
      setTimeout(() => setCurrentQ(prev => prev + 1), 300);
    } else {
      setTimeout(() => setShowResults(true), 300);
    }
  };

  const handleEmailSubmit = async () => {
    if (!email || !result) return;
    setSubmitting(true);
    try {
      await supabase.from("email_subscribers").insert({
        email,
        source: "rejection-assessment",
        tags: [result.level.toLowerCase().replace(/\s/g, '-')],
      });
      setEmailSubmitted(true);
      toast({ title: "Results saved! Check your inbox for next steps." });
    } catch {
      toast({ title: "Something went wrong", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const domainIcon = { personal: Heart, family: Users, work: Briefcase };
  const domainLabel = { personal: "Personal", family: "Family", work: "Work & Business" };

  return (
    <>
      <Helmet>
        <title>Rejection Score Assessment — The Rejection Advantage™</title>
        <meta name="description" content="Discover your rejection resilience level in 3 minutes. Are you in Avoidance Mode or a Bulletproof Leader?" />
      </Helmet>

      <div className="min-h-screen bg-[hsl(225,30%,6%)] text-white">
        {/* Nav */}
        <nav className="fixed top-0 w-full z-50 backdrop-blur-xl bg-[hsl(225,30%,6%)/0.85] border-b border-white/5">
          <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
            <Link to="/rejection-advantage" className="text-white/40 hover:text-white/70 transition-colors flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" /> Back
            </Link>
            <span className="text-sm font-semibold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">REJECTION SCORE</span>
            <div className="w-16" />
          </div>
        </nav>

        <div className="pt-20 pb-16 px-6 max-w-2xl mx-auto">
          {!showResults ? (
            <>
              {/* Progress */}
              <div className="mb-8">
                <div className="flex justify-between text-sm text-white/30 mb-2">
                  <span>Question {currentQ + 1} of {QUESTIONS.length}</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-1.5 bg-white/10 [&>div]:bg-gradient-to-r [&>div]:from-amber-500 [&>div]:to-orange-500" />
              </div>

              {/* Question */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentQ}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="mb-3">
                    <span className={`text-xs font-semibold uppercase tracking-wider px-2 py-1 rounded-full border ${
                      question.domain === "personal" ? "text-rose-400 border-rose-500/20" :
                      question.domain === "family" ? "text-amber-400 border-amber-500/20" :
                      "text-blue-400 border-blue-500/20"
                    }`}>
                      {domainLabel[question.domain]}
                    </span>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold mb-10 leading-relaxed">{question.text}</h2>

                  <div className="space-y-3">
                    {ANSWER_OPTIONS.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => selectAnswer(opt.value)}
                        className={`w-full text-left p-4 rounded-xl border transition-all ${
                          answers[question.id] === opt.value
                            ? "border-amber-500 bg-amber-500/10 text-white"
                            : "border-white/10 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/20 text-white/70"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold ${
                            answers[question.id] === opt.value ? "border-amber-500 bg-amber-500 text-white" : "border-white/20"
                          }`}>
                            {opt.value}
                          </div>
                          {opt.label}
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Back button */}
                  {currentQ > 0 && (
                    <button onClick={() => setCurrentQ(prev => prev - 1)} className="mt-6 text-white/30 hover:text-white/60 text-sm flex items-center gap-1">
                      <ArrowLeft className="w-3 h-3" /> Previous question
                    </button>
                  )}
                </motion.div>
              </AnimatePresence>
            </>
          ) : result && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              {/* Score */}
              <div className="text-center mb-10">
                <div className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${result.color} flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_hsl(26,80%,50%/0.3)]`}>
                  <result.icon className="w-12 h-12 text-white" />
                </div>
                <p className="text-white/40 text-sm uppercase tracking-wider mb-2">Your Rejection Score</p>
                <h1 className="text-6xl font-black mb-2">{result.total}<span className="text-2xl text-white/30">/100</span></h1>
                <h2 className={`text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r ${result.color} mb-4`}>{result.level}</h2>
                <p className="text-white/50 max-w-lg mx-auto leading-relaxed">{result.description}</p>
              </div>

              {/* Domain Breakdown */}
              <div className="grid grid-cols-3 gap-4 mb-10">
                {(["personal", "family", "work"] as const).map(d => {
                  const Icon = domainIcon[d];
                  return (
                    <div key={d} className="p-4 rounded-xl border border-white/10 bg-white/[0.02] text-center">
                      <Icon className="w-5 h-5 mx-auto mb-2 text-white/40" />
                      <p className="text-2xl font-bold">{result.domainScores[d]}%</p>
                      <p className="text-xs text-white/30 mt-1">{domainLabel[d]}</p>
                    </div>
                  );
                })}
              </div>

              {/* Recommendations */}
              <div className="p-6 rounded-2xl border border-amber-500/20 bg-amber-500/5 mb-10">
                <h3 className="font-bold text-lg mb-4 text-amber-400">Recommended Next Steps</h3>
                <ul className="space-y-3">
                  {result.recommendations.map((r, i) => (
                    <li key={i} className="flex items-start gap-3 text-white/60">
                      <ChevronRight className="w-4 h-4 text-amber-400 mt-1 shrink-0" />
                      {r}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Email Capture */}
              {!emailSubmitted ? (
                <div className="p-8 rounded-2xl border border-white/10 bg-white/[0.02] text-center">
                  <h3 className="font-bold text-xl mb-2">Save Your Results & Get Your Training Plan</h3>
                  <p className="text-white/40 text-sm mb-6">Enter your email to receive your personalized Rejection Advantage roadmap.</p>
                  <div className="flex gap-3 max-w-md mx-auto">
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/20 focus:outline-none focus:border-amber-500/50"
                    />
                    <Button
                      onClick={handleEmailSubmit}
                      disabled={!email || submitting}
                      className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0 px-6"
                    >
                      {submitting ? "Saving..." : "Get Plan"}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="p-8 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 text-center">
                  <p className="text-emerald-400 font-bold text-lg">✓ Results Saved!</p>
                  <p className="text-white/40 text-sm mt-2">Check your inbox for your personalized Rejection Advantage training plan.</p>
                </div>
              )}

              {/* Funnel Bridge CTA */}
              <div className="p-8 rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 to-orange-600/5 text-center mt-8">
                <Flame className="w-10 h-10 text-amber-400 mx-auto mb-3" />
                <h3 className="font-bold text-xl mb-2">Ready to Transform Your Score?</h3>
                <p className="text-white/50 text-sm mb-1 max-w-md mx-auto">
                  The <strong className="text-white/80">Rejection Advantage™ Starter Kit</strong> gives you the exact tools Dr. Lyman Montgomery uses to turn fear into fuel.
                </p>
                <p className="text-white/30 text-xs mb-6">Rejection Journal • 100 Rejections Challenge • CAN'T Framework Guide • Audio Lessons</p>
                <Link to="/funnel/rejection-advantage-starter-kit">
                  <Button className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0 px-8 py-3 text-base font-semibold shadow-[0_0_30px_hsl(26,80%,50%/0.3)]">
                    Get the Starter Kit — $37 <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>

              {/* Retake / Back */}
              <div className="flex justify-center gap-4 mt-8">
                <button onClick={() => { setShowResults(false); setCurrentQ(0); setAnswers({}); }} className="text-white/30 hover:text-white/60 text-sm">
                  Retake Assessment
                </button>
                <Link to="/rejection-advantage" className="text-amber-400/60 hover:text-amber-400 text-sm">
                  Back to Platform
                </Link>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </>
  );
}
