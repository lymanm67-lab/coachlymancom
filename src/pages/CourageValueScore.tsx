import { Helmet } from "react-helmet-async";
import { useState, useMemo, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import RRALayout from "@/components/rejection-advantage/RRALayout";
import { ArrowRight, Target, Shield, Lightbulb, Flame, Clock, Dumbbell, Star, ChevronDown, ChevronUp, RotateCcw, Lock, Mail, CheckCircle, Volume2, Pause, Play, Loader2, Sparkles } from "lucide-react";
import CourageAIFollowup from "@/components/courage/CourageAIFollowup";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

/* ── Score interpretation bands ── */
const BANDS = [
  { min: 0, max: 1.5, label: "Low Value Score", color: "text-red-400", bg: "bg-red-500/15", ring: "ring-red-500/30", emoji: "🔴", desc: "Cost or effort far outweighs perceived benefit. This person is very unlikely to act.", insight: "At this level, the perceived sacrifice crushes any desire. The internal voice says: 'This isn't worth it.'" },
  { min: 1.5, max: 3.5, label: "Moderate Value Score", color: "text-amber-400", bg: "bg-amber-500/15", ring: "ring-amber-500/30", emoji: "🟡", desc: "Uncertainty dominates. The person needs more clarity, confidence, or proof.", insight: "They're on the fence. A small increase in trust or a reduction in friction could tip the scale." },
  { min: 3.5, max: 6, label: "High Value Score", color: "text-emerald-400", bg: "bg-emerald-500/15", ring: "ring-emerald-500/30", emoji: "🟢", desc: "Strong motivation. This person is likely to take action when presented with the opportunity.", insight: "Desire and confidence are winning. Remove one more barrier and they'll move forward." },
  { min: 6, max: 100, label: "Extreme Value Score", color: "text-cyan-400", bg: "bg-cyan-500/15", ring: "ring-cyan-500/30", emoji: "🔵", desc: "Extremely motivated. Almost nothing will stop this person from acting.", insight: "They see massive upside with minimal friction. This is a 'shut up and take my money' moment." },
];

/* ── CAN'T barrier mapping ── */
const CANT_BARRIERS = [
  { letter: "C", word: "Cost", trigger: "High time cost or effort scores", color: "from-red-500 to-orange-500", icon: Clock },
  { letter: "A", word: "Authority", trigger: "Low confidence + external decision limits", color: "from-amber-500 to-yellow-500", icon: Shield },
  { letter: "N", word: "Need", trigger: "Low desired results score", color: "from-emerald-500 to-teal-500", icon: Lightbulb },
  { letter: "T", word: "Trust", trigger: "Low likelihood of success score", color: "from-blue-500 to-indigo-500", icon: Target },
];

/* ── Scenario categories ── */
const CATEGORIES = ["All", "Personal", "Family", "Business"] as const;
type Category = typeof CATEGORIES[number];

/* ── Scenario presets with real-life examples ── */
const PRESETS = [
  { label: "Pitching a Client", category: "Business" as Category, desired: 8, likelihood: 6, time: 5, effort: 6,
    scenario: "You're presenting a $25K coaching package to a corporate VP. You've done your research but have no prior relationship. The meeting is in 48 hours and you need to nail the value proposition." },
  { label: "Starting a Business", category: "Business" as Category, desired: 9, likelihood: 5, time: 8, effort: 8,
    scenario: "You're leaving a stable six-figure job to launch your own consulting firm. Your savings cover 6 months of runway. Your spouse is supportive but nervous about the transition." },
  { label: "Proposing a Change", category: "Business" as Category, desired: 7, likelihood: 6, time: 4, effort: 5,
    scenario: "You want to restructure your department's workflow to eliminate redundant reporting. It'll save 10 hours per week, but your director has used this process for 15 years and sees it as 'their system.'" },
  { label: "Launching an Idea", category: "Business" as Category, desired: 9, likelihood: 5, time: 7, effort: 7,
    scenario: "You've developed a digital course based on your expertise. You have an audience of 2,000 email subscribers but have never sold anything online. The launch window is 3 weeks away." },
  { label: "Asking for a Promotion", category: "Business" as Category, desired: 8, likelihood: 5, time: 2, effort: 7,
    scenario: "You've exceeded your targets for 3 consecutive quarters, but a colleague with more seniority is also being considered. Your annual review is next week and you need to make a compelling case." },
  { label: "Difficult Conversation", category: "Personal" as Category, desired: 7, likelihood: 5, time: 3, effort: 8,
    scenario: "Your top-performing team member has been consistently late and it's affecting morale. You've avoided the conversation for weeks but other team members are starting to notice and resent it." },
  { label: "Setting Boundaries", category: "Personal" as Category, desired: 8, likelihood: 6, time: 2, effort: 9,
    scenario: "A close friend keeps asking you for favors that drain your time. You care about the friendship but feel resentful. You need to set a clear boundary without damaging the relationship." },
  { label: "Pursuing a Dream", category: "Personal" as Category, desired: 9, likelihood: 4, time: 8, effort: 7,
    scenario: "You've always wanted to write a book about your life experiences. You have the stories and the passion but zero publishing experience. Every week you say 'I'll start Monday' — and don't." },
  { label: "Confronting a Spouse", category: "Family" as Category, desired: 8, likelihood: 5, time: 3, effort: 9,
    scenario: "Your partner's spending habits are creating financial stress. You've hinted at it but never addressed it directly. The tension is growing and affecting your connection." },
  { label: "Parenting Decision", category: "Family" as Category, desired: 8, likelihood: 6, time: 6, effort: 7,
    scenario: "Your teenager wants to quit their extracurriculars to pursue a passion project you don't fully understand. You want to be supportive but fear they're making a short-sighted decision." },
  { label: "Family Reconciliation", category: "Family" as Category, desired: 9, likelihood: 3, time: 4, effort: 9,
    scenario: "You haven't spoken to a sibling in over 2 years after a heated disagreement. A family event is coming up and you're considering reaching out — but the pain is still fresh." },
];

function ScoreGauge({ score }: { score: number }) {
  const capped = Math.min(score, 10);
  const pct = (capped / 10) * 100;
  const band = BANDS.find(b => score >= b.min && score < b.max) || BANDS[BANDS.length - 1];

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-48 h-48">
        {/* Background ring */}
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(225,20%,15%)" strokeWidth="8" />
          <motion.circle
            cx="50" cy="50" r="42" fill="none"
            strokeWidth="8" strokeLinecap="round"
            className={band.color.replace("text-", "stroke-")}
            style={{ filter: "drop-shadow(0 0 8px currentColor)" }}
            strokeDasharray={`${pct * 2.64} 264`}
            initial={{ strokeDasharray: "0 264" }}
            animate={{ strokeDasharray: `${pct * 2.64} 264` }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            key={score.toFixed(1)}
            className={`text-4xl font-black ${band.color}`}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
          >
            {score.toFixed(1)}
          </motion.span>
          <span className="text-white/40 text-xs mt-1">out of 10</span>
        </div>
      </div>
      <motion.div
        key={band.label}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`px-4 py-2 rounded-xl ${band.bg} ring-1 ${band.ring}`}
      >
        <span className={`font-bold text-sm ${band.color}`}>{band.emoji} {band.label}</span>
      </motion.div>
    </div>
  );
}

