import { Helmet } from "react-helmet-async";
import { useState, useMemo, useCallback, useRef } from "react";
import engageHeroDashboard from "@/assets/engage-hero-dashboard.jpg";
import engageTeamLeadership from "@/assets/engage-team-leadership.jpg";
import engageResearchFoundation from "@/assets/engage-research-foundation.jpg";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
import {
  Volume2, VolumeX, Play, Pause, Loader2, ChevronDown, ChevronUp,
  BarChart3, Users, Shield, Target, Lightbulb, Flame, Brain, Heart,
  AlertTriangle, TrendingUp, Award, BookOpen, Sparkles, RotateCcw,
  CheckCircle, ArrowRight, ArrowLeft, Download, Zap, Eye, MessageCircle,
  GraduationCap
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import CustomScenarioAccordion from "@/components/engage-suite/CustomScenarioAccordion";

/* ═══════════════════════════════════════════════
   CONSTANTS & DATA
   ═══════════════════════════════════════════════ */

// ── Leadership Engagement Questions ──
const LEADERSHIP_DIMENSIONS = [
  {
    key: "ability", label: "Leadership Ability", icon: Brain, color: "text-blue-400",
    questions: [
      "I clearly understand my leadership responsibilities.",
      "I have the skills necessary to lead my team effectively.",
      "I receive the support and resources needed to lead well.",
      "I have opportunities to improve my leadership skills.",
    ],
  },
  {
    key: "motivation", label: "Leadership Motivation", icon: Flame, color: "text-orange-400",
    questions: [
      "I feel energized by leading others.",
      "I feel committed to helping my team succeed.",
      "I believe my leadership role is meaningful.",
      "I am motivated to continuously improve as a leader.",
    ],
  },
  {
    key: "opportunity", label: "Leadership Opportunity", icon: Target, color: "text-emerald-400",
    questions: [
      "I have the authority needed to make decisions that affect my team.",
      "Leadership encourages open communication.",
      "I have opportunities to influence organizational decisions.",
      "My ideas and leadership contributions are valued.",
    ],
  },
  {
    key: "courage", label: "Leadership Courage", icon: Shield, color: "text-purple-400",
    questions: [
      "I am comfortable addressing difficult performance issues.",
      "I can handle criticism and pushback when making decisions.",
      "I am willing to take leadership risks when necessary.",
      "I address problems directly rather than avoiding them.",
    ],
  },
];

// ── Employee Engagement Questions (AMO) ──
const EMPLOYEE_DIMENSIONS = [
  {
    key: "ability", label: "Employee Ability", icon: Brain, color: "text-blue-400",
    questions: [
      "I clearly understand what is expected of me in my role.",
      "I have the skills needed to perform my job effectively.",
      "I have access to the tools and resources needed to succeed.",
      "My organization provides opportunities to develop my skills.",
    ],
  },
  {
    key: "motivation", label: "Employee Motivation", icon: Heart, color: "text-rose-400",
    questions: [
      "I feel energized by my work.",
      "I am proud to be part of this organization.",
      "I am willing to go beyond what is required to help my team succeed.",
      "My work feels meaningful.",
    ],
  },
  {
    key: "opportunity", label: "Employee Opportunity", icon: Lightbulb, color: "text-amber-400",
    questions: [
      "My ideas and opinions are valued at work.",
      "I have opportunities to contribute to decisions that affect my work.",
      "Leadership encourages open communication.",
      "I feel comfortable sharing new ideas or concerns.",
    ],
  },
];

// ── Score Bands ──
const SCORE_BANDS = [
  { min: 0, max: 25, label: "Critical", color: "text-red-400", bg: "bg-red-500/15", bar: "bg-red-500" },
  { min: 25, max: 50, label: "At Risk", color: "text-orange-400", bg: "bg-orange-500/15", bar: "bg-orange-500" },
  { min: 50, max: 75, label: "Developing", color: "text-amber-400", bg: "bg-amber-500/15", bar: "bg-amber-500" },
  { min: 75, max: 90, label: "Strong", color: "text-emerald-400", bg: "bg-emerald-500/15", bar: "bg-emerald-500" },
  { min: 90, max: 101, label: "Exceptional", color: "text-cyan-400", bg: "bg-cyan-500/15", bar: "bg-cyan-500" },
];

const getBand = (score: number) => SCORE_BANDS.find(b => score >= b.min && score < b.max) || SCORE_BANDS[0];

// ── Demo Organizations ──
const DEMO_ORGS = [
  {
    name: "High Performing Organization",
    desc: "A well-led org with strong engagement across all dimensions.",
    leadership: { ability: [5,5,4,5], motivation: [5,4,5,5], opportunity: [4,5,5,4], courage: [5,4,5,5] },
    employee: { ability: [5,5,4,5], motivation: [5,5,5,4], opportunity: [4,5,5,5] },
  },
  {
    name: "Moderately Engaged Organization",
    desc: "Mixed engagement — leadership motivation is high but opportunity and courage lag.",
    leadership: { ability: [4,3,3,4], motivation: [4,4,3,4], opportunity: [3,2,3,2], courage: [2,3,2,3] },
    employee: { ability: [4,3,3,3], motivation: [3,3,4,3], opportunity: [2,3,2,3] },
  },
  {
    name: "Struggling Organization",
    desc: "Low engagement across the board — leadership courage and employee opportunity severely lacking.",
    leadership: { ability: [2,2,1,2], motivation: [2,3,2,2], opportunity: [1,2,1,1], courage: [1,1,2,1] },
    employee: { ability: [2,2,1,2], motivation: [2,1,2,1], opportunity: [1,1,1,2] },
  },
];

// ── Scenario-Based Learning ──
const SCENARIOS = [
  {
    title: "Manager with Disengaged Employees",
    icon: Users,
    problem: "A department manager notices declining productivity, increased absenteeism, and low morale. Team meetings are silent and ideas have stopped flowing.",
    diagnosis: "The diagnostic reveals low Employee Opportunity scores (employees feel unheard) and low Leadership Courage (the manager avoids difficult conversations about expectations and recognition).",
    solution: "The leader implements weekly 1-on-1 check-ins, creates an anonymous suggestion channel, and begins publicly recognizing contributions. Within 60 days, opportunity scores increase by 35%.",
  },
  {
    title: "Team Experiencing Burnout",
    icon: AlertTriangle,
    problem: "A high-performing sales team has hit a wall. Turnover is spiking despite good compensation. Top performers are leaving.",
    diagnosis: "Leadership Motivation scores are high, but Employee Motivation is critically low. The AMO framework reveals that employees feel their work lacks meaning beyond hitting numbers.",
    solution: "Leadership connects daily tasks to organizational mission, introduces purpose-driven goals alongside revenue targets, and creates career development paths. Motivation scores rise 40% in 90 days.",
  },
  {
    title: "Department Where Employees Feel Unheard",
    icon: MessageCircle,
    problem: "An operations department has high skill levels but low initiative. Employees do exactly what's asked — nothing more.",
    diagnosis: "Employee Opportunity is the lowest dimension. Leadership Opportunity also scores low, indicating a top-down culture that suppresses voice at every level.",
    solution: "The organization introduces cross-functional task forces, employee-led innovation sprints, and leadership training on active listening. Engagement improves across all AMO dimensions.",
  },
  {
    title: "Leader Who Avoids Difficult Conversations",
    icon: Shield,
    problem: "A senior director is well-liked but performance issues persist. Underperformers are protected while high performers feel burdened.",
    diagnosis: "Leadership Courage scores are critically low. Employee Motivation is declining because top contributors feel the lack of accountability is unfair.",
    solution: "The leader receives coaching on constructive confrontation using the Courage dimension framework. Performance conversations become routine, and team morale stabilizes within 30 days.",
  },
  {
    title: "Team with Strong Skills but Low Motivation",
    icon: Zap,
    problem: "An engineering team has exceptional technical ability but projects are delivered late with minimal innovation.",
    diagnosis: "Employee Ability is the highest score, but Motivation is the lowest. The diagnostic reveals employees don't feel their work is meaningful or recognized.",
    solution: "Leadership implements a recognition program, connects engineering work to customer impact stories, and gives teams ownership of project direction. Motivation jumps 45% in 60 days.",
  },
];

// ── Pitfalls ──
const PITFALLS = [
  {
    title: "Ignoring Early Signs of Disengagement",
    desc: "Leaders often mistake quiet compliance for satisfaction. By the time disengagement becomes visible, the damage is deep.",
    fix: "Implement regular engagement pulse checks. Don't wait for annual surveys — use 30-day micro-diagnostics to catch early warning signs.",
  },
  {
    title: "Confusing Compliance with Engagement",
    desc: "Employees who follow rules aren't necessarily engaged. Compliance is the floor — engagement is discretionary effort above the minimum.",
    fix: "Measure Motivation and Opportunity dimensions separately from Ability. High ability + low motivation = compliance without commitment.",
  },
  {
    title: "Avoiding Difficult Conversations",
    desc: "When leaders avoid addressing underperformance, top performers lose trust and eventually leave. Avoidance is the most expensive leadership habit.",
    fix: "Use the Leadership Courage dimension as a personal development metric. Practice one difficult conversation per week using the SBI (Situation-Behavior-Impact) model.",
  },
  {
    title: "Failing to Recognize Employee Contributions",
    desc: "Recognition is the highest-leverage, lowest-cost engagement driver. Yet most leaders dramatically underestimate how much it matters.",
    fix: "Implement a '5:1 recognition ratio' — five positive recognitions for every corrective conversation. Make recognition specific, timely, and public.",
  },
  {
    title: "Assuming Poor Performance Always Requires Termination",
    desc: "The default response to low performers is replacement. But most underperformance stems from leadership gaps, not talent gaps.",
    fix: "Before recommending termination, run the dual-tier diagnostic. If Leadership Engagement scores are low, the problem is environment — not the employee.",
  },
];

// ── TTS Scripts ──
const ONBOARDING_SCRIPT = `Welcome to the Dual Tier Engagement Intelligence System, part of the Engage Me Business Suite by Dr. Lyman Montgomery.

This system measures engagement at two levels: Leadership Engagement and Employee Engagement. Here's why that matters.

Employee engagement is the emotional commitment an employee has to their organization and its goals. Engaged employees don't just show up. They show up with purpose, energy, and a willingness to go beyond the minimum.

But here's the insight most organizations miss: employee engagement is a downstream effect of leadership engagement. If leaders aren't engaged, their teams won't be either.

This system uses the A M O framework, which stands for Ability, Motivation, and Opportunity. Research shows these three factors drive engagement more reliably than compensation, perks, or company culture alone.

We've added a fourth dimension for leaders: Courage. Leadership courage, the willingness to have difficult conversations, take risks, and hold people accountable, is the single most overlooked engagement driver in organizations today.

When you combine these diagnostics, you get the Leadership Impact Score, a unified measure of how leadership effectiveness translates into workforce engagement.

The philosophy behind this system is simple: develop existing talent rather than replace it. Most underperformance is a leadership problem, not a talent problem. This diagnostic helps you find exactly where the gaps are and what to do about them.

Let's walk through how to use the system.`;

const WALKTHROUGH_STEPS = [
  { title: "Answer Questions Honestly", desc: "Each question uses a 1 to 5 scale. 1 means Strongly Disagree, 5 means Strongly Agree. There are no right or wrong answers — only honest ones.", icon: CheckCircle },
  { title: "Understand Score Calculation", desc: "Responses are converted to a 0-100 scale. Leadership scores weight all four dimensions equally at 25% each. Employee scores weight Ability (33%), Motivation (33%), and Opportunity (34%).", icon: BarChart3 },
  { title: "Read Engagement Drivers", desc: "The dashboard highlights your strongest and weakest dimensions. Weak dimensions are engagement barriers — they tell you exactly where to focus leadership development.", icon: Target },
  { title: "Connect Leadership to Results", desc: "The Leadership Impact Score combines both tiers. When leadership engagement is low, employee engagement will follow. Improving leadership dimensions creates a cascading positive effect.", icon: TrendingUp },
];

/* ═══════════════════════════════════════════════
   HELPER FUNCTIONS
   ═══════════════════════════════════════════════ */

function calcDimensionScore(answers: number[]): number {
  if (answers.length === 0 || answers.some(a => a === 0)) return 0;
  return (answers.reduce((s, v) => s + v, 0) / (answers.length * 5)) * 100;
}

function calcLeadershipScore(dims: Record<string, number>): number {
  return dims.ability * 0.25 + dims.motivation * 0.25 + dims.opportunity * 0.25 + dims.courage * 0.25;
}

function calcEmployeeScore(dims: Record<string, number>): number {
  return dims.ability * 0.33 + dims.motivation * 0.33 + dims.opportunity * 0.34;
}

function calcImpactScore(leadership: number, employee: number): number {
  return leadership * 0.50 + employee * 0.50;
}

/* ═══════════════════════════════════════════════
   SUB-COMPONENTS
   ═══════════════════════════════════════════════ */

function ScoreBar({ label, score, icon: Icon, color }: { label: string; score: number; icon: any; color: string }) {
  const band = getBand(score);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 font-medium"><Icon className={`w-4 h-4 ${color}`} />{label}</span>
        <span className={`font-bold ${band.color}`}>{score.toFixed(0)}%</span>
      </div>
      <div className="h-3 rounded-full bg-muted overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${band.bar}`}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
      <p className="text-[11px] text-muted-foreground">{band.label}</p>
    </div>
  );
}

