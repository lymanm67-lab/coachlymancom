import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Crown, ArrowRight, ArrowLeft, X, Share2, RotateCcw, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  subscriberId: string | null;
  onClose: () => void;
  onClaim: () => void;
}

const ARCHETYPES = {
  visionary: { name: "The Visionary", emoji: "🔭", color: "hsl(260, 60%, 50%)", description: "You lead with big ideas and future-focused thinking. You inspire others with your vision but may need help with execution and details.", strengths: ["Strategic thinking", "Innovation", "Inspiring others", "Pattern recognition"], growth: ["Delegation", "Follow-through", "Patience with process"] },
  connector: { name: "The Connector", emoji: "🤝", color: "hsl(340, 60%, 50%)", description: "You lead through relationships and emotional intelligence. People trust you deeply, and you build loyal teams through genuine care.", strengths: ["Empathy", "Team building", "Conflict resolution", "Active listening"], growth: ["Setting boundaries", "Tough conversations", "Avoiding people-pleasing"] },
  architect: { name: "The Architect", emoji: "📐", color: "hsl(200, 60%, 45%)", description: "You lead with systems, structure, and precision. You create order from chaos and build processes that scale.", strengths: ["Organization", "Problem-solving", "Process design", "Analytical thinking"], growth: ["Flexibility", "Emotional awareness", "Trusting intuition"] },
  catalyst: { name: "The Catalyst", emoji: "⚡", color: "hsl(35, 80%, 50%)", description: "You lead through action and momentum. You're the spark that gets things moving and you thrive in high-energy environments.", strengths: ["Decisiveness", "Energy", "Risk-taking", "Execution speed"], growth: ["Patience", "Strategic pause", "Listening before acting"] },
  guardian: { name: "The Guardian", emoji: "🛡️", color: "hsl(150, 50%, 40%)", description: "You lead with stability, integrity, and protection. People feel safe around you and you build cultures of trust and consistency.", strengths: ["Reliability", "Ethical leadership", "Culture building", "Mentoring"], growth: ["Embracing change", "Innovation", "Letting go of control"] },
};

type Archetype = keyof typeof ARCHETYPES;

interface Question {
  text: string;
  options: { label: string; archetype: Archetype }[];
}

