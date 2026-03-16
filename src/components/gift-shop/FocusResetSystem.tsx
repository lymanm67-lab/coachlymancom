import { useState } from "react";
import {
  Brain, Zap, Monitor, Target, ArrowRight, ArrowLeft, Check,
  Clock, Play, Pause, RotateCcw, Trash2, Plus, ChevronDown,
  Wind, Eye, ListChecks, Sparkles, Coffee, X, Sun
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";

// ─── Types ───
type Phase = "intro" | "assessment" | "results" | "tool";
type ToolModule = "one-thing" | "waiting-room" | "ritual" | "sprint" | "disconnect" | "focus-list" | "decisions" | "journal" | "rhythm";
type DistractionType = "people" | "process" | "product" | "psychological";

interface AssessmentAnswer {
  questionId: string;
  value: number; // 1-5
  category: "mind" | "body" | "environment" | "readiness";
}

interface FocusResults {
  score: number;
  level: string;
  primaryBlocker: DistractionType;
  secondaryBlocker: DistractionType;
  summary: string;
  recommendation: string;
  categories: Record<string, number>;
}

// ─── Assessment Questions ───
const QUESTIONS = [
  { id: "q1", text: "How mentally clear do you feel right now?", category: "mind" as const, labels: ["Very foggy", "Foggy", "Neutral", "Clear", "Crystal clear"] },
  { id: "q2", text: "How much are racing thoughts or worry affecting you right now?", category: "mind" as const, labels: ["Completely", "A lot", "Somewhat", "A little", "Not at all"] },
  { id: "q3", text: "Are you delaying something because it feels emotionally heavy?", category: "mind" as const, labels: ["Definitely", "Probably", "Maybe", "Unlikely", "Not at all"] },
  { id: "q4", text: "How much energy do you have right now?", category: "body" as const, labels: ["Empty", "Low", "Moderate", "Good", "Fully charged"] },
  { id: "q5", text: "How well rested do you feel today?", category: "body" as const, labels: ["Exhausted", "Tired", "Okay", "Rested", "Well rested"] },
  { id: "q6", text: "Do you feel physically tense or restless?", category: "body" as const, labels: ["Very much", "Quite a bit", "Somewhat", "A little", "Not at all"] },
  { id: "q7", text: "Is your phone or notifications pulling your attention?", category: "environment" as const, labels: ["Constantly", "Often", "Sometimes", "Rarely", "Not at all"] },
  { id: "q8", text: "Is your workspace helping you focus or hurting your concentration?", category: "environment" as const, labels: ["Hurting a lot", "Hurting", "Neutral", "Helping", "Helping a lot"] },
  { id: "q9", text: "Are interruptions from people breaking your momentum?", category: "environment" as const, labels: ["Constantly", "Often", "Sometimes", "Rarely", "Never"] },
  { id: "q10", text: "Do you know the one task that matters most right now?", category: "readiness" as const, labels: ["No idea", "Vaguely", "Sort of", "Mostly", "Absolutely"] },
  { id: "q11", text: "How confident do you feel to begin focused work?", category: "readiness" as const, labels: ["Not at all", "A little", "Somewhat", "Confident", "Very confident"] },
  { id: "q12", text: "Are you reacting to everyone else's priorities instead of your own?", category: "readiness" as const, labels: ["Completely", "Mostly", "Sometimes", "Rarely", "Never"] },
];

const DISTRACTION_LABELS: Record<DistractionType, { label: string; icon: any; description: string }> = {
  people: { label: "People Distraction", icon: Eye, description: "Interruptions, poor boundaries, and other people's priorities are pulling your focus." },
  process: { label: "Process Distraction", icon: ListChecks, description: "Disorganization, unclear workflow, and lack of structure are creating friction." },
  product: { label: "Product Distraction", icon: Monitor, description: "Too many tools, tabs, apps, and gadgets are fragmenting your attention." },
  psychological: { label: "Psychological Distraction", icon: Brain, description: "Fear, anxiety, inner resistance, and emotional clutter are blocking your momentum." },
};

const FOCUS_LEVELS = [
  { min: 80, label: "Locked In", color: "hsl(142, 71%, 45%)", emoji: "🎯" },
  { min: 60, label: "Can Focus with a Reset", color: "hsl(26, 65%, 46%)", emoji: "🔄" },
  { min: 40, label: "Scattered but Recoverable", color: "hsl(38, 92%, 50%)", emoji: "🌀" },
  { min: 0, label: "Overloaded & Out of Focus", color: "hsl(0, 84%, 60%)", emoji: "🔥" },
];

const SPRINT_OPTIONS = [
  { minutes: 10, label: "10-min Restart Sprint", description: "Quick momentum builder", icon: Zap },
  { minutes: 25, label: "25-min Focus Sprint", description: "Classic Pomodoro block", icon: Target },
  { minutes: 45, label: "45-min Deep Work Block", description: "Sustained creative focus", icon: Brain },
  { minutes: 60, label: "60-min Momentum Block", description: "Full deep-dive session", icon: Coffee },
];

const AFFIRMATIONS = [
  "I am focused.",
  "I can focus on one thing at a time.",
  "What I focus on expands.",
  "I will give this moment my full attention.",
  "I release what I cannot control.",
  "I choose clarity over chaos.",
];

const DISCONNECT_ITEMS = [
  "Silence phone",
  "Close unused tabs",
  "Shut off notifications",
  "Clear desk",
  "Set a boundary",
  "Open only what is needed",
  "Start timer",
];

// ─── Helpers ───
function computeResults(answers: AssessmentAnswer[]): FocusResults {
  const catScores: Record<string, number[]> = { mind: [], body: [], environment: [], readiness: [] };
  answers.forEach((a) => catScores[a.category].push(a.value));
  const avg = (arr: number[]) => arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : 3;
  const categories: Record<string, number> = {};
  Object.keys(catScores).forEach((k) => (categories[k] = Math.round(avg(catScores[k]) * 20)));
  const overall = Math.round(Object.values(categories).reduce((s, v) => s + v, 0) / 4);

  // Map low categories to distraction types
  const catToDistraction: Record<string, DistractionType> = {
    mind: "psychological",
    body: "process",
    environment: "product",
    readiness: "people",
  };
  const sorted = Object.entries(categories).sort((a, b) => a[1] - b[1]);
  const primaryBlocker = catToDistraction[sorted[0][0]];
  const secondaryBlocker = catToDistraction[sorted[1][0]];

  const level = FOCUS_LEVELS.find((l) => overall >= l.min)!;

  const summaries: Record<DistractionType, string> = {
    people: "Interruptions and other people's demands are pulling your attention in too many directions.",
    process: "Your energy is being drained by a lack of structure, rest, or physical readiness.",
    product: "Your environment — devices, notifications, and workspace — is working against your focus.",
    psychological: "Mental clutter, emotional weight, or inner resistance is making it hard to start.",
  };

  return {
    score: overall,
    level: level.label,
    primaryBlocker,
    secondaryBlocker,
    summary: summaries[primaryBlocker],
    recommendation:
      overall >= 60
        ? "You're close to locked-in focus. A quick reset ritual and one clear task will get you there."
        : "You need a focused reset — one clear priority, a clean environment, and a simple system for this moment.",
    categories,
  };
}

// ─── Component ───
interface FocusResetProps {
  subscriberId: string | null;
  onClose: () => void;
  onClaim: () => void;
}

export default function FocusResetSystem({ subscriberId, onClose, onClaim }: FocusResetProps) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<AssessmentAnswer[]>([]);
  const [results, setResults] = useState<FocusResults | null>(null);
  const [activeModule, setActiveModule] = useState<ToolModule | null>(null);

  // Tool state
  const [oneThing, setOneThing] = useState("");
  const [waitingRoom, setWaitingRoom] = useState<string[]>([]);
  const [waitingInput, setWaitingInput] = useState("");
  const [ritualStep, setRitualStep] = useState(0);
  const [selectedAffirmation, setSelectedAffirmation] = useState(AFFIRMATIONS[0]);
  const [selectedSprint, setSelectedSprint] = useState<number | null>(null);
  const [sprintActive, setSprintActive] = useState(false);
  const [sprintTime, setSprintTime] = useState(0);
  const [disconnectChecked, setDisconnectChecked] = useState<Set<number>>(new Set());
  const [focusList, setFocusList] = useState<{ text: string; bucket: "now" | "wait" | "delegate" | "release" }[]>([]);
  const [focusInput, setFocusInput] = useState("");
  const [journalEntries, setJournalEntries] = useState({ completed: "", distracted: "", helped: "", nextStep: "", revisit: "" });

  // Sprint timer
  const [timerInterval, setTimerIntervalState] = useState<any>(null);

  const startSprint = (mins: number) => {
    setSelectedSprint(mins);
    setSprintTime(mins * 60);
    setSprintActive(true);
    const iv = setInterval(() => {
      setSprintTime((t) => {
        if (t <= 1) {
          clearInterval(iv);
          setSprintActive(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    setTimerIntervalState(iv);
  };

  const stopSprint = () => {
    if (timerInterval) clearInterval(timerInterval);
    setSprintActive(false);
  };

  const handleAnswer = (value: number) => {
    const q = QUESTIONS[currentQ];
    const newAnswers = [...answers.filter((a) => a.questionId !== q.id), { questionId: q.id, value, category: q.category }];
    setAnswers(newAnswers);
    if (currentQ < QUESTIONS.length - 1) {
      setCurrentQ(currentQ + 1);
    } else {
      const r = computeResults(newAnswers);
      setResults(r);
      setPhase("results");
      // Record tags
      if (subscriberId) {
        const tags = [
          "focusreset_completed",
          `distraction_${r.primaryBlocker}`,
          `distraction_${r.secondaryBlocker}`,
        ];
        supabase
          .from("gift_shop_subscribers")
          .select("tags")
          .eq("id", subscriberId)
          .single()
          .then(({ data }) => {
            if (data) {
              const merged = Array.from(new Set([...(data.tags || []), ...tags]));
              supabase.from("gift_shop_subscribers").update({ tags: merged }).eq("id", subscriberId).then(() => {});
            }
          });
      }
      onClaim();
    }
  };

  const levelData = results ? FOCUS_LEVELS.find((l) => results.score >= l.min)! : FOCUS_LEVELS[0];
  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;

  return (
    <div className="fixed inset-0 z-50 bg-foreground/50 backdrop-blur-sm flex items-center justify-center p-2 md:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 bg-card/95 backdrop-blur-sm border-b border-border/50 px-6 py-4 flex items-center justify-between z-10 rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center">
              <Target className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h2 className="font-display font-bold text-foreground text-sm">Focus Reset System</h2>
              <p className="text-xs text-muted-foreground">
                {phase === "intro" && "Welcome"}
                {phase === "assessment" && `Question ${currentQ + 1} of ${QUESTIONS.length}`}
                {phase === "results" && "Your Results"}
                {phase === "tool" && (activeModule ? "Reset Tools" : "Choose a Tool")}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 md:p-8">
          <AnimatePresence mode="wait">
            {/* ── INTRO ── */}
            {phase === "intro" && (
              <motion.div key="intro" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <div className="text-center mb-8">
                  <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-5">
                    <Target className="w-10 h-10 text-accent" />
                  </div>
                  <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-3">Focus Reset System</h2>
                  <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
                    If your mind feels scattered, your energy feels low, or your day keeps getting hijacked by distractions,
                    this tool will help you identify what's getting in the way and give you a simple plan to reset your focus right now.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 mb-8">
                  {[
                    { icon: Brain, label: "Assess Your Focus" },
                    { icon: Target, label: "Identify Blockers" },
                    { icon: Zap, label: "Reset & Refocus" },
                    { icon: Play, label: "Start a Sprint" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2 p-3 rounded-xl bg-muted/50 text-sm">
                      <item.icon className="w-4 h-4 text-accent flex-shrink-0" />
                      <span className="text-foreground font-medium">{item.label}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-center text-muted-foreground mb-6">
                  Inspired by Dr. Lyman Montgomery's <em>Focused Driven Lifestyle</em>
                </p>
                <Button variant="hero" size="lg" className="w-full" onClick={() => { setPhase("assessment"); setCurrentQ(0); }}>
                  Begin Focus Assessment <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </motion.div>
            )}

            {/* ── ASSESSMENT ── */}
            {phase === "assessment" && (
              <motion.div key={`q-${currentQ}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
                {/* Progress */}
                <div className="mb-8">
                  <div className="flex justify-between text-xs text-muted-foreground mb-2">
                    <span>{QUESTIONS[currentQ].category.charAt(0).toUpperCase() + QUESTIONS[currentQ].category.slice(1)}</span>
                    <span>{currentQ + 1}/{QUESTIONS.length}</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-accent rounded-full transition-all duration-500" style={{ width: `${((currentQ + 1) / QUESTIONS.length) * 100}%` }} />
                  </div>
                </div>

                <h3 className="font-display text-xl font-bold text-foreground mb-6">{QUESTIONS[currentQ].text}</h3>

                <div className="space-y-2">
                  {QUESTIONS[currentQ].labels.map((label, i) => {
                    const value = i + 1;
                    const selected = answers.find((a) => a.questionId === QUESTIONS[currentQ].id)?.value === value;
                    return (
                      <button
                        key={i}
                        onClick={() => handleAnswer(value)}
                        className={`w-full text-left p-4 rounded-xl border-2 transition-all text-sm font-medium ${
                          selected
                            ? "border-accent bg-accent/10 text-foreground"
                            : "border-border/50 hover:border-accent/30 text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <span className="inline-block w-6 h-6 rounded-full border-2 border-current text-center text-xs leading-[22px] mr-3">
                          {value}
                        </span>
                        {label}
                      </button>
                    );
                  })}
                </div>

                {currentQ > 0 && (
                  <Button variant="ghost" size="sm" className="mt-4" onClick={() => setCurrentQ(currentQ - 1)}>
                    <ArrowLeft className="w-4 h-4 mr-1" /> Previous
                  </Button>
                )}
              </motion.div>
            )}

            {/* ── RESULTS ── */}
            {phase === "results" && results && (
              <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                {/* Score */}
                <div className="text-center mb-8">
                  <div className="relative w-32 h-32 mx-auto mb-4">
                    <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                      <circle cx="60" cy="60" r="52" fill="none" strokeWidth="8" className="stroke-muted" />
                      <circle
                        cx="60" cy="60" r="52" fill="none" strokeWidth="8"
                        strokeDasharray={`${(results.score / 100) * 327} 327`}
                        strokeLinecap="round"
                        style={{ stroke: levelData.color }}
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-bold text-foreground">{results.score}</span>
                      <span className="text-xs text-muted-foreground">/100</span>
                    </div>
                  </div>
                  <Badge className="text-sm px-4 py-1" style={{ backgroundColor: levelData.color, color: "#fff" }}>
                    {levelData.emoji} {results.level}
                  </Badge>
                </div>

                <div className="bg-muted/50 rounded-xl p-5 mb-6">
                  <p className="text-foreground font-medium mb-2">Your focus is not broken. It's being pulled in too many directions.</p>
                  <p className="text-sm text-muted-foreground">{results.summary}</p>
                </div>

                {/* Blockers */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <Card className="border-destructive/20">
                    <CardContent className="p-4">
                      <p className="text-xs text-muted-foreground mb-1">Primary Blocker</p>
                      <div className="flex items-center gap-2">
                        {(() => { const D = DISTRACTION_LABELS[results.primaryBlocker]; return <D.icon className="w-4 h-4 text-destructive" />; })()}
                        <span className="text-sm font-semibold text-foreground">{DISTRACTION_LABELS[results.primaryBlocker].label}</span>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <p className="text-xs text-muted-foreground mb-1">Secondary Blocker</p>
                      <div className="flex items-center gap-2">
                        {(() => { const D = DISTRACTION_LABELS[results.secondaryBlocker]; return <D.icon className="w-4 h-4 text-accent" />; })()}
                        <span className="text-sm font-semibold text-foreground">{DISTRACTION_LABELS[results.secondaryBlocker].label}</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Category breakdown */}
                <div className="space-y-2 mb-6">
                  {Object.entries(results.categories).map(([cat, score]) => (
                    <div key={cat} className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground w-24 capitalize">{cat}</span>
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${score}%` }} />
                      </div>
                      <span className="text-xs font-medium text-foreground w-8">{score}%</span>
                    </div>
                  ))}
                </div>

                <div className="bg-accent/5 border border-accent/20 rounded-xl p-4 mb-6">
                  <p className="text-sm text-foreground font-medium mb-1">💡 Recommendation</p>
                  <p className="text-sm text-muted-foreground">{results.recommendation}</p>
                </div>

                <Button variant="hero" size="lg" className="w-full" onClick={() => setPhase("tool")}>
                  Start Your Focus Reset <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </motion.div>
            )}

            {/* ── TOOL ── */}
            {phase === "tool" && (
              <motion.div key="tool" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                {!activeModule ? (
                  <ToolMenu results={results} onSelect={setActiveModule} />
                ) : (
                  <div>
                    <Button variant="ghost" size="sm" className="mb-4" onClick={() => setActiveModule(null)}>
                      <ArrowLeft className="w-4 h-4 mr-1" /> All Tools
                    </Button>

                    {activeModule === "one-thing" && (
                      <div className="space-y-4">
                        <h3 className="font-display text-xl font-bold text-foreground">🎯 One Thing Selector</h3>
                        <p className="text-sm text-muted-foreground">What is the one thing that most needs your focus right now?</p>
                        <input
                          className="w-full p-4 rounded-xl border-2 border-border bg-background text-foreground text-lg font-medium focus:border-accent outline-none transition-colors"
                          placeholder="Type your one thing..."
                          value={oneThing}
                          onChange={(e) => setOneThing(e.target.value)}
                        />
                        {oneThing && (
                          <div className="bg-accent/5 border border-accent/20 rounded-xl p-4 text-center">
                            <p className="text-xs text-muted-foreground mb-1">Your focus for this session:</p>
                            <p className="text-lg font-bold text-foreground">{oneThing}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {activeModule === "waiting-room" && (
                      <div className="space-y-4">
                        <h3 className="font-display text-xl font-bold text-foreground">🪑 Distraction Waiting Room</h3>
                        <p className="text-sm text-muted-foreground">Put the distraction in the waiting room. Park unrelated thoughts, worries, and tasks for later.</p>
                        <div className="flex gap-2">
                          <input
                            className="flex-1 p-3 rounded-xl border border-border bg-background text-foreground text-sm outline-none focus:border-accent transition-colors"
                            placeholder="Type a distraction..."
                            value={waitingInput}
                            onChange={(e) => setWaitingInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && waitingInput.trim()) {
                                setWaitingRoom([...waitingRoom, waitingInput.trim()]);
                                setWaitingInput("");
                              }
                            }}
                          />
                          <Button size="sm" onClick={() => { if (waitingInput.trim()) { setWaitingRoom([...waitingRoom, waitingInput.trim()]); setWaitingInput(""); } }}>
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                        {waitingRoom.length > 0 && (
                          <ul className="space-y-2">
                            {waitingRoom.map((item, i) => (
                              <li key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg text-sm text-muted-foreground">
                                <span>{item}</span>
                                <button onClick={() => setWaitingRoom(waitingRoom.filter((_, idx) => idx !== i))}>
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                        <p className="text-xs text-muted-foreground">✅ {waitingRoom.length} item{waitingRoom.length !== 1 ? "s" : ""} parked. Your mind is free to focus.</p>
                      </div>
                    )}

                    {activeModule === "ritual" && (
                      <div className="space-y-4">
                        <h3 className="font-display text-xl font-bold text-foreground">🧘 Focus Reset Ritual</h3>
                        <RitualFlow step={ritualStep} setStep={setRitualStep} affirmation={selectedAffirmation} setAffirmation={setSelectedAffirmation} />
                      </div>
                    )}

                    {activeModule === "sprint" && (
                      <div className="space-y-4">
                        <h3 className="font-display text-xl font-bold text-foreground">⏱️ Sprint Builder</h3>
                        {!sprintActive && !selectedSprint ? (
                          <div className="grid grid-cols-2 gap-3">
                            {SPRINT_OPTIONS.map((s) => (
                              <button
                                key={s.minutes}
                                onClick={() => startSprint(s.minutes)}
                                className="p-4 rounded-xl border-2 border-border hover:border-accent/30 transition-all text-left group"
                              >
                                <s.icon className="w-5 h-5 text-accent mb-2" />
                                <p className="font-semibold text-foreground text-sm">{s.label}</p>
                                <p className="text-xs text-muted-foreground">{s.description}</p>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center">
                            <div className="w-40 h-40 rounded-full border-4 border-accent flex items-center justify-center mx-auto mb-4">
                              <span className="text-4xl font-mono font-bold text-foreground">{formatTime(sprintTime)}</span>
                            </div>
                            <p className="text-sm text-muted-foreground mb-4">
                              {sprintActive ? "Focus on your one thing. You've got this." : sprintTime === 0 ? "Sprint complete! 🎉" : "Paused"}
                            </p>
                            <div className="flex gap-2 justify-center">
                              {sprintActive ? (
                                <Button variant="outline" onClick={stopSprint}><Pause className="w-4 h-4 mr-1" /> Pause</Button>
                              ) : sprintTime > 0 ? (
                                <Button variant="hero" onClick={() => startSprint(Math.ceil(sprintTime / 60))}><Play className="w-4 h-4 mr-1" /> Resume</Button>
                              ) : (
                                <Button variant="hero" onClick={() => { setSelectedSprint(null); setActiveModule("journal"); }}>
                                  Reflect <ArrowRight className="w-4 h-4 ml-1" />
                                </Button>
                              )}
                              <Button variant="ghost" onClick={() => { stopSprint(); setSelectedSprint(null); }}><RotateCcw className="w-4 h-4 mr-1" /> Reset</Button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {activeModule === "disconnect" && (
                      <div className="space-y-4">
                        <h3 className="font-display text-xl font-bold text-foreground">🔌 Disconnect & Refocus</h3>
                        <p className="text-sm text-muted-foreground">Complete this checklist before starting your focus session.</p>
                        <ul className="space-y-2">
                          {DISCONNECT_ITEMS.map((item, i) => (
                            <li key={i}>
                              <button
                                className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left text-sm ${
                                  disconnectChecked.has(i) ? "border-accent/30 bg-accent/5" : "border-border/50"
                                }`}
                                onClick={() => {
                                  const next = new Set(disconnectChecked);
                                  next.has(i) ? next.delete(i) : next.add(i);
                                  setDisconnectChecked(next);
                                }}
                              >
                                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${disconnectChecked.has(i) ? "bg-accent border-accent" : "border-border"}`}>
                                  {disconnectChecked.has(i) && <Check className="w-3 h-3 text-accent-foreground" />}
                                </div>
                                <span className={disconnectChecked.has(i) ? "text-foreground line-through" : "text-foreground"}>{item}</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                        <p className="text-xs text-muted-foreground">✅ {disconnectChecked.size}/{DISCONNECT_ITEMS.length} complete</p>
                      </div>
                    )}

                    {activeModule === "focus-list" && (
                      <div className="space-y-4">
                        <h3 className="font-display text-xl font-bold text-foreground">📋 Focus List Builder</h3>
                        <p className="text-sm text-muted-foreground">Not a giant to-do list — just the essentials.</p>
                        <div className="flex gap-2">
                          <input
                            className="flex-1 p-3 rounded-xl border border-border bg-background text-foreground text-sm outline-none focus:border-accent"
                            placeholder="Add a task..."
                            value={focusInput}
                            onChange={(e) => setFocusInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && focusInput.trim()) {
                                setFocusList([...focusList, { text: focusInput.trim(), bucket: "now" }]);
                                setFocusInput("");
                              }
                            }}
                          />
                          <Button size="sm" onClick={() => { if (focusInput.trim()) { setFocusList([...focusList, { text: focusInput.trim(), bucket: "now" }]); setFocusInput(""); } }}>
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                        {(["now", "wait", "delegate", "release"] as const).map((bucket) => {
                          const items = focusList.filter((f) => f.bucket === bucket);
                          const labels = { now: "🔴 Must Do Now", wait: "🟡 Can Wait", delegate: "🔵 Delegate", release: "⚪ Release" };
                          return (
                            <div key={bucket}>
                              <p className="text-xs font-semibold text-foreground mb-1">{labels[bucket]}</p>
                              {items.length === 0 ? (
                                <p className="text-xs text-muted-foreground italic">Drag tasks here or click to reassign</p>
                              ) : (
                                <ul className="space-y-1">
                                  {items.map((item, i) => {
                                    const idx = focusList.indexOf(item);
                                    return (
                                      <li key={i} className="flex items-center justify-between p-2 bg-muted/50 rounded-lg text-sm">
                                        <span className="text-foreground">{item.text}</span>
                                        <select
                                          className="text-xs bg-transparent border-none text-muted-foreground"
                                          value={item.bucket}
                                          onChange={(e) => {
                                            const next = [...focusList];
                                            next[idx] = { ...item, bucket: e.target.value as any };
                                            setFocusList(next);
                                          }}
                                        >
                                          <option value="now">Now</option>
                                          <option value="wait">Wait</option>
                                          <option value="delegate">Delegate</option>
                                          <option value="release">Release</option>
                                        </select>
                                      </li>
                                    );
                                  })}
                                </ul>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {activeModule === "decisions" && (
                      <div className="space-y-4">
                        <h3 className="font-display text-xl font-bold text-foreground">🧠 Reduce Decision Fatigue</h3>
                        <p className="text-sm text-muted-foreground">Remove unnecessary choices to preserve your energy.</p>
                        {[
                          "Decide what to wear tomorrow — now",
                          "Decide your next meal — now",
                          "Set a fixed email check time",
                          "Theme your evening (rest, prep, or creative)",
                          "Automate one recurring decision this week",
                        ].map((prompt, i) => (
                          <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                            <Sparkles className="w-4 h-4 text-accent flex-shrink-0" />
                            <span className="text-sm text-foreground">{prompt}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {activeModule === "journal" && (
                      <div className="space-y-4">
                        <h3 className="font-display text-xl font-bold text-foreground">📝 Reflection Journal</h3>
                        {[
                          { key: "completed", label: "What did you complete?" },
                          { key: "distracted", label: "What distracted you?" },
                          { key: "helped", label: "What helped most?" },
                          { key: "nextStep", label: "What is the next step?" },
                          { key: "revisit", label: "What do you need to revisit later?" },
                        ].map((prompt) => (
                          <div key={prompt.key}>
                            <label className="text-sm font-medium text-foreground block mb-1">{prompt.label}</label>
                            <textarea
                              className="w-full p-3 rounded-xl border border-border bg-background text-foreground text-sm outline-none focus:border-accent resize-none"
                              rows={2}
                              value={(journalEntries as any)[prompt.key]}
                              onChange={(e) => setJournalEntries({ ...journalEntries, [prompt.key]: e.target.value })}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {activeModule === "rhythm" && (
                      <div className="space-y-6">
                        <h3 className="font-display text-xl font-bold text-foreground">🌅 Daily Rhythm</h3>
                        <div>
                          <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2"><Sun className="w-4 h-4 text-accent" /> Morning Ritual</h4>
                          <ol className="space-y-2">
                            {["Breathe deeply for 30 seconds", "Speak your focus statement aloud", "Choose one task for the day"].map((s, i) => (
                              <li key={i} className="flex items-center gap-3 text-sm text-muted-foreground p-2 bg-muted/30 rounded-lg">
                                <span className="w-6 h-6 rounded-full bg-accent/10 text-accent text-xs flex items-center justify-center font-bold">{i + 1}</span>
                                {s}
                              </li>
                            ))}
                          </ol>
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2"><Wind className="w-4 h-4 text-accent" /> Evening Ritual</h4>
                          <ol className="space-y-2">
                            {["Breathe and release the day", "Name one thing you're grateful for", "Review today's focus", "Choose tomorrow's one task"].map((s, i) => (
                              <li key={i} className="flex items-center gap-3 text-sm text-muted-foreground p-2 bg-muted/30 rounded-lg">
                                <span className="w-6 h-6 rounded-full bg-accent/10 text-accent text-xs flex items-center justify-center font-bold">{i + 1}</span>
                                {s}
                              </li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Sub-components ───

function ToolMenu({ results, onSelect }: { results: FocusResults | null; onSelect: (m: ToolModule) => void }) {
  const tools: { id: ToolModule; icon: any; label: string; desc: string; recommended?: boolean }[] = [
    { id: "one-thing", icon: Target, label: "One Thing Selector", desc: "Identify your single most important task" },
    { id: "waiting-room", icon: Brain, label: "Distraction Waiting Room", desc: "Park thoughts for later" },
    { id: "ritual", icon: Wind, label: "Focus Reset Ritual", desc: "A guided reset to regain calm" },
    { id: "sprint", icon: Zap, label: "Sprint Builder", desc: "Start a timed focus session" },
    { id: "disconnect", icon: Monitor, label: "Disconnect Checklist", desc: "Clear your environment" },
    { id: "focus-list", icon: ListChecks, label: "Focus List Builder", desc: "Organize tasks by priority" },
    { id: "decisions", icon: Sparkles, label: "Decision Fatigue Reducer", desc: "Remove unnecessary choices" },
    { id: "journal", icon: Eye, label: "Reflection Journal", desc: "Review and reflect on your session" },
    { id: "rhythm", icon: Coffee, label: "Daily Rhythm Builder", desc: "Morning & evening rituals" },
  ];

  // Recommend first tool based on results
  if (results) {
    if (results.primaryBlocker === "psychological") tools[0].recommended = true;
    else if (results.primaryBlocker === "product") tools[4].recommended = true;
    else if (results.primaryBlocker === "process") tools[5].recommended = true;
    else tools[1].recommended = true;
  }

  return (
    <div>
      <h3 className="font-display text-xl font-bold text-foreground mb-2">Your Focus Reset Toolkit</h3>
      <p className="text-sm text-muted-foreground mb-6">Choose any tool to begin. We recommend starting with the highlighted one.</p>
      <div className="grid gap-2">
        {tools.map((tool) => (
          <button
            key={tool.id}
            onClick={() => onSelect(tool.id)}
            className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
              tool.recommended ? "border-accent bg-accent/5" : "border-border/50 hover:border-accent/30"
            }`}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tool.recommended ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}>
              <tool.icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-foreground">{tool.label}</span>
                {tool.recommended && <Badge className="bg-accent text-accent-foreground text-[10px]">Recommended</Badge>}
              </div>
              <p className="text-xs text-muted-foreground">{tool.desc}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-muted-foreground -rotate-90" />
          </button>
        ))}
      </div>
    </div>
  );
}

function RitualFlow({ step, setStep, affirmation, setAffirmation }: {
  step: number;
  setStep: (s: number) => void;
  affirmation: string;
  setAffirmation: (a: string) => void;
}) {
  const RITUAL_STEPS = [
    { instruction: "Find a comfortable position. Sit still.", duration: "Take a moment" },
    { instruction: "Take three deep breaths. In through the nose, out through the mouth.", duration: "30 seconds" },
    { instruction: "Choose and repeat your focus statement:", duration: "Say it aloud" },
    { instruction: "Close your eyes. Focus quietly for 30 seconds.", duration: "30 seconds" },
    { instruction: "Open your eyes. Choose one task. Begin.", duration: "Ready" },
  ];

  return (
    <div>
      {/* Progress dots */}
      <div className="flex gap-2 mb-6 justify-center">
        {RITUAL_STEPS.map((_, i) => (
          <div key={i} className={`w-3 h-3 rounded-full transition-all ${i <= step ? "bg-accent" : "bg-muted"}`} />
        ))}
      </div>

      <div className="text-center py-8">
        <p className="text-2xl font-display font-bold text-foreground mb-3">{RITUAL_STEPS[step].instruction}</p>
        <p className="text-sm text-muted-foreground mb-6">{RITUAL_STEPS[step].duration}</p>

        {step === 2 && (
          <div className="space-y-2 max-w-sm mx-auto mb-6">
            {AFFIRMATIONS.map((a) => (
              <button
                key={a}
                onClick={() => setAffirmation(a)}
                className={`w-full p-3 rounded-xl border-2 text-sm transition-all ${
                  affirmation === a ? "border-accent bg-accent/10 text-foreground font-medium" : "border-border/50 text-muted-foreground"
                }`}
              >
                "{a}"
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-2 justify-center">
        {step > 0 && (
          <Button variant="ghost" onClick={() => setStep(step - 1)}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </Button>
        )}
        {step < RITUAL_STEPS.length - 1 ? (
          <Button variant="hero" onClick={() => setStep(step + 1)}>
            Next <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        ) : (
          <Button variant="hero" onClick={() => setStep(0)}>
            <RotateCcw className="w-4 h-4 mr-1" /> Restart Ritual
          </Button>
        )}
      </div>
    </div>
  );
}