function SliderInput({ label, prompt, value, onChange, icon: Icon, examples }: {
  label: string; prompt: string; value: number; onChange: (v: number) => void; icon: any; examples?: string[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-3 p-4 rounded-xl bg-white/[0.03] border border-white/5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-amber-400 flex-shrink-0" />
          <div>
            <div className="text-sm font-semibold text-white/90">{label}</div>
            <div className="text-xs text-white/40">{prompt}</div>
          </div>
        </div>
        <span className="text-2xl font-black text-amber-400 min-w-[2ch] text-right">{value}</span>
      </div>
      <Slider
        min={1} max={10} step={1}
        value={[value]}
        onValueChange={([v]) => onChange(v)}
        className="[&_[data-slot=track]]:bg-white/10 [&_[data-slot=range]]:bg-gradient-to-r [&_[data-slot=range]]:from-amber-500 [&_[data-slot=range]]:to-orange-500 [&_[data-slot=thumb]]:border-amber-500 [&_[data-slot=thumb]]:bg-[hsl(225,30%,10%)]"
      />
      <div className="flex justify-between text-[10px] text-white/25">
        <span>1 = Very Low</span><span>10 = Very High</span>
      </div>
      {examples && (
        <button onClick={() => setOpen(!open)} className="flex items-center gap-1 text-xs text-white/30 hover:text-white/50 transition-colors">
          {open ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          Examples
        </button>
      )}
      <AnimatePresence>
        {open && examples && (
          <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden space-y-1 pl-4">
            {examples.map((e, i) => <li key={i} className="text-xs text-white/30 list-disc">{e}</li>)}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

const OVERVIEW_SCRIPT = `Welcome to the Courage Value Score Calculator, a decision psychology tool from the Rejection Advantage framework. Here's how it works. Every decision you face, whether it's pitching a client, having a tough conversation, or launching a business, has four forces at play. First, Desired Results. How badly do you want the outcome? Second, Likelihood of Success. How confident are you it will work? Third, Time Cost. How much time will this require? And fourth, Effort and Sacrifice. How hard will it be emotionally, mentally, or financially? The formula is simple. Multiply Desired Results by Likelihood of Success, then divide by Time Cost times Effort. A high score means you're likely to act. A low score reveals hidden barriers. Let me walk you through a demo. Imagine you're pitching a 25 thousand dollar coaching package to a corporate VP. Your Desired Results are high, an 8 out of 10. Your Likelihood of Success is a 6, you've done your research. Time Cost is moderate at 5, and Effort is a 6. That gives you a Courage Value Score of 1.6, a moderate score. The tool then identifies your dominant barrier using the CAN'T model, Cost, Authority, Need, and Trust, and gives you a personalized playbook to break through. Try it now. Select a category, choose a scenario, and adjust the sliders to match your real situation.`;

const DEMO_WALKTHROUGH_STEPS = [
  { label: "Step 1: Choose a Category", desc: "Select Personal, Family, or Business to filter scenarios relevant to your situation.", highlight: "categories" },
  { label: "Step 2: Pick a Scenario", desc: "Click a preset like 'Pitching a Client' to auto-load realistic slider values, or create your own.", highlight: "presets" },
  { label: "Step 3: Adjust the Sliders", desc: "Fine-tune each of the four forces to match your specific situation. Watch the score update in real time.", highlight: "sliders" },
  { label: "Step 4: Read Your Score", desc: "Your Courage Value Score appears instantly with a color-coded band: Red (low), Yellow (moderate), Green (high), Blue (extreme).", highlight: "score" },
  { label: "Step 5: Identify Your Barrier", desc: "The CAN'T model reveals your dominant barrier — Cost, Authority, Need, or Trust — so you know exactly what to address.", highlight: "barrier" },
  { label: "Step 6: Save & Compare", desc: "Save multiple scenarios and compare scores side-by-side to prioritize which courageous action to take first.", highlight: "compare" },
];

export default function CourageValueScore() {
  const [desired, setDesired] = useState(5);
  const [likelihood, setLikelihood] = useState(5);
  const [timeCost, setTimeCost] = useState(5);
  const [effort, setEffort] = useState(5);
  const [showBarriers, setShowBarriers] = useState(false);
  const [savedScenarios, setSavedScenarios] = useState<{ label: string; score: number; d: number; l: number; t: number; e: number }[]>([]);
  const [expandedPreset, setExpandedPreset] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const [customMode, setCustomMode] = useState(false);
  const [customLabel, setCustomLabel] = useState("");
  const [customScenario, setCustomScenario] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);

  const generateCustomDescription = useCallback(async () => {
    if (!customLabel.trim()) {
      toast({ title: "Name your scenario first", description: "Enter a scenario name so the AI knows what to describe.", variant: "destructive" });
      return;
    }
    setAiGenerating(true);
    try {
      const categoryCtx = activeCategory !== "All" ? ` in the ${activeCategory} category` : "";
      const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/coach-chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: [{
            role: "user",
            content: `Generate a vivid, 2-3 sentence scenario description for the Courage Value Score Calculator. The scenario is called "${customLabel}"${categoryCtx}. Describe what's at stake, who's involved, and what's holding the person back. Be specific and emotionally resonant. Return ONLY the description text, no labels or prefixes.`
          }],
        }),
      });
      if (!resp.ok || !resp.body) throw new Error("Failed");
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let result = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let idx: number;
        while ((idx = buf.indexOf("\n")) !== -1) {
          let line = buf.slice(0, idx);
          buf = buf.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") break;
          try {
            const c = JSON.parse(json).choices?.[0]?.delta?.content;
            if (c) result += c;
          } catch { break; }
        }
      }
      setCustomScenario(result.trim());
    } catch {
      toast({ title: "AI generation failed", description: "Try again or write your own description.", variant: "destructive" });
    } finally {
      setAiGenerating(false);
    }
  }, [customLabel, activeCategory]);

  // AI score analysis state
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [aiAnalysisLoading, setAiAnalysisLoading] = useState(false);



  // Email gate state
  const [gateEmail, setGateEmail] = useState("");
  const [gateUnlocked, setGateUnlocked] = useState(() => localStorage.getItem("cvs_unlocked") === "true");
  const [gateSubmitting, setGateSubmitting] = useState(false);

  // Overview / TTS state
  const [showOverview, setShowOverview] = useState(false);
  const [ttsLoading, setTtsLoading] = useState(false);
  const [ttsPlaying, setTtsPlaying] = useState(false);
  const [activeDemoStep, setActiveDemoStep] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playOverviewTTS = useCallback(async () => {
    if (ttsPlaying && audioRef.current) {
      audioRef.current.pause();
      setTtsPlaying(false);
      return;
    }
    if (audioRef.current && audioRef.current.paused && audioRef.current.currentTime > 0) {
      audioRef.current.play();
      setTtsPlaying(true);
      return;
    }
    setTtsLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      };
      if (session?.access_token) {
        headers["Authorization"] = `Bearer ${session.access_token}`;
      } else {
        headers["Authorization"] = `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`;
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
        { method: "POST", headers, body: JSON.stringify({ text: OVERVIEW_SCRIPT }) }
      );
      if (!response.ok) throw new Error("TTS failed");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => setTtsPlaying(false);
      audio.play();
      setTtsPlaying(true);
    } catch (err) {
      console.error("TTS error:", err);
      toast({ title: "Audio unavailable", description: "Could not generate the walkthrough audio.", variant: "destructive" });
    }
    setTtsLoading(false);
  }, [ttsPlaying]);

  const runDemo = useCallback(() => {
    // Load the "Pitching a Client" demo preset
    const demo = PRESETS[0];
    setActiveCategory("Business");
    setActivePreset(demo.label);
    setDesired(demo.desired);
    setLikelihood(demo.likelihood);
    setTimeCost(demo.time);
    setEffort(demo.effort);
    setCustomMode(false);
    setActiveDemoStep(0);
  }, []);

  const score = useMemo(() => {
    const denom = timeCost * effort;
    if (denom === 0) return 0;
    return (desired * likelihood) / denom;
  }, [desired, likelihood, timeCost, effort]);

  const band = BANDS.find(b => score >= b.min && score < b.max) || BANDS[BANDS.length - 1];

  const generateAiAnalysis = useCallback(async () => {
    setAiAnalysisLoading(true);
    setAiAnalysis("");
    try {
      const scenarioCtx = activePreset || customLabel || "a general courage scenario";
      const categoryCtx = activeCategory !== "All" ? ` (${activeCategory} category)` : "";
      const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/coach-chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: [{
            role: "user",
            content: `Analyze this Courage Value Score result and give real-life action steps to improve it.

Scenario: "${scenarioCtx}"${categoryCtx}
Slider values: Desired Results=${desired}/10, Likelihood of Success=${likelihood}/10, Time Cost=${timeCost}/10, Effort & Sacrifice=${effort}/10
Formula: (Desired × Likelihood) ÷ (Time × Effort) = ${score.toFixed(2)}
Score band: ${band.label}

Provide:
1. A 1-2 sentence plain-English interpretation of what this score means for this specific scenario
2. Which slider is hurting the score the most and why
3. Three specific, actionable real-life steps to improve the score (be concrete, not generic)
4. A one-line motivational closing tied to Coach Lyman's framework

Keep it under 200 words. Be direct, warm, and coaching-oriented. No bullet symbols, use numbered lists.`
          }],
        }),
      });
      if (!resp.ok || !resp.body) throw new Error("Failed");
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let result = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let idx: number;
        while ((idx = buf.indexOf("\n")) !== -1) {
          let line = buf.slice(0, idx);
          buf = buf.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") break;
          try {
            const c = JSON.parse(json).choices?.[0]?.delta?.content;
            if (c) {
              result += c;
              setAiAnalysis(result);
            }
          } catch { break; }
        }
      }
    } catch {
      toast({ title: "Analysis failed", description: "Try again in a moment.", variant: "destructive" });
    } finally {
      setAiAnalysisLoading(false);
    }
  }, [activePreset, customLabel, activeCategory, desired, likelihood, timeCost, effort, score, band.label]);

  const dominantBarrier = useMemo(() => {
    if (desired <= 3) return CANT_BARRIERS[2]; // Need
    if (likelihood <= 3) return CANT_BARRIERS[3]; // Trust
    if (timeCost >= 8 || effort >= 8) return CANT_BARRIERS[0]; // Cost
    if (likelihood <= 5 && desired <= 5) return CANT_BARRIERS[1]; // Authority
    return null;
  }, [desired, likelihood, timeCost, effort]);

  const saveScenario = () => {
    const label = activePreset || customLabel || `Scenario ${savedScenarios.length + 1}`;
    setSavedScenarios(prev => [...prev, { label, score, d: desired, l: likelihood, t: timeCost, e: effort }]);
  };

  const loadPreset = (p: typeof PRESETS[0]) => {
    setDesired(p.desired);
    setLikelihood(p.likelihood);
    setTimeCost(p.time);
    setEffort(p.effort);
    setActivePreset(p.label);
    setCustomMode(false);
  };

  const togglePresetExpand = (label: string) => {
    setExpandedPreset(prev => prev === label ? null : label);
  };

  const reset = () => { setDesired(5); setLikelihood(5); setTimeCost(5); setEffort(5); setActivePreset(null); setCustomMode(false); };

  const handleGateSubmit = async () => {
    if (!gateEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gateEmail)) {
      toast({ title: "Enter a valid email", variant: "destructive" });
      return;
    }
    setGateSubmitting(true);
    try {
      await supabase.from("email_subscribers" as any).upsert(
        { email: gateEmail.trim().toLowerCase(), source: "courage-value-score" },
        { onConflict: "email" }
      );
      localStorage.setItem("cvs_unlocked", "true");
      setGateUnlocked(true);
      toast({ title: "Unlocked! 🔓", description: "Your full CAN'T barrier analysis is now available." });
    } catch {
      toast({ title: "Something went wrong", variant: "destructive" });
    }
    setGateSubmitting(false);
  };

  return (
    <RRALayout>
      <Helmet>
        <title>Courage Value Score Calculator — Rejection Advantage™</title>
        <meta name="description" content="Calculate your Courage Value Score. Understand why people say yes or no using decision psychology and the CAN'T rejection model." />
      </Helmet>

      <div className="space-y-10">
        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium">
            <Flame className="w-3 h-3" /> Decision Psychology Tool
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">
            Courage Value Score <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">Calculator</span>
          </h1>
          <p className="text-white/50 max-w-xl mx-auto text-sm">
            People rarely say no because they dislike you. They say no because the <strong className="text-white/70">Value Score in their mind is too low</strong>. Diagnose any decision in real time.
          </p>
          <div className="text-xs text-white/30 font-mono bg-white/[0.03] inline-block px-4 py-2 rounded-lg border border-white/5">
            Value = (Desired Results × Likelihood of Success) ÷ (Time Cost × Effort)
          </div>
        </motion.div>

        {/* ═══ OVERVIEW & TTS WALKTHROUGH ═══ */}
        <Card className="bg-white/[0.02] border-white/5 overflow-hidden">
          <CardContent className="p-0">
            <button
              onClick={() => setShowOverview(!showOverview)}
              className="w-full flex items-center justify-between p-5 hover:bg-white/[0.02] transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                  <Volume2 className="w-5 h-5 text-white" />
                </div>
                <div className="text-left">
                  <div className="text-sm font-bold text-white/90">How to Use This Calculator</div>
                  <div className="text-xs text-white/40">Overview, demo walkthrough & audio guide</div>
                </div>
              </div>
              {showOverview ? <ChevronUp className="w-5 h-5 text-white/30" /> : <ChevronDown className="w-5 h-5 text-white/30" />}
            </button>

            <AnimatePresence>
              {showOverview && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-5 pb-6 space-y-6 border-t border-white/5 pt-5">
                    {/* TTS Audio Player */}
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-amber-500/5 to-orange-500/5 border border-amber-500/10">
                      <Button
                        size="sm"
                        onClick={playOverviewTTS}
                        disabled={ttsLoading}
                        className="bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold shrink-0 h-10 w-10 p-0 rounded-full"
                      >
                        {ttsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : ttsPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                      </Button>
                      <div>
                        <div className="text-sm font-semibold text-white/80">
                          {ttsLoading ? "Generating audio walkthrough…" : ttsPlaying ? "Playing audio walkthrough…" : "Listen to the Audio Walkthrough"}
                        </div>
                        <div className="text-xs text-white/35">Dr. Lyman Montgomery guides you through the calculator step by step</div>
                      </div>
                    </div>

                    {/* Demo Steps */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-white/50 uppercase tracking-wider">Step-by-Step Guide</h4>
                        <Button size="sm" variant="outline" onClick={runDemo} className="border-amber-500/20 text-amber-400 bg-transparent hover:bg-amber-500/10 text-xs h-7 px-3">
                          <Play className="w-3 h-3 mr-1" /> Run Demo
                        </Button>
                      </div>
                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {DEMO_WALKTHROUGH_STEPS.map((step, i) => (
                          <motion.div
                            key={i}
                            className={`p-3 rounded-xl border transition-all cursor-pointer ${
                              activeDemoStep === i
                                ? "bg-amber-500/10 border-amber-500/20 ring-1 ring-amber-500/20"
                                : "bg-white/[0.02] border-white/5 hover:border-white/10"
                            }`}
                            onClick={() => setActiveDemoStep(activeDemoStep === i ? null : i)}
                            whileHover={{ scale: 1.01 }}
                          >
                            <div className="flex items-start gap-2">
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5 ${
                                activeDemoStep === i
                                  ? "bg-gradient-to-br from-amber-500 to-orange-600 text-white"
                                  : "bg-white/[0.06] text-white/40"
                              }`}>
                                {i + 1}
                              </div>
                              <div>
                                <div className="text-xs font-semibold text-white/80">{step.label.replace(/^Step \d+: /, "")}</div>
                                <div className="text-[11px] text-white/35 mt-0.5 leading-relaxed">{step.desc}</div>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>

                    {/* Demo Data Preview */}
                    <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-3">
                      <h4 className="text-xs font-bold text-white/50 uppercase tracking-wider">Demo: "Pitching a Client" Results</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="text-center p-2 rounded-lg bg-white/[0.03]">
                          <div className="text-[10px] text-white/30 mb-0.5">Desired Results</div>
                          <div className="text-lg font-black text-amber-400">8</div>
                        </div>
                        <div className="text-center p-2 rounded-lg bg-white/[0.03]">
                          <div className="text-[10px] text-white/30 mb-0.5">Likelihood</div>
                          <div className="text-lg font-black text-amber-400">6</div>
                        </div>
                        <div className="text-center p-2 rounded-lg bg-white/[0.03]">
                          <div className="text-[10px] text-white/30 mb-0.5">Time Cost</div>
                          <div className="text-lg font-black text-amber-400">5</div>
                        </div>
                        <div className="text-center p-2 rounded-lg bg-white/[0.03]">
                          <div className="text-[10px] text-white/30 mb-0.5">Effort</div>
                          <div className="text-lg font-black text-amber-400">6</div>
                        </div>
                      </div>
                      <div className="flex items-center justify-center gap-3 pt-2">
                        <div className="text-xs text-white/30 font-mono">(8 × 6) ÷ (5 × 6) = 1.6</div>
                        <div className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-400 text-xs font-bold">🟡 Moderate</div>
                      </div>
                      <p className="text-xs text-white/35 text-center">Uncertainty dominates. A small increase in trust or reduction in friction could tip the scale.</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* Preset scenarios with expandable real-life examples */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold text-white/30 uppercase tracking-wider">Quick Scenarios</h3>
          {/* Category tabs */}
          <div className="flex gap-1.5">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                  activeCategory === cat
                    ? "bg-white/10 border-white/20 text-white/80"
                    : "bg-transparent border-white/5 text-white/30 hover:text-white/50 hover:border-white/10"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {PRESETS.filter(p => activeCategory === "All" || p.category === activeCategory).map(p => (
                <button
                  key={p.label}
                  onClick={() => loadPreset(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    activePreset === p.label
                      ? "bg-amber-500/15 border-amber-500/30 text-amber-400"
                      : "bg-white/[0.04] border-white/5 text-white/50 hover:bg-amber-500/10 hover:text-amber-400 hover:border-amber-500/20"
                  }`}
                >
                  {p.label}
                </button>
              ))}
              <button
                onClick={() => { setCustomMode(true); setActivePreset(null); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all flex items-center gap-1 ${
                  customMode
                    ? "bg-amber-500/15 border-amber-500/30 text-amber-400"
                    : "bg-white/[0.04] border-white/5 text-white/40 hover:text-amber-400 hover:border-amber-500/20"
                }`}
              >
                + Custom
              </button>
              <button onClick={reset} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] border border-white/5 text-white/30 hover:text-white/60 transition-all flex items-center gap-1">
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* Expanded real-life scenario for active preset */}
            <AnimatePresence mode="wait">
              {activePreset && !customMode && (
                <motion.div
                  key={activePreset}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/10 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Real-Life Scenario</span>
                      <button onClick={() => togglePresetExpand(activePreset)} className="text-white/30 hover:text-white/50">
                        {expandedPreset === activePreset ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                    <AnimatePresence>
                      {expandedPreset === activePreset ? (
                        <motion.p
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="text-sm text-white/50 leading-relaxed overflow-hidden"
                        >
                          {PRESETS.find(p => p.label === activePreset)?.scenario}
                        </motion.p>
                      ) : (
                        <p className="text-sm text-white/50 line-clamp-1">
                          {PRESETS.find(p => p.label === activePreset)?.scenario}
                        </p>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Custom scenario input */}
            <AnimatePresence>
              {customMode && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-3">
                    <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Your Custom Scenario</span>
                    <Input
                      placeholder="Name your scenario (e.g., 'Hiring a new VP')"
                      value={customLabel}
                      onChange={e => setCustomLabel(e.target.value)}
                      className="bg-white/[0.05] border-white/10 text-white placeholder:text-white/25 text-sm h-9"
                    />
                    <div className="relative">
                      <textarea
                        placeholder="Describe the real-life situation — what's at stake, who's involved, what's holding you back…"
                        value={customScenario}
                        onChange={e => setCustomScenario(e.target.value)}
                        rows={3}
                        className="w-full rounded-lg bg-white/[0.05] border border-white/10 text-white placeholder:text-white/25 text-sm p-3 resize-none focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={generateCustomDescription}
                      disabled={aiGenerating || !customLabel.trim()}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold hover:from-amber-500/30 hover:to-orange-500/30 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {aiGenerating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                      {aiGenerating ? "Generating…" : "AI Generate Description"}
                    </button>
                    <p className="text-[10px] text-white/25">Name your scenario, then click AI Generate or write your own. Adjust the sliders below to match.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Calculator grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Left: Sliders */}
          <div className="space-y-4">
            <SliderInput
              label="Desired Results" prompt="How strongly do you want the outcome?"
              value={desired} onChange={setDesired} icon={Star}
              examples={
                activeCategory === "Family" ? ["Restore a broken relationship", "Create peace at home", "Model courage for your children", "Strengthen your marriage"]
                : activeCategory === "Personal" ? ["Gain confidence", "Overcome a fear", "Set healthy boundaries", "Pursue a lifelong dream"]
                : activeCategory === "Business" ? ["Increase revenue", "Close a major deal", "Build a team", "Launch a new offer"]
                : ["Increase income", "Strengthen relationships", "Grow confidence", "Build something meaningful"]
              }
            />
            <SliderInput
              label="Likelihood of Success" prompt="How confident are you that this will work?"
              value={likelihood} onChange={setLikelihood} icon={Target}
              examples={
                activeCategory === "Family" ? ["Past attempts at reconciliation", "Willingness of both parties", "Emotional readiness", "Support from a counselor"]
                : activeCategory === "Personal" ? ["Self-belief level", "Support system in place", "Past wins in similar areas", "Access to mentorship"]
                : activeCategory === "Business" ? ["Market validation", "Client trust or case studies", "Clear implementation plan", "Industry experience"]
                : ["Trust in the process", "Evidence it works", "Confidence in yourself", "Clarity on next steps"]
              }
            />
            <SliderInput
              label="Time Cost" prompt="How much time will this require?"
              value={timeCost} onChange={setTimeCost} icon={Clock}
              examples={
                activeCategory === "Family" ? ["Emotional processing time", "Time away from routine", "Therapy or counseling sessions", "Rebuilding trust over months"]
                : activeCategory === "Personal" ? ["Daily practice commitment", "Learning curve duration", "Time away from comfort zone", "Journaling and reflection"]
                : activeCategory === "Business" ? ["Research and preparation", "Implementation timeline", "Opportunity cost of focus", "Sales cycle length"]
                : ["Learning time", "Implementation time", "Opportunity cost", "Recovery time"]
              }
            />
            <SliderInput
              label="Effort & Sacrifice" prompt="How difficult will this be emotionally, mentally, or physically?"
              value={effort} onChange={setEffort} icon={Dumbbell}
              examples={
                activeCategory === "Family" ? ["Swallowing pride", "Vulnerability with loved ones", "Changing deeply rooted patterns", "Emotional exhaustion"]
                : activeCategory === "Personal" ? ["Facing rejection", "Breaking old habits", "Sitting with discomfort", "Asking for help"]
                : activeCategory === "Business" ? ["Cold outreach anxiety", "Financial risk", "Public failure possibility", "Managing team resistance"]
                : ["Emotional discomfort", "Changing habits", "Facing rejection", "Taking risks"]
              }
            />
          </div>

          {/* Right: Score display */}
          <div className="flex flex-col items-center gap-6">
            <Card className="w-full bg-white/[0.02] border-white/5">
              <CardContent className="pt-8 pb-6 flex flex-col items-center">
                <ScoreGauge score={score} />
                <p className="text-center text-sm text-white/50 mt-4 max-w-xs">{band.desc}</p>
                <p className="text-center text-xs text-white/30 mt-2 italic max-w-xs">{band.insight}</p>
              </CardContent>
            </Card>

            {/* AI Results Analysis */}
            <div className="w-full space-y-2">
              <button
                type="button"
                onClick={generateAiAnalysis}
                disabled={aiAnalysisLoading}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500/15 to-orange-500/15 border border-amber-500/20 text-amber-300 text-sm font-semibold hover:from-amber-500/25 hover:to-orange-500/25 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {aiAnalysisLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {aiAnalysisLoading ? "Analyzing…" : "AI Score Analysis & Action Steps"}
              </button>
              <AnimatePresence>
                {aiAnalysis && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 space-y-2">
                      <div className="flex items-center gap-2 mb-1">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">AI Coach Insight</span>
                      </div>
                      <p className="text-sm text-white/70 leading-relaxed whitespace-pre-line">{aiAnalysis}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dominant barrier - teaser or full */}
            <AnimatePresence mode="wait">
              {dominantBarrier && (
                <motion.div
                  key={dominantBarrier.letter}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="w-full p-4 rounded-xl bg-white/[0.03] border border-white/5 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${dominantBarrier.color} flex items-center justify-center text-white font-black text-sm`}>
                      {dominantBarrier.letter}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white/80">Primary Barrier: {dominantBarrier.word}</div>
                      {gateUnlocked ? (
                        <div className="text-xs text-white/40">{dominantBarrier.trigger}</div>
                      ) : (
                        <div className="text-xs text-white/30 italic flex items-center gap-1"><Lock className="w-3 h-3" /> Unlock full analysis below</div>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Save & Compare */}
            <Button onClick={saveScenario} variant="outline" size="sm" className="border-white/10 text-white/60 bg-transparent hover:bg-white/5">
              Save & Compare Scenario
            </Button>
          </div>
        </div>

        {/* ═══ EMAIL GATE ═══ */}
        {!gateUnlocked ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <div className="relative">
              <div className="blur-sm pointer-events-none select-none opacity-40 space-y-4">
                <div className="grid sm:grid-cols-2 gap-3">
                  {CANT_BARRIERS.map(b => (
                    <div key={b.letter} className="p-4 rounded-xl bg-white/[0.03] border border-white/5 h-24" />
                  ))}
                </div>
                <div className="h-32 rounded-xl bg-white/[0.03] border border-white/5" />
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Card className="bg-[hsl(225,30%,8%)]/95 backdrop-blur-xl border-amber-500/20 max-w-md w-full mx-4">
                  <CardContent className="py-8 space-y-5 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center mx-auto">
                      <Lock className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white/90">Unlock Your Full CAN'T Analysis</h3>
                      <p className="text-sm text-white/50 mt-2">Get your personalized barrier breakdown, recovery playbook, and leadership insights — free.</p>
                    </div>
                    <div className="flex gap-2 max-w-sm mx-auto">
                      <Input
                        type="email"
                        placeholder="your@email.com"
                        value={gateEmail}
                        onChange={e => setGateEmail(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && handleGateSubmit()}
                        className="bg-white/[0.05] border-white/10 text-white placeholder:text-white/25"
                      />
                      <Button
                        onClick={handleGateSubmit}
                        disabled={gateSubmitting}
                        className="bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold shrink-0"
                      >
                        {gateSubmitting ? "…" : <><Mail className="w-4 h-4 mr-1" /> Unlock</>}
                      </Button>
                    </div>
                    <p className="text-[10px] text-white/20">No spam. Unsubscribe anytime.</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            <div className="flex items-center justify-center gap-2 text-xs text-emerald-400">
              <CheckCircle className="w-4 h-4" /> Full analysis unlocked
            </div>

            {savedScenarios.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white/60">Scenario Comparison</h3>
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {savedScenarios.map((s, i) => {
                    const b = BANDS.find(bn => s.score >= bn.min && s.score < bn.max) || BANDS[BANDS.length - 1];
                    return (
                      <div key={i} className={`p-3 rounded-xl ${b.bg} ring-1 ${b.ring} space-y-1`}>
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-semibold text-white/70">{s.label}</span>
                          <span className={`text-lg font-black ${b.color}`}>{s.score.toFixed(1)}</span>
                        </div>
                        <div className="text-[10px] text-white/30">D:{s.d} L:{s.l} T:{s.t} E:{s.e}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-4">
              <button onClick={() => setShowBarriers(!showBarriers)} className="flex items-center gap-2 text-sm font-bold text-white/60 hover:text-white/80 transition-colors">
                {showBarriers ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                Understanding Rejection Through CAN'T
              </button>
              <AnimatePresence>
                {showBarriers && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden grid sm:grid-cols-2 gap-3">
                    {CANT_BARRIERS.map(b => (
                      <div key={b.letter} className="p-4 rounded-xl bg-white/[0.03] border border-white/5 space-y-2">
                        <div className="flex items-center gap-2">
                          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${b.color} flex items-center justify-center text-white font-black text-sm`}>{b.letter}</div>
                          <span className="font-bold text-white/80 text-sm">{b.word}</span>
                        </div>
                        <p className="text-xs text-white/40">{b.trigger}</p>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* AI Follow-up Coaching */}
            <CourageAIFollowup
              scores={{ desired, likelihood, time: timeCost, effort }}
              overallScore={score}
              bandLabel={band.label}
              barriers={CANT_BARRIERS.map(b => ({ letter: b.letter, triggered: dominantBarrier?.letter === b.letter }))}
            />

            <Card className="bg-gradient-to-br from-amber-500/5 to-orange-500/5 border-amber-500/10">
              <CardContent className="py-6 space-y-4">
                <h3 className="text-lg font-bold text-white/90 text-center">The Leadership Principle</h3>
                <p className="text-sm text-white/60 text-center max-w-lg mx-auto">
                  <strong className="text-amber-400">People act when the perceived value is higher than the perceived cost.</strong>{" "}
                  When leaders increase value, rejection decreases.
                </p>
                <div className="grid sm:grid-cols-2 gap-3 max-w-lg mx-auto">
                  <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5 text-center">
                    <div className="text-xs text-white/40 mb-1">Great leaders increase</div>
                    <div className="text-sm font-bold text-emerald-400">✦ Desired Results</div>
                    <div className="text-sm font-bold text-emerald-400">✦ Likelihood of Success</div>
                  </div>
                  <div className="p-3 rounded-lg bg-white/[0.03] border border-white/5 text-center">
                    <div className="text-xs text-white/40 mb-1">Great leaders reduce</div>
                    <div className="text-sm font-bold text-rose-400">✦ Time Cost</div>
                    <div className="text-sm font-bold text-rose-400">✦ Effort & Friction</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* CTA */}
        <div className="text-center space-y-3">
          <p className="text-xs text-white/30">From <span className="text-red-400 font-bold">I CAN'T</span> → To <span className="text-amber-400 font-bold">I WILL</span></p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/rejection-advantage/assessment">
              <Button className="bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold shadow-lg shadow-amber-500/20 hover:shadow-amber-500/30">
                Take the Rejection Assessment <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
            <Link to="/rejection-advantage/scenarios">
              <Button variant="outline" className="border-white/10 text-white/60 bg-transparent hover:bg-white/5">
                Explore CANT Scenarios
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </RRALayout>
  );
}