const QUESTIONS: Question[] = [
  { text: "When your team faces a crisis, you instinctively…", options: [
    { label: "Paint a picture of what success looks like after", archetype: "visionary" },
    { label: "Check in on how everyone is feeling", archetype: "connector" },
    { label: "Create a step-by-step recovery plan", archetype: "architect" },
    { label: "Take immediate action to stabilize things", archetype: "catalyst" },
    { label: "Ensure everyone stays calm and grounded", archetype: "guardian" },
  ]},
  { text: "What energizes you most as a leader?", options: [
    { label: "Brainstorming the next big idea", archetype: "visionary" },
    { label: "Mentoring someone through a breakthrough", archetype: "connector" },
    { label: "Building a system that runs itself", archetype: "architect" },
    { label: "Launching something and seeing fast results", archetype: "catalyst" },
    { label: "Creating a safe environment where people thrive", archetype: "guardian" },
  ]},
  { text: "Your biggest leadership frustration is usually…", options: [
    { label: "People who can't see the bigger picture", archetype: "visionary" },
    { label: "Teams that don't communicate honestly", archetype: "connector" },
    { label: "Lack of clear processes and accountability", archetype: "architect" },
    { label: "Moving too slowly or overthinking", archetype: "catalyst" },
    { label: "People cutting corners on integrity", archetype: "guardian" },
  ]},
  { text: "How do you prefer to make decisions?", options: [
    { label: "Trust my gut and big-picture instincts", archetype: "visionary" },
    { label: "Consult the people it affects most", archetype: "connector" },
    { label: "Analyze data and weigh all options", archetype: "architect" },
    { label: "Decide fast and adjust later", archetype: "catalyst" },
    { label: "Align with values and long-term principles", archetype: "guardian" },
  ]},
  { text: "What do people come to you for most?", options: [
    { label: "Ideas, strategy, and future direction", archetype: "visionary" },
    { label: "Support, encouragement, and advice", archetype: "connector" },
    { label: "Clarity, structure, and problem-solving", archetype: "architect" },
    { label: "Energy, motivation, and momentum", archetype: "catalyst" },
    { label: "Wisdom, stability, and moral guidance", archetype: "guardian" },
  ]},
  { text: "In a meeting, you're usually the one who…", options: [
    { label: "Shares the bold new idea nobody expected", archetype: "visionary" },
    { label: "Makes sure every voice is heard", archetype: "connector" },
    { label: "Keeps the conversation on track and structured", archetype: "architect" },
    { label: "Pushes the team to commit and take action", archetype: "catalyst" },
    { label: "Grounds the conversation in values and purpose", archetype: "guardian" },
  ]},
  { text: "What's your ideal team dynamic?", options: [
    { label: "Creative, future-thinking collaborators", archetype: "visionary" },
    { label: "Tight-knit, emotionally open, and supportive", archetype: "connector" },
    { label: "Organized, accountable, and process-driven", archetype: "architect" },
    { label: "Fast-moving, high-energy, and results-focused", archetype: "catalyst" },
    { label: "Trustworthy, consistent, and value-aligned", archetype: "guardian" },
  ]},
  { text: "When giving feedback, you tend to…", options: [
    { label: "Focus on how it connects to the bigger vision", archetype: "visionary" },
    { label: "Lead with encouragement, then address the gap", archetype: "connector" },
    { label: "Be specific, structured, and solution-oriented", archetype: "architect" },
    { label: "Be direct, fast, and action-focused", archetype: "catalyst" },
    { label: "Frame it around character and growth", archetype: "guardian" },
  ]},
  { text: "How do you recharge after a hard week?", options: [
    { label: "Dreaming, journaling, or brainstorming what's next", archetype: "visionary" },
    { label: "Being with people I love and trust", archetype: "connector" },
    { label: "Organizing my space, plans, or systems", archetype: "architect" },
    { label: "Doing something active or adventurous", archetype: "catalyst" },
    { label: "Quiet reflection, prayer, or nature", archetype: "guardian" },
  ]},
  { text: "What legacy do you want to leave?", options: [
    { label: "A movement or idea that changed an industry", archetype: "visionary" },
    { label: "Lives transformed through deep relationships", archetype: "connector" },
    { label: "Systems and frameworks others can build on", archetype: "architect" },
    { label: "A trail of action, results, and breakthroughs", archetype: "catalyst" },
    { label: "A culture of integrity, trust, and purpose", archetype: "guardian" },
  ]},
];