function BigScore({ label, score, subtitle }: { label: string; score: number; subtitle?: string }) {
  const band = getBand(score);
  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      className={`text-center p-6 rounded-2xl ${band.bg} border border-border/50`}
    >
      <p className="text-sm font-medium text-muted-foreground mb-1">{label}</p>
      <p className={`text-5xl font-bold font-display ${band.color}`}>{score.toFixed(0)}</p>
      <p className={`text-sm font-semibold mt-1 ${band.color}`}>{band.label}</p>
      {subtitle && <p className="text-xs text-muted-foreground mt-2">{subtitle}</p>}
    </motion.div>
  );
}

function RiskAlert({ label, score }: { label: string; score: number }) {
  if (score >= 40) return null;
  return (
    <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
      className="flex items-center gap-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20"
    >
      <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
      <div>
        <p className="text-sm font-semibold text-red-400">{label} Risk Detected</p>
        <p className="text-xs text-muted-foreground">Score: {score.toFixed(0)}% — Immediate leadership attention required.</p>
      </div>
    </motion.div>
  );
}

function Recommendations({ leaderDims, empDims }: { leaderDims: Record<string, number>; empDims: Record<string, number> }) {
  const all = [
    ...Object.entries(leaderDims).map(([k, v]) => ({ key: `Leadership ${k}`, score: v })),
    ...Object.entries(empDims).map(([k, v]) => ({ key: `Employee ${k}`, score: v })),
  ].sort((a, b) => a.score - b.score);

  const RECS: Record<string, string> = {
    "Leadership ability": "Invest in leadership development programs. Provide mentoring, shadowing opportunities, and skill-specific training.",
    "Leadership motivation": "Reconnect leaders to organizational purpose. Create leadership retreats focused on vision and personal mission alignment.",
    "Leadership opportunity": "Empower leaders with decision-making authority. Reduce bureaucratic barriers and encourage leadership voice in strategy.",
    "Leadership courage": "Implement courage coaching. Practice difficult conversations using role-play and the SBI feedback model.",
    "Employee ability": "Audit role clarity and resource access. Ensure every employee knows what's expected and has the tools to deliver.",
    "Employee motivation": "Build meaning into work. Connect daily tasks to organizational impact and implement recognition programs.",
    "Employee opportunity": "Create channels for employee voice. Implement suggestion systems, town halls, and cross-functional projects.",
  };

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-display font-bold flex items-center gap-2"><Sparkles className="w-5 h-5 text-accent" /> Leadership Recommendations</h3>
      {all.slice(0, 3).map(item => (
        <Card key={item.key} className="border-accent/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-sm capitalize">{item.key}</span>
              <span className={`text-sm font-bold ${getBand(item.score).color}`}>{item.score.toFixed(0)}%</span>
            </div>
            <p className="text-sm text-muted-foreground">{RECS[item.key.toLowerCase()] || "Focus development efforts on this area to improve overall engagement."}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════ */

export default function EngageMeSuite({ unlocked = false, onContinue }: { unlocked?: boolean; onContinue?: () => void } = {}) {
  // ── Mode ──
  const isStandalone = !onContinue;
  const demoOnly = isStandalone && !unlocked;
  const [activeTab, setActiveTab] = useState("overview");
  const [demoMode, setDemoMode] = useState(demoOnly);
  const [selectedDemo, setSelectedDemo] = useState(0);
  const [narrationEnabled, setNarrationEnabled] = useState(true);

  // ── TTS ──
  const [ttsLoading, setTtsLoading] = useState(false);
  const [ttsPlaying, setTtsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // ── Diagnostic State ──
  const [leaderAnswers, setLeaderAnswers] = useState<Record<string, number[]>>({
    ability: [0, 0, 0, 0], motivation: [0, 0, 0, 0], opportunity: [0, 0, 0, 0], courage: [0, 0, 0, 0],
  });
  const [empAnswers, setEmpAnswers] = useState<Record<string, number[]>>({
    ability: [0, 0, 0, 0], motivation: [0, 0, 0, 0], opportunity: [0, 0, 0, 0],
  });
  const [diagnosticStep, setDiagnosticStep] = useState(0); // 0 = leadership, 1 = employee, 2 = results
  const [leaderDimIdx, setLeaderDimIdx] = useState(0);
  const [empDimIdx, setEmpDimIdx] = useState(0);

  // ── Walkthrough ──
  const [walkthroughStep, setWalkthroughStep] = useState(0);
  const [showWalkthrough, setShowWalkthrough] = useState(false);

  // ── Collapsibles ──
  const [openPitfall, setOpenPitfall] = useState<number | null>(null);
  const [openScenario, setOpenScenario] = useState<number | null>(null);

  // ── AI Analysis ──
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // ── Computed Scores ──
  const scores = useMemo(() => {
    const src = demoMode ? DEMO_ORGS[selectedDemo] : null;
    const la = src ? src.leadership : leaderAnswers;
    const ea = src ? src.employee : empAnswers;

    const lDims = {
      ability: calcDimensionScore(la.ability),
      motivation: calcDimensionScore(la.motivation),
      opportunity: calcDimensionScore(la.opportunity),
      courage: calcDimensionScore(la.courage),
    };
    const eDims = {
      ability: calcDimensionScore(ea.ability),
      motivation: calcDimensionScore(ea.motivation),
      opportunity: calcDimensionScore(ea.opportunity),
    };
    const leadershipScore = calcLeadershipScore(lDims);
    const employeeScore = calcEmployeeScore(eDims);
    const impactScore = calcImpactScore(leadershipScore, employeeScore);

    return { lDims, eDims, leadershipScore, employeeScore, impactScore };
  }, [demoMode, selectedDemo, leaderAnswers, empAnswers]);

  const hasResults = demoMode || diagnosticStep === 2;

  // ── TTS Playback ──
  const playTTS = useCallback(async (text: string) => {
    if (ttsPlaying && audioRef.current) {
      audioRef.current.pause();
      setTtsPlaying(false);
      return;
    }
    setTtsLoading(true);
    try {
      const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ text, voiceId: "gyXGf6WExgNvq2dyemv3" }),
      });
      if (!resp.ok) throw new Error("TTS failed");
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => { setTtsPlaying(false); URL.revokeObjectURL(url); };
      audio.play();
      setTtsPlaying(true);
    } catch {
      toast({ title: "Audio unavailable", description: "Could not generate narration.", variant: "destructive" });
    } finally {
      setTtsLoading(false);
    }
  }, [ttsPlaying]);

  // ── Answer Handler ──
  const setAnswer = useCallback((tier: "leader" | "employee", dimKey: string, qIdx: number, val: number) => {
    if (tier === "leader") {
      setLeaderAnswers(prev => {
        const copy = { ...prev, [dimKey]: [...prev[dimKey]] };
        copy[dimKey][qIdx] = val;
        return copy;
      });
    } else {
      setEmpAnswers(prev => {
        const copy = { ...prev, [dimKey]: [...prev[dimKey]] };
        copy[dimKey][qIdx] = val;
        return copy;
      });
    }
  }, []);

  // ── Reset ──
  const resetDiagnostic = useCallback(() => {
    setLeaderAnswers({ ability: [0,0,0,0], motivation: [0,0,0,0], opportunity: [0,0,0,0], courage: [0,0,0,0] });
    setEmpAnswers({ ability: [0,0,0,0], motivation: [0,0,0,0], opportunity: [0,0,0,0] });
    setDiagnosticStep(0);
    setLeaderDimIdx(0);
    setEmpDimIdx(0);
    setAiAnalysis("");
  }, []);

  // ── AI Analysis ──
  const generateAnalysis = useCallback(async () => {
    setAiLoading(true);
    setAiAnalysis("");
    try {
      const prompt = `You are Dr. Lyman Montgomery's engagement intelligence AI. Analyze these organizational engagement scores and provide specific, actionable recommendations.

Leadership Engagement Score: ${scores.leadershipScore.toFixed(0)}%
- Leadership Ability: ${scores.lDims.ability.toFixed(0)}%
- Leadership Motivation: ${scores.lDims.motivation.toFixed(0)}%
- Leadership Opportunity: ${scores.lDims.opportunity.toFixed(0)}%
- Leadership Courage: ${scores.lDims.courage.toFixed(0)}%

Employee Engagement Score: ${scores.employeeScore.toFixed(0)}%
- Employee Ability: ${scores.eDims.ability.toFixed(0)}%
- Employee Motivation: ${scores.eDims.motivation.toFixed(0)}%
- Employee Opportunity: ${scores.eDims.opportunity.toFixed(0)}%

Leadership Impact Score: ${scores.impactScore.toFixed(0)}%

Provide:
1. A 2-sentence executive summary of the organization's engagement health
2. The #1 leadership barrier and why it matters
3. The #1 employee engagement gap and its root cause
4. Three specific 30-day action steps to improve the lowest scoring dimensions
5. A prediction of what happens if nothing changes vs. if recommendations are followed

Use a confident, direct coaching tone. Be specific — reference the actual scores.`;

      const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/coach-chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ messages: [{ role: "user", content: prompt }] }),
      });
      if (!resp.ok || !resp.body) throw new Error("AI failed");
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let result = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf("\n")) !== -1) {
          let line = buf.slice(0, nl);
          buf = buf.slice(nl + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") break;
          try {
            const parsed = JSON.parse(json);
            const c = parsed.choices?.[0]?.delta?.content;
            if (c) { result += c; setAiAnalysis(result); }
          } catch {}
        }
      }
    } catch {
      toast({ title: "Analysis unavailable", variant: "destructive" });
    } finally {
      setAiLoading(false);
    }
  }, [scores]);

  // ── Render Diagnostic Questions ──
  const renderQuestions = (tier: "leader" | "employee", dimensions: typeof LEADERSHIP_DIMENSIONS, answers: Record<string, number[]>, dimIdx: number) => {
    const dim = dimensions[dimIdx];
    const Icon = dim.icon;
    return (
      <motion.div key={dim.key} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
        <div className="flex items-center gap-3 mb-4">
          <div className={`p-2.5 rounded-xl bg-card border border-border/50`}>
            <Icon className={`w-6 h-6 ${dim.color}`} />
          </div>
          <div>
            <h3 className="text-lg font-display font-bold">{dim.label}</h3>
            <p className="text-sm text-muted-foreground">Dimension {dimIdx + 1} of {dimensions.length}</p>
          </div>
        </div>
        {dim.questions.map((q, qi) => (
          <Card key={qi} className="border-border/50">
            <CardContent className="p-4">
              <p className="text-sm font-medium mb-3">{q}</p>
              <RadioGroup
                value={answers[dim.key][qi]?.toString() || ""}
                onValueChange={(v) => setAnswer(tier, dim.key, qi, parseInt(v))}
                className="flex gap-3 flex-wrap"
              >
                {[1, 2, 3, 4, 5].map(val => (
                  <label key={val} className="flex items-center gap-1.5 cursor-pointer">
                    <RadioGroupItem value={val.toString()} />
                    <span className="text-xs">{val} — {["", "Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"][val]}</span>
                  </label>
                ))}
              </RadioGroup>
            </CardContent>
          </Card>
        ))}
      </motion.div>
    );
  };

  const canAdvanceLeaderDim = leaderAnswers[LEADERSHIP_DIMENSIONS[leaderDimIdx].key].every(a => a > 0);
  const canAdvanceEmpDim = empAnswers[EMPLOYEE_DIMENSIONS[empDimIdx].key].every(a => a > 0);

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>EnGAGE Me Suite — Dual Tier Engagement Intelligence | CoachLyman</title>
        <meta name="description" content="Measure leadership and employee engagement with the Dual Tier Engagement Intelligence System. Diagnostics, dashboards, and guided learning by Dr. Lyman Montgomery." />
      </Helmet>

      {/* ── Hero ── */}
      <section className="relative py-20 px-4 overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, hsl(26 65% 46% / 0.3) 0%, transparent 50%), radial-gradient(circle at 80% 50%, hsl(16 80% 50% / 0.2) 0%, transparent 50%)" }} />
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            {/* Left: Copy */}
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
              <p className="text-accent font-semibold text-sm tracking-widest uppercase mb-3">EnGAGE Me Business Suite</p>
              <h1 className="text-3xl md:text-5xl font-display font-bold text-white mb-4 leading-tight">
                Dual Tier Engagement<br />Intelligence System
              </h1>
              <p className="text-lg text-white/70 max-w-lg mb-8">
                Measure engagement at two levels — Leadership & Employee — to identify barriers and transform performance.
              </p>
              {onContinue && (
                <div className="mt-6">
                  <Button variant="outline" size="lg" className="border-accent/40 text-accent hover:bg-accent/10" onClick={onContinue}>
                    Continue to Special Offer <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              )}
            </motion.div>

            {/* Right: Dashboard Preview Image */}
            <motion.div
              initial={{ opacity: 0, x: 30, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="hidden md:block"
            >
              <div className="relative">
                <div className="absolute -inset-4 bg-accent/10 rounded-2xl blur-2xl" />
                <img
                  src={engageHeroDashboard}
                  alt="Engagement Intelligence Dashboard Preview"
                  className="relative rounded-xl border border-white/10 shadow-2xl w-full"
                />
              </div>
              <div className="flex items-center justify-center gap-3 mt-6">
                {demoOnly ? (
                  <>
                    <Button variant="outline" size="lg" className="border-white/20 text-white hover:bg-white/10" onClick={() => { setActiveTab("diagnostic"); setDemoMode(true); }}>
                      <Eye className="w-5 h-5 mr-2" /> Try Demo
                    </Button>
                    <Button asChild variant="hero" size="lg">
                      <a href="/funnel/engagement-pulse-scorecard">Unlock Full Access</a>
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="hero" size="lg" onClick={() => { setActiveTab("diagnostic"); setDemoMode(false); resetDiagnostic(); }}>
                      <BarChart3 className="w-5 h-5 mr-2" /> Start Diagnostic
                    </Button>
                    <Button variant="outline" size="lg" className="border-white/20 text-white hover:bg-white/10" onClick={() => { setActiveTab("diagnostic"); setDemoMode(true); }}>
                      <Eye className="w-5 h-5 mr-2" /> Demo Mode
                    </Button>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Controls ── */}
      <div className="max-w-5xl mx-auto px-4 pt-6">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full sm:w-auto">
            <TabsList className="grid grid-cols-5 w-full sm:w-auto">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="diagnostic">Diagnostic</TabsTrigger>
              <TabsTrigger value="scenarios">Scenarios</TabsTrigger>
              <TabsTrigger value="pitfalls">Pitfalls</TabsTrigger>
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
              <Switch checked={narrationEnabled} onCheckedChange={setNarrationEnabled} />
              {narrationEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              Narration
            </label>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 pb-16">
        {/* ═══════════ OVERVIEW TAB ═══════════ */}
        {activeTab === "overview" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            {/* TTS Onboarding */}
            <Card className="border-accent/20 bg-accent/5">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-accent/10">
                    <BookOpen className="w-6 h-6 text-accent" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-display font-bold mb-2">How This System Works</h2>
                    <p className="text-sm text-muted-foreground mb-4">
                      Listen to Dr. Montgomery explain the engagement framework, the AMO model, and how leadership courage drives results.
                    </p>
                    {narrationEnabled && (
                      <Button
                        variant="secondary" size="sm"
                        onClick={() => playTTS(ONBOARDING_SCRIPT)}
                        disabled={ttsLoading}
                      >
                        {ttsLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : ttsPlaying ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                        {ttsPlaying ? "Pause Narration" : "Play Narration"}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Guided Walkthrough */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Lightbulb className="w-5 h-5 text-accent" /> Interactive Walkthrough</CardTitle>
                <CardDescription>Step-by-step guide to understanding the diagnostic system</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button variant={showWalkthrough ? "secondary" : "default"} onClick={() => setShowWalkthrough(!showWalkthrough)}>
                  {showWalkthrough ? "Hide Walkthrough" : "Start Walkthrough"}
                </Button>
                <AnimatePresence>
                  {showWalkthrough && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                      <div className="grid sm:grid-cols-2 gap-4 mt-4">
                        {WALKTHROUGH_STEPS.map((step, i) => {
                          const Icon = step.icon;
                          const isActive = walkthroughStep === i;
                          return (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: i * 0.15 }}
                              onClick={() => {
                                setWalkthroughStep(i);
                                if (narrationEnabled) playTTS(step.desc);
                              }}
                              className={`p-4 rounded-xl border cursor-pointer transition-all ${isActive ? "border-accent bg-accent/5 shadow-lg" : "border-border/50 hover:border-accent/30"}`}
                            >
                              <div className="flex items-center gap-3 mb-2">
                                <div className={`p-2 rounded-lg ${isActive ? "bg-accent/20" : "bg-muted"}`}>
                                  <Icon className={`w-5 h-5 ${isActive ? "text-accent" : "text-muted-foreground"}`} />
                                </div>
                                <span className="text-xs font-semibold text-muted-foreground">Step {i + 1}</span>
                              </div>
                              <h4 className="font-semibold text-sm mb-1">{step.title}</h4>
                              <p className="text-xs text-muted-foreground">{step.desc}</p>
                            </motion.div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>

            {/* Visual Break — Team Image */}
            <div className="relative rounded-2xl overflow-hidden">
              <img src={engageTeamLeadership} alt="Leadership team engaged in productive discussion" className="w-full h-48 md:h-64 object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
              <div className="absolute bottom-4 left-6 right-6">
                <p className="text-white font-display font-bold text-lg">Develop Talent. Don't Replace It.</p>
                <p className="text-white/60 text-sm">The diagnostic reveals where the real gaps are — and they're usually in leadership, not the team.</p>
              </div>
            </div>

            {/* Key Concepts */}
            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { icon: Users, title: "Two-Tier Design", desc: "Measures both leadership and employee engagement to reveal the full picture." },
                { icon: Brain, title: "AMO Framework", desc: "Ability, Motivation, Opportunity — the three research-backed engagement drivers." },
                { icon: Shield, title: "Courage Dimension", desc: "Leadership courage is the most overlooked engagement driver. We measure it." },
              ].map((item, i) => (
                <Card key={i} className="text-center">
                  <CardContent className="p-6">
                    <item.icon className="w-8 h-8 text-accent mx-auto mb-3" />
                    <h3 className="font-display font-bold mb-1">{item.title}</h3>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Research Foundation */}
            <Card className="border-accent/20 overflow-hidden">
              <div className="grid md:grid-cols-5 gap-0">
                <div className="md:col-span-2">
                  <img src={engageResearchFoundation} alt="PhD research on employee engagement" className="w-full h-full object-cover min-h-[200px]" />
                </div>
                <CardContent className="md:col-span-3 p-6 flex flex-col justify-center">
                  <div className="flex items-center gap-2 mb-3">
                    <GraduationCap className="w-5 h-5 text-accent" />
                    <span className="text-xs font-semibold text-accent uppercase tracking-wider">Research Foundation</span>
                  </div>
                  <h3 className="font-display font-bold text-lg mb-2">Built on Peer-Reviewed PhD Research</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    This diagnostic system is grounded in Dr. Lyman Montgomery's doctoral dissertation:
                  </p>
                  <blockquote className="border-l-2 border-accent/40 pl-4 text-sm italic text-muted-foreground">
                    "An Examination of the Relationship Between HRM Bundles and Employee Engagement Among Hospitality Workers" <span className="not-italic font-semibold text-foreground">(2020)</span>
                  </blockquote>
                  <p className="text-xs text-muted-foreground mt-3">
                    The AMO framework and dual-tier approach are validated through quantitative research across multiple organizations.
                  </p>
                </CardContent>
              </div>
            </Card>
          </motion.div>
        )}

        {/* ═══════════ DIAGNOSTIC TAB ═══════════ */}
        {activeTab === "diagnostic" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            {/* Demo Mode Selector */}
            {demoMode && (
              <Card className="border-accent/20 bg-accent/5">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Eye className="w-5 h-5 text-accent" />
                    <span className="font-semibold text-sm">Demo Mode — Select an Organization</span>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {DEMO_ORGS.map((org, i) => (
                      <div
                        key={i}
                        onClick={() => setSelectedDemo(i)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all ${selectedDemo === i ? "border-accent bg-accent/10" : "border-border/50 hover:border-accent/30"}`}
                      >
                        <h4 className="font-semibold text-sm mb-1">{org.name}</h4>
                        <p className="text-xs text-muted-foreground">{org.desc}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button size="sm" onClick={() => setActiveTab("dashboard")}>
                      <BarChart3 className="w-4 h-4 mr-1" /> View Dashboard
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => { setDemoMode(false); resetDiagnostic(); }}>
                      <RotateCcw className="w-4 h-4 mr-1" /> Take Real Diagnostic
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Real Diagnostic */}
            {!demoMode && (
              <>
                {/* Progress */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  {["Leadership Engagement", "Employee Engagement", "Results"].map((step, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${diagnosticStep >= i ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}>
                        {diagnosticStep > i ? <CheckCircle className="w-4 h-4" /> : i + 1}
                      </div>
                      <span className={diagnosticStep === i ? "font-semibold text-foreground" : ""}>{step}</span>
                      {i < 2 && <ArrowRight className="w-4 h-4" />}
                    </div>
                  ))}
                </div>

                {diagnosticStep === 0 && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-display font-bold">Tier 1: Leadership Engagement</h2>
                    {renderQuestions("leader", LEADERSHIP_DIMENSIONS, leaderAnswers, leaderDimIdx)}
                    <div className="flex justify-between">
                      <Button variant="outline" disabled={leaderDimIdx === 0} onClick={() => setLeaderDimIdx(i => i - 1)}>
                        <ArrowLeft className="w-4 h-4 mr-1" /> Previous
                      </Button>
                      {leaderDimIdx < LEADERSHIP_DIMENSIONS.length - 1 ? (
                        <Button disabled={!canAdvanceLeaderDim} onClick={() => setLeaderDimIdx(i => i + 1)}>
                          Next <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                      ) : (
                        <Button disabled={!canAdvanceLeaderDim} onClick={() => { setDiagnosticStep(1); setEmpDimIdx(0); }}>
                          Continue to Employee Tier <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                      )}
                    </div>
                  </div>
                )}

                {diagnosticStep === 1 && (
                  <div className="space-y-6">
                    <h2 className="text-2xl font-display font-bold">Tier 2: Employee Engagement (AMO)</h2>
                    {renderQuestions("employee", EMPLOYEE_DIMENSIONS, empAnswers, empDimIdx)}
                    <div className="flex justify-between">
                      <Button variant="outline" onClick={() => empDimIdx === 0 ? setDiagnosticStep(0) : setEmpDimIdx(i => i - 1)}>
                        <ArrowLeft className="w-4 h-4 mr-1" /> Previous
                      </Button>
                      {empDimIdx < EMPLOYEE_DIMENSIONS.length - 1 ? (
                        <Button disabled={!canAdvanceEmpDim} onClick={() => setEmpDimIdx(i => i + 1)}>
                          Next <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                      ) : (
                        <Button disabled={!canAdvanceEmpDim} onClick={() => { setDiagnosticStep(2); setActiveTab("dashboard"); }}>
                          View Results <BarChart3 className="w-4 h-4 ml-1" />
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}

        {/* ═══════════ SCENARIOS TAB ═══════════ */}
        {activeTab === "scenarios" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <h2 className="text-2xl font-display font-bold">Scenario-Based Learning</h2>
            <p className="text-muted-foreground">Explore real-world engagement challenges and how the diagnostic identifies root causes.</p>
            {SCENARIOS.map((sc, i) => {
              const Icon = sc.icon;
              const isOpen = openScenario === i;
              return (
                <Card key={i} className={`transition-all ${isOpen ? "border-accent/30 shadow-lg" : "border-border/50"}`}>
                  <Collapsible open={isOpen} onOpenChange={() => setOpenScenario(isOpen ? null : i)}>
                    <CollapsibleTrigger className="w-full">
                      <CardHeader className="flex flex-row items-center gap-3">
                        <div className="p-2 rounded-lg bg-accent/10">
                          <Icon className="w-5 h-5 text-accent" />
                        </div>
                        <div className="text-left flex-1">
                          <p className="text-base font-semibold text-foreground">{sc.title}</p>
                        </div>
                        {isOpen ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
                      </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <CardContent className="pt-0 space-y-4">
                        <div>
                          <h4 className="text-sm font-semibold text-red-400 mb-1">The Problem</h4>
                          <p className="text-sm text-muted-foreground">{sc.problem}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-amber-400 mb-1">What the Diagnostic Reveals</h4>
                          <p className="text-sm text-muted-foreground">{sc.diagnosis}</p>
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-emerald-400 mb-1">Leadership Action & Outcome</h4>
                          <p className="text-sm text-muted-foreground">{sc.solution}</p>
                        </div>
                        {narrationEnabled && (
                          <Button size="sm" variant="outline" onClick={() => playTTS(`${sc.title}. ${sc.problem} ${sc.diagnosis} ${sc.solution}`)}>
                            {ttsLoading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Volume2 className="w-4 h-4 mr-1" />}
                            Listen
                          </Button>
                        )}
                      </CardContent>
                    </CollapsibleContent>
                  </Collapsible>
                </Card>
              );
            })}

            {/* Custom AI Scenario */}
            <CustomScenarioAccordion />
          </motion.div>
        )}

        {/* ═══════════ PITFALLS TAB ═══════════ */}
        {activeTab === "pitfalls" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <h2 className="text-2xl font-display font-bold">Common Leadership Pitfalls</h2>
            <p className="text-muted-foreground">Engagement mistakes that cost organizations their best people.</p>
            {PITFALLS.map((pit, i) => {
              const isOpen = openPitfall === i;
              return (
                <Card key={i} className={`transition-all ${isOpen ? "border-destructive/30 shadow-lg" : "border-border/50"}`}>
                  <Collapsible open={isOpen} onOpenChange={() => setOpenPitfall(isOpen ? null : i)}>
                    <CollapsibleTrigger className="w-full">
                      <CardHeader className="flex flex-row items-center gap-3">
                        <div className="p-2 rounded-lg bg-destructive/10">
                          <AlertTriangle className="w-5 h-5 text-destructive" />
                        </div>
                        <div className="text-left flex-1">
                          <CardTitle className="text-base">{pit.title}</CardTitle>
                        </div>
                        {isOpen ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
                      </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <CardContent className="pt-0 space-y-3">
                        <p className="text-sm text-muted-foreground">{pit.desc}</p>
                        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                          <h4 className="text-sm font-semibold text-emerald-400 mb-1">Improvement Recommendation</h4>
                          <p className="text-sm text-muted-foreground">{pit.fix}</p>
                        </div>
                        {narrationEnabled && (
                          <Button size="sm" variant="outline" onClick={() => playTTS(`${pit.title}. ${pit.desc} Recommendation: ${pit.fix}`)}>
                            {ttsLoading ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Volume2 className="w-4 h-4 mr-1" />}
                            Listen
                          </Button>
                        )}
                      </CardContent>
                    </CollapsibleContent>
                  </Collapsible>
                </Card>
              );
            })}
          </motion.div>
        )}

        {/* ═══════════ DASHBOARD TAB ═══════════ */}
        {activeTab === "dashboard" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            {!hasResults ? (
              <Card className="text-center p-12">
                <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-display font-bold mb-2">No Results Yet</h3>
                <p className="text-muted-foreground mb-4">Complete the diagnostic or enable Demo Mode to view the dashboard.</p>
                <div className="flex gap-3 justify-center">
                  <Button onClick={() => { setActiveTab("diagnostic"); setDemoMode(false); resetDiagnostic(); }}>Start Diagnostic</Button>
                  <Button variant="outline" onClick={() => { setDemoMode(true); }}>Enable Demo Mode</Button>
                </div>
              </Card>
            ) : (
              <>
                {demoMode && (
                  <div className="flex items-center gap-2 text-sm text-accent">
                    <Eye className="w-4 h-4" />
                    <span className="font-semibold">Demo Mode: {DEMO_ORGS[selectedDemo].name}</span>
                  </div>
                )}

                {/* Big Scores */}
                <div className="grid sm:grid-cols-3 gap-4">
                  <BigScore label="Leadership Engagement" score={scores.leadershipScore} subtitle="Ability × Motivation × Opportunity × Courage" />
                  <BigScore label="Employee Engagement" score={scores.employeeScore} subtitle="AMO Framework Score" />
                  <BigScore label="Leadership Impact Score" score={scores.impactScore} subtitle="Combined Leadership Effectiveness" />
                </div>

                {/* Dimension Breakdown */}
                <div className="grid sm:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2"><Shield className="w-5 h-5 text-accent" /> Leadership Dimensions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <ScoreBar label="Ability" score={scores.lDims.ability} icon={Brain} color="text-blue-400" />
                      <ScoreBar label="Motivation" score={scores.lDims.motivation} icon={Flame} color="text-orange-400" />
                      <ScoreBar label="Opportunity" score={scores.lDims.opportunity} icon={Target} color="text-emerald-400" />
                      <ScoreBar label="Courage" score={scores.lDims.courage} icon={Shield} color="text-purple-400" />
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2"><Users className="w-5 h-5 text-accent" /> Employee Dimensions (AMO)</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <ScoreBar label="Ability" score={scores.eDims.ability} icon={Brain} color="text-blue-400" />
                      <ScoreBar label="Motivation" score={scores.eDims.motivation} icon={Heart} color="text-rose-400" />
                      <ScoreBar label="Opportunity" score={scores.eDims.opportunity} icon={Lightbulb} color="text-amber-400" />
                    </CardContent>
                  </Card>
                </div>

                {/* Risk Alerts */}
                <div className="space-y-3">
                  <h3 className="text-lg font-display font-bold flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-destructive" /> Risk Indicators</h3>
                  <RiskAlert label="Employee Burnout" score={scores.eDims.motivation} />
                  <RiskAlert label="Retention" score={scores.eDims.opportunity} />
                  <RiskAlert label="Leadership Disengagement" score={scores.leadershipScore} />
                  {scores.eDims.motivation >= 40 && scores.eDims.opportunity >= 40 && scores.leadershipScore >= 40 && (
                    <p className="text-sm text-emerald-400 flex items-center gap-2"><CheckCircle className="w-4 h-4" /> No critical risk alerts detected.</p>
                  )}
                </div>

                {/* Recommendations */}
                <Recommendations leaderDims={scores.lDims} empDims={scores.eDims} />

                {/* AI Analysis */}
                <Card className="border-accent/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-accent" /> AI Engagement Analysis</CardTitle>
                    <CardDescription>Get a personalized analysis of your engagement data with specific action steps.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Button onClick={generateAnalysis} disabled={aiLoading}>
                      {aiLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
                      {aiAnalysis ? "Regenerate Analysis" : "Generate AI Analysis"}
                    </Button>
                    <AnimatePresence>
                      {aiAnalysis && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                          className="p-4 rounded-xl bg-muted/50 border border-border/50 prose prose-sm max-w-none text-foreground"
                        >
                          {aiAnalysis.split("\n").map((line, i) => (
                            <p key={i} className={line.startsWith("#") ? "font-bold text-accent" : "text-sm text-muted-foreground"}>
                              {line.replace(/^#+\s*/, "")}
                            </p>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                    {aiAnalysis && narrationEnabled && (
                      <Button size="sm" variant="outline" onClick={() => playTTS(aiAnalysis.slice(0, 4500))}>
                        {ttsPlaying ? <Pause className="w-4 h-4 mr-1" /> : <Volume2 className="w-4 h-4 mr-1" />}
                        {ttsPlaying ? "Pause" : "Listen to Analysis"}
                      </Button>
                    )}
                  </CardContent>
                </Card>

                {/* Trend Tracking CTA */}
                <Card className="bg-muted/30">
                  <CardContent className="p-6 text-center">
                    <TrendingUp className="w-8 h-8 text-accent mx-auto mb-3" />
                    <h3 className="font-display font-bold text-lg mb-1">Track Engagement Over Time</h3>
                    <p className="text-sm text-muted-foreground mb-3">Repeat this diagnostic every 30, 60, or 90 days to measure improvement and identify trends.</p>
                    <Button variant="outline" onClick={() => { resetDiagnostic(); setActiveTab("diagnostic"); setDemoMode(false); }}>
                      <RotateCcw className="w-4 h-4 mr-1" /> Retake Diagnostic
                    </Button>
                  </CardContent>
                </Card>
              </>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