export default function LeadershipStyleQuiz({ subscriberId, onClose, onClaim }: Props) {
  const [step, setStep] = useState(0); // 0=intro, 1-10=questions, 11=results
  const [answers, setAnswers] = useState<Archetype[]>([]);
  const [result, setResult] = useState<{ primary: Archetype; secondary: Archetype } | null>(null);

  const handleAnswer = (archetype: Archetype) => {
    const newAnswers = [...answers, archetype];
    setAnswers(newAnswers);

    if (newAnswers.length === QUESTIONS.length) {
      // Calculate results
      const counts: Record<Archetype, number> = { visionary: 0, connector: 0, architect: 0, catalyst: 0, guardian: 0 };
      newAnswers.forEach(a => counts[a]++);
      const sorted = Object.entries(counts).sort(([, a], [, b]) => b - a) as [Archetype, number][];
      const primary = sorted[0][0];
      const secondary = sorted[1][0];
      setResult({ primary, secondary });

      // Track in DB
      if (subscriberId) {
        supabase.from("gift_shop_claims").insert({
          subscriber_id: subscriberId,
          gift_id: "leadership_style_quiz",
          gift_title: "Leadership Style Quiz",
          category: "personal",
        }).then(() => {});
        supabase.from("gift_shop_subscribers")
          .select("tags")
          .eq("id", subscriberId)
          .single()
          .then(({ data }) => {
            if (data) {
              const tags = Array.from(new Set([...(data.tags || []), `leadership_${primary}`, `leadership_${secondary}`, "gift_leadership_style_quiz"]));
              supabase.from("gift_shop_subscribers").update({ tags }).eq("id", subscriberId).then(() => {});
            }
          });
      }
      setStep(QUESTIONS.length + 1);
    } else {
      setStep(newAnswers.length);
    }
  };

  const primaryInfo = result ? ARCHETYPES[result.primary] : null;
  const secondaryInfo = result ? ARCHETYPES[result.secondary] : null;
  const progress = step === 0 ? 0 : step > QUESTIONS.length ? 100 : (step / QUESTIONS.length) * 100;

  return (
    <div className="fixed inset-0 z-50 bg-foreground/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 bg-card border-b border-border/50 p-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-accent" />
            <span className="font-display font-bold text-sm">Leadership Style Quiz</span>
          </div>
          <div className="flex items-center gap-3">
            {step > 0 && step <= QUESTIONS.length && (
              <span className="text-xs text-muted-foreground">{step}/{QUESTIONS.length}</span>
            )}
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
        <Progress value={progress} className="h-1" />

        <div className="p-6 md:p-8">
          <AnimatePresence mode="wait">
            {/* Intro */}
            {step === 0 && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="text-center space-y-6">
                <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mx-auto">
                  <Crown className="w-10 h-10 text-accent" />
                </div>
                <div>
                  <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-3">Discover Your Leadership Archetype</h2>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Answer 10 quick questions to uncover your natural leadership style, strengths, and growth areas.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {Object.values(ARCHETYPES).map(a => (
                    <Badge key={a.name} variant="outline" className="text-xs">{a.emoji} {a.name}</Badge>
                  ))}
                </div>
                <Button variant="hero" size="lg" onClick={() => setStep(1)} className="text-base px-8">
                  Start the Quiz <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
                <p className="text-xs text-muted-foreground">Takes about 5 minutes · No right or wrong answers</p>
              </motion.div>
            )}

            {/* Questions */}
            {step >= 1 && step <= QUESTIONS.length && (
              <motion.div key={`q-${step}`} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="space-y-6">
                <h3 className="font-display text-xl font-bold text-foreground">{QUESTIONS[step - 1].text}</h3>
                <div className="space-y-3">
                  {QUESTIONS[step - 1].options.map((opt, i) => (
                    <button
                      key={i}
                      onClick={() => handleAnswer(opt.archetype)}
                      className="w-full text-left p-4 rounded-xl border-2 border-border/50 hover:border-accent/50 hover:bg-accent/5 transition-all group"
                    >
                      <span className="text-sm font-medium text-foreground group-hover:text-accent transition-colors">{opt.label}</span>
                    </button>
                  ))}
                </div>
                {step > 1 && (
                  <button onClick={() => { setStep(step - 1); setAnswers(answers.slice(0, -1)); }} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
                    <ArrowLeft className="w-3 h-3" /> Back
                  </button>
                )}
              </motion.div>
            )}

            {/* Results */}
            {step > QUESTIONS.length && result && primaryInfo && secondaryInfo && (
              <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="text-center">
                  <div className="text-5xl mb-3">{primaryInfo.emoji}</div>
                  <Badge className="bg-accent text-accent-foreground mb-3">Your Primary Archetype</Badge>
                  <h2 className="font-display text-3xl font-bold text-foreground mb-2">{primaryInfo.name}</h2>
                  <p className="text-muted-foreground max-w-md mx-auto">{primaryInfo.description}</p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <Card className="border-accent/20">
                    <CardContent className="p-5">
                      <h4 className="font-semibold text-foreground mb-3 text-sm">Your Strengths</h4>
                      <ul className="space-y-1.5">
                        {primaryInfo.strengths.map(s => (
                          <li key={s} className="text-sm text-muted-foreground flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-accent" /> {s}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                  <Card className="border-border/50">
                    <CardContent className="p-5">
                      <h4 className="font-semibold text-foreground mb-3 text-sm">Growth Opportunities</h4>
                      <ul className="space-y-1.5">
                        {primaryInfo.growth.map(g => (
                          <li key={g} className="text-sm text-muted-foreground flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40" /> {g}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </div>

                <Card className="bg-muted/50">
                  <CardContent className="p-5">
                    <h4 className="font-semibold text-foreground mb-2 text-sm">Secondary Archetype: {secondaryInfo.emoji} {secondaryInfo.name}</h4>
                    <p className="text-sm text-muted-foreground">{secondaryInfo.description}</p>
                  </CardContent>
                </Card>

                <div className="flex flex-wrap gap-3 justify-center pt-2">
                  <Button variant="hero" onClick={() => { onClaim(); onClose(); }}>
                    Save My Results <ChevronRight className="ml-1 w-4 h-4" />
                  </Button>
                  <Button variant="outline" onClick={() => { setStep(0); setAnswers([]); setResult(null); }}>
                    <RotateCcw className="mr-2 w-4 h-4" /> Retake
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
