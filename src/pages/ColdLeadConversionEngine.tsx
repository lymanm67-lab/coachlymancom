import { Helmet } from "react-helmet-async";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import RRALayout from "@/components/rejection-advantage/RRALayout";
import { useRRAUser } from "@/hooks/useRejectionAdvantage";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Heart, Lightbulb, Megaphone, ArrowRight, ChevronDown, ChevronUp,
  Send, BarChart3, Target, Users, Shield, DollarSign, Search,
  MessageSquare, RefreshCw, CheckCircle2, Plus, Trash2
} from "lucide-react";
import { toast } from "sonner";

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } };
const stagger = { visible: { transition: { staggerChildren: 0.1 } } };

// ── Communication Categories ──
const COMM_TYPES = [
  {
    key: "nature",
    label: "Nature",
    icon: Heart,
    color: "from-emerald-500 to-teal-500",
    bg: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
    desc: "Builds human connection and trust without focusing on selling.",
    purpose: "Strengthen relationships and reduce resistance.",
    examples: [
      "Commenting on a prospect's work or achievements",
      "Sharing personal insights about leadership",
      "Offering encouragement or support",
    ],
  },
  {
    key: "value",
    label: "Value",
    icon: Lightbulb,
    color: "from-amber-500 to-yellow-500",
    bg: "bg-amber-500/10 border-amber-500/20 text-amber-400",
    desc: "Provides helpful insights, expertise, and educational content without selling.",
    purpose: "Build credibility and demonstrate expertise.",
    examples: [
      "Sharing leadership insights",
      "Providing helpful articles or frameworks",
      "Offering case studies or examples of solutions",
    ],
  },
  {
    key: "sales",
    label: "Sales",
    icon: Megaphone,
    color: "from-blue-500 to-indigo-500",
    bg: "bg-blue-500/10 border-blue-500/20 text-blue-400",
    desc: "Introduces the offer or service and invites the prospect to take action.",
    purpose: "Create awareness and move toward a decision.",
    examples: [
      "Introducing a leadership diagnostic tool",
      "Inviting a prospect to schedule a conversation",
      "Explaining how a program works",
    ],
  },
];

// ── 7 Touch Points ──
const TOUCH_POINTS = [
  {
    number: 1,
    title: "Introduction",
    type: "nature",
    scenario: "A leader sends an introduction or connects with a prospect online.",
    purpose: "Establish familiarity and begin building trust.",
    barrier: "Trust",
    barrierLetter: "T",
    insight: "The goal is connection, not selling.",
    sampleMessage: `"I love what you're doing with [their project] and the impact you're having on [their audience]. I took the time to make this [resource] for you — let me know how you like it, and we'll talk in the future."`,
  },
  {
    number: 2,
    title: "First Insight",
    type: "value",
    scenario: "The leader shares a helpful leadership insight or observation.",
    purpose: "Demonstrate expertise.",
    barrier: "Need",
    barrierLetter: "N",
    insight: "Education builds credibility.",
    sampleMessage: `"I came across something that reminded me of your work on [topic]. Here's a framework I've found helpful for leaders in similar positions…"`,
  },
  {
    number: 3,
    title: "Soft Offer",
    type: "sales",
    scenario: "The leader briefly introduces their service or solution.",
    purpose: "Create awareness.",
    barrier: "Cost / Need",
    barrierLetter: "C",
    insight: "The goal is awareness, not pressure.",
    sampleMessage: `"We've been helping leaders like you solve [specific problem]. If this is something on your radar, I'd love to share how it works — no pressure either way."`,
  },
  {
    number: 4,
    title: "Relationship Builder",
    type: "nature",
    scenario: "The leader shares a personal leadership observation or story.",
    purpose: "Strengthen the relationship.",
    barrier: "Trust",
    barrierLetter: "T",
    insight: "People work with leaders they trust.",
    sampleMessage: `"I was reflecting on a conversation we had, and it struck me how aligned our thinking is on [topic]. Thought you might enjoy this story…"`,
  },
  {
    number: 5,
    title: "Educational Proof",
    type: "value",
    scenario: "The leader shares a case study or example of results.",
    purpose: "Reduce uncertainty.",
    barrier: "Trust",
    barrierLetter: "T",
    insight: "Evidence builds confidence.",
    sampleMessage: `"I wanted to share a case study from a leader in a similar situation who achieved [result]. Thought it might resonate with the goals you mentioned."`,
  },
  {
    number: 6,
    title: "Direct Invitation",
    type: "sales",
    scenario: "The leader invites the prospect to explore the solution.",
    purpose: "Move toward commitment.",
    barrier: "Authority / Cost",
    barrierLetter: "A",
    insight: "The prospect now understands the value.",
    sampleMessage: `"Based on everything we've discussed, I think there's a real opportunity here. Would you be open to a quick conversation to explore how this could work for your team?"`,
  },
  {
    number: 7,
    title: "Follow Through",
    type: "nature",
    scenario: "The leader maintains the relationship even if the prospect has not yet committed.",
    purpose: "Keep the connection alive.",
    barrier: "Authority",
    barrierLetter: "A",
    insight: "Timing often determines decisions.",
    sampleMessage: `"Just wanted to check in — no agenda. I saw [something relevant] and thought of you. Wishing you a great week."`,
  },
];

// ── Scenario Simulations ──
const SIMULATIONS = [
  {
    scenario: "A prospect ignores your email after the first outreach.",
    options: [
      { label: "Send another sales pitch immediately", type: "sales", correct: false },
      { label: "Share a helpful insight or article related to their work", type: "value", correct: true },
      { label: "Wait 6 months and try again", type: "nature", correct: false },
    ],
    explanation: "After being ignored, the best response is Value communication — demonstrate expertise without pressure. This builds credibility for your next interaction.",
  },
  {
    scenario: "A prospect says, 'I don't think I need this right now.'",
    options: [
      { label: "Argue why they do need it", type: "sales", correct: false },
      { label: "Share a relevant case study showing unexpected results", type: "value", correct: true },
      { label: "Offer a discount to change their mind", type: "sales", correct: false },
    ],
    explanation: "This is a Need barrier (N in CAN'T). Value communication with social proof reduces uncertainty without creating pressure. Remember: NO = Negotiate Options.",
  },
  {
    scenario: "A prospect says, 'I need to think about it.'",
    options: [
      { label: "Follow up with a personal note about their recent achievement", type: "nature", correct: true },
      { label: "Send a detailed pricing breakdown", type: "sales", correct: false },
      { label: "Ask for a decision timeline", type: "sales", correct: false },
    ],
    explanation: "This typically reflects an Authority or Trust barrier. Nature communication keeps the relationship warm while they process. Trust the timing.",
  },
  {
    scenario: "A prospect questions the value of your program.",
    options: [
      { label: "Get defensive about your credentials", type: "sales", correct: false },
      { label: "Share measurable outcomes and a relevant case study", type: "value", correct: true },
      { label: "Offer a free trial to prove the value", type: "sales", correct: false },
    ],
    explanation: "This is a Cost/Need barrier. Value communication with evidence addresses the objection directly while maintaining your authority position.",
  },
];

const CANT_BARRIERS = [
  { letter: "C", word: "Cost", color: "text-red-400", desc: "The perceived cost is too high — money, time, risk, or comfort." },
  { letter: "A", word: "Authority", color: "text-amber-400", desc: "The person doesn't feel they have the power to say yes." },
  { letter: "N", word: "Need", color: "text-emerald-400", desc: "The person doesn't see the need for your solution." },
  { letter: "T", word: "Trust", color: "text-blue-400", desc: "The person doesn't yet trust you, the process, or themselves." },
];

const BARRIER_COLOR: Record<string, string> = {
  T: "border-blue-500/30 bg-blue-500/10",
  N: "border-emerald-500/30 bg-emerald-500/10",
  C: "border-red-500/30 bg-red-500/10",
  A: "border-amber-500/30 bg-amber-500/10",
};

const TYPE_BADGE: Record<string, string> = {
  nature: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  value: "bg-amber-500/15 text-amber-400 border-amber-500/20",
  sales: "bg-blue-500/15 text-blue-400 border-blue-500/20",
};

// ── Outreach Tracker Hook ──
function useOutreachLogs() {
  const { userId } = useRRAUser();
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ["outreach-logs", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("rejection_outreach_logs")
        .select("*")
        .eq("user_id", userId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const addLog = useMutation({
    mutationFn: async (entry: {
      prospect_name: string;
      touch_point_number: number;
      communication_type: string;
      message_sent?: string;
      prospect_response?: string;
      cant_barrier?: string;
      lesson_learned?: string;
      outcome?: string;
    }) => {
      const { error } = await supabase
        .from("rejection_outreach_logs")
        .insert({ ...entry, user_id: userId! });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["outreach-logs", userId] });
      toast.success("Outreach logged!");
    },
  });

  const deleteLog = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("rejection_outreach_logs")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["outreach-logs", userId] }),
  });

  return { logs: query.data ?? [], isLoading: query.isLoading, addLog, deleteLog };
}

// ── Main Page ──
export default function ColdLeadConversionEngine() {
  const { userId } = useRRAUser();
  const { logs, addLog, deleteLog } = useOutreachLogs();
  const [expandedTP, setExpandedTP] = useState<number | null>(null);
  const [simIndex, setSimIndex] = useState(0);
  const [simAnswer, setSimAnswer] = useState<number | null>(null);
  const [showLogForm, setShowLogForm] = useState(false);
  const [logForm, setLogForm] = useState({
    prospect_name: "",
    touch_point_number: 1,
    communication_type: "nature",
    message_sent: "",
    prospect_response: "",
    cant_barrier: "",
    lesson_learned: "",
    outcome: "no_response",
  });

  // Dashboard metrics
  const totalAttempts = logs.length;
  const typeDist = { nature: 0, value: 0, sales: 0 };
  const barrierDist: Record<string, number> = {};
  const responseDist = { no_response: 0, positive: 0, negative: 0, neutral: 0 };
  logs.forEach(l => {
    if (l.communication_type && typeDist[l.communication_type as keyof typeof typeDist] !== undefined) {
      typeDist[l.communication_type as keyof typeof typeDist]++;
    }
    if (l.cant_barrier) barrierDist[l.cant_barrier] = (barrierDist[l.cant_barrier] || 0) + 1;
    if (l.outcome && responseDist[l.outcome as keyof typeof responseDist] !== undefined) {
      responseDist[l.outcome as keyof typeof responseDist]++;
    }
  });

  const handleSubmitLog = () => {
    if (!logForm.prospect_name.trim()) {
      toast.error("Enter the prospect's name");
      return;
    }
    addLog.mutate(logForm);
    setLogForm({
      prospect_name: "",
      touch_point_number: 1,
      communication_type: "nature",
      message_sent: "",
      prospect_response: "",
      cant_barrier: "",
      lesson_learned: "",
      outcome: "no_response",
    });
    setShowLogForm(false);
  };

  const currentSim = SIMULATIONS[simIndex];

  return (
    <RRALayout>
      <Helmet>
        <title>Cold Lead Conversion Engine™ — Master the Rejection Cycle | Dr. Lyman Montgomery</title>
        <meta name="description" content="Master the 5-7 touch point rejection cycle to convert cold leads into clients. Learn Nature, Value, and Sales communication strategies using the CAN'T framework by Dr. Lyman Montgomery." />
        <link rel="canonical" href="https://coachlyman.com/rejection-advantage/cold-leads" />
        <meta property="og:title" content="Cold Lead Conversion Engine™ — Rejection Advantage" />
        <meta property="og:description" content="It takes 5–7 meaningful interactions to convert a cold lead. Learn to think during rejection, not just what to say." />
        <meta property="og:url" content="https://coachlyman.com/rejection-advantage/cold-leads" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Cold Lead Conversion Engine™ — Rejection Advantage" />
        <meta name="twitter:description" content="Master the 5-7 touch point rejection cycle. Train your communication strategy with the CAN'T framework." />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Course",
          "name": "Cold Lead Conversion Engine™",
          "description": "Master the 5-7 touch point rejection cycle to convert cold leads into clients through strategic Nature, Value, and Sales communication.",
          "provider": { "@type": "Organization", "name": "Dr. Lyman Montgomery", "url": "https://coachlyman.com" },
          "educationalLevel": "Professional",
          "about": ["Leadership", "Sales Communication", "Rejection Resilience", "Cold Lead Conversion"]
        })}</script>
      </Helmet>

      <motion.div initial="hidden" animate="visible" variants={stagger} className="space-y-12">
        {/* Hero */}
        <motion.section variants={fadeUp} className="text-center pt-4">
          <Badge className="bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-400 border-amber-500/20 mb-4">
            Rejection Cycle Training
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
            Cold Lead{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
              Conversion Engine
            </span>
          </h1>
          <p className="text-white/50 max-w-2xl mx-auto leading-relaxed">
            It takes 5–7 meaningful interactions to convert a cold lead. This engine teaches you
            <strong className="text-white/70"> how to think during rejection</strong>, not just what to say.
            Master the communication rhythm that transforms "no" into "not yet."
          </p>
          <p className="mt-3 text-amber-400/70 text-sm font-medium">
            Remember: <span className="text-amber-400">NO</span> = <span className="text-white/80">Negotiate Options</span>
          </p>
        </motion.section>

        {/* Communication Categories */}
        <motion.section variants={fadeUp}>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-amber-400" />
            Three Strategic Communication Types
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            {COMM_TYPES.map(ct => (
              <Card key={ct.key} className="bg-white/[0.03] border-white/5 hover:border-white/10 transition-colors">
                <CardContent className="p-5">
                  <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-medium mb-3 ${ct.bg}`}>
                    <ct.icon className="w-4 h-4" />
                    {ct.label} Communication
                  </div>
                  <p className="text-white/60 text-sm mb-3">{ct.desc}</p>
                  <p className="text-white/40 text-xs mb-2">
                    <strong className="text-white/60">Purpose:</strong> {ct.purpose}
                  </p>
                  <ul className="space-y-1">
                    {ct.examples.map((ex, i) => (
                      <li key={i} className="text-white/40 text-xs flex items-start gap-1.5">
                        <span className="text-white/20 mt-0.5">•</span> {ex}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.section>

        {/* Communication Rhythm */}
        <motion.section variants={fadeUp}>
          <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-amber-400" />
            Communication Rhythm Trainer
          </h2>
          <p className="text-white/50 text-sm mb-4">
            Rotate through this pattern to maintain momentum without pressuring prospects:
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {["Nature", "Value", "Sales", "Nature", "Value", "Sales", "Nature"].map((t, i) => {
              const color = t === "Nature" ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/20"
                : t === "Value" ? "bg-amber-500/15 text-amber-400 border-amber-500/20"
                : "bg-blue-500/15 text-blue-400 border-blue-500/20";
              return (
                <div key={i} className="flex items-center gap-2">
                  <Badge className={`${color} text-xs`}>{i + 1}. {t}</Badge>
                  {i < 6 && <ArrowRight className="w-3 h-3 text-white/20" />}
                </div>
              );
            })}
          </div>
          <p className="text-white/30 text-xs mt-3 italic">
            This pattern prevents prospects from feeling pressured while keeping the relationship moving forward.
          </p>
        </motion.section>

        {/* 7 Touch Points */}
        <motion.section variants={fadeUp}>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-amber-400" />
            The 7 Touch Points
          </h2>
          <div className="space-y-3">
            {TOUCH_POINTS.map(tp => {
              const expanded = expandedTP === tp.number;
              return (
                <Card key={tp.number} className={`bg-white/[0.03] border-white/5 transition-all cursor-pointer hover:border-white/10 ${expanded ? "border-amber-500/20" : ""}`}>
                  <CardContent className="p-0">
                    <button
                      onClick={() => setExpandedTP(expanded ? null : tp.number)}
                      className="w-full p-4 flex items-center gap-4 text-left"
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold shrink-0 ${BARRIER_COLOR[tp.barrierLetter] || "bg-white/5"}`}>
                        {tp.number}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm">{tp.title}</span>
                          <Badge className={`${TYPE_BADGE[tp.type]} text-[10px] border`}>
                            {tp.type}
                          </Badge>
                          <Badge variant="outline" className="text-[10px] text-white/30 border-white/10">
                            Barrier: {tp.barrier}
                          </Badge>
                        </div>
                        <p className="text-white/40 text-xs mt-0.5 truncate">{tp.scenario}</p>
                      </div>
                      {expanded ? <ChevronUp className="w-4 h-4 text-white/30 shrink-0" /> : <ChevronDown className="w-4 h-4 text-white/30 shrink-0" />}
                    </button>

                    <AnimatePresence>
                      {expanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 space-y-3 border-t border-white/5 pt-3">
                            <div className="grid sm:grid-cols-2 gap-3">
                              <div>
                                <p className="text-white/30 text-[10px] uppercase tracking-wider mb-1">Scenario</p>
                                <p className="text-white/60 text-sm">{tp.scenario}</p>
                              </div>
                              <div>
                                <p className="text-white/30 text-[10px] uppercase tracking-wider mb-1">Purpose</p>
                                <p className="text-white/60 text-sm">{tp.purpose}</p>
                              </div>
                            </div>
                            <div>
                              <p className="text-white/30 text-[10px] uppercase tracking-wider mb-1">CAN'T Barrier</p>
                              <p className="text-white/70 text-sm">
                                <span className="font-bold text-amber-400">{tp.barrierLetter}</span> — {tp.barrier}:
                                When someone says no here, it reflects this barrier rather than true rejection.
                              </p>
                            </div>
                            <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/10">
                              <p className="text-white/30 text-[10px] uppercase tracking-wider mb-1">Sample Message</p>
                              <p className="text-white/70 text-sm italic">{tp.sampleMessage}</p>
                            </div>
                            <div className="flex items-start gap-2 p-2 rounded-lg bg-white/[0.02]">
                              <Lightbulb className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                              <p className="text-amber-400/80 text-xs">{tp.insight}</p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </motion.section>

        {/* CAN'T Framework Quick Reference */}
        <motion.section variants={fadeUp}>
          <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
            <Shield className="w-5 h-5 text-amber-400" />
            CAN'T Objection Framework
          </h2>
          <p className="text-white/50 text-sm mb-4">
            When someone says <strong className="text-white/70">"no,"</strong> it often reflects one of these barriers — not true rejection.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {CANT_BARRIERS.map(b => (
              <Card key={b.letter} className="bg-white/[0.03] border-white/5">
                <CardContent className="p-4 text-center">
                  <div className={`text-3xl font-black mb-1 ${b.color}`}>{b.letter}</div>
                  <div className="text-sm font-semibold text-white/80 mb-1">{b.word}</div>
                  <p className="text-white/40 text-xs">{b.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.section>

        {/* Scenario Simulation */}
        <motion.section variants={fadeUp}>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-amber-400" />
            Scenario Simulation
          </h2>
          <Card className="bg-white/[0.03] border-white/5">
            <CardContent className="p-5">
              <p className="text-white/30 text-xs mb-1">Scenario {simIndex + 1} of {SIMULATIONS.length}</p>
              <p className="text-white/80 font-medium mb-4">{currentSim.scenario}</p>
              <p className="text-white/40 text-xs mb-3">Choose the most effective communication approach:</p>
              <div className="space-y-2 mb-4">
                {currentSim.options.map((opt, i) => {
                  const selected = simAnswer === i;
                  const revealed = simAnswer !== null;
                  const isCorrect = opt.correct;
                  return (
                    <button
                      key={i}
                      onClick={() => simAnswer === null && setSimAnswer(i)}
                      disabled={revealed}
                      className={`w-full text-left p-3 rounded-lg border text-sm transition-all ${
                        revealed && isCorrect
                          ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                          : revealed && selected && !isCorrect
                          ? "border-red-500/40 bg-red-500/10 text-red-300"
                          : selected
                          ? "border-amber-500/30 bg-amber-500/10 text-white/80"
                          : "border-white/5 bg-white/[0.02] text-white/60 hover:border-white/10"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{opt.label}</span>
                        <Badge className={`${TYPE_BADGE[opt.type]} text-[10px] border`}>{opt.type}</Badge>
                      </div>
                      {revealed && isCorrect && (
                        <div className="flex items-center gap-1 mt-1 text-emerald-400 text-xs">
                          <CheckCircle2 className="w-3 h-3" /> Best approach
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
              {simAnswer !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/10 mb-4"
                >
                  <p className="text-amber-400/80 text-sm">{currentSim.explanation}</p>
                </motion.div>
              )}
              <div className="flex gap-2">
                {simAnswer !== null && simIndex < SIMULATIONS.length - 1 && (
                  <Button
                    onClick={() => { setSimIndex(simIndex + 1); setSimAnswer(null); }}
                    className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0 text-sm"
                  >
                    Next Scenario <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                )}
                {simAnswer !== null && simIndex === SIMULATIONS.length - 1 && (
                  <Button
                    onClick={() => { setSimIndex(0); setSimAnswer(null); }}
                    variant="outline"
                    className="border-white/10 text-white/60 bg-transparent hover:bg-white/5 text-sm"
                  >
                    <RefreshCw className="w-4 h-4 mr-1" /> Restart Simulations
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.section>

        {/* Tabs: Tracker + Dashboard */}
        <motion.section variants={fadeUp}>
          <Tabs defaultValue="tracker" className="space-y-4">
            <TabsList className="bg-white/5 border border-white/5">
              <TabsTrigger value="tracker" className="data-[state=active]:bg-amber-500/15 data-[state=active]:text-amber-400 text-white/50">
                <Send className="w-4 h-4 mr-1" /> Outreach Tracker
              </TabsTrigger>
              <TabsTrigger value="dashboard" className="data-[state=active]:bg-amber-500/15 data-[state=active]:text-amber-400 text-white/50">
                <BarChart3 className="w-4 h-4 mr-1" /> Dashboard
              </TabsTrigger>
            </TabsList>

            {/* Outreach Tracker */}
            <TabsContent value="tracker">
              {!userId ? (
                <Card className="bg-white/[0.03] border-white/5">
                  <CardContent className="p-6 text-center">
                    <p className="text-white/50 text-sm mb-3">Sign in to track your outreach and see your conversion patterns.</p>
                    <Button variant="outline" className="border-white/10 text-white/60 bg-transparent hover:bg-white/5 text-sm" asChild>
                      <a href="/login">Sign In</a>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-semibold">Your Outreach Log</h3>
                    <Button
                      onClick={() => setShowLogForm(!showLogForm)}
                      size="sm"
                      className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0 text-sm"
                    >
                      <Plus className="w-4 h-4 mr-1" /> Log Outreach
                    </Button>
                  </div>

                  <AnimatePresence>
                    {showLogForm && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                      >
                        <Card className="bg-white/[0.03] border-white/5">
                          <CardContent className="p-4 space-y-3">
                            <div className="grid sm:grid-cols-2 gap-3">
                              <div>
                                <label className="text-white/40 text-xs block mb-1">Prospect Name *</label>
                                <Input
                                  value={logForm.prospect_name}
                                  onChange={e => setLogForm(p => ({ ...p, prospect_name: e.target.value }))}
                                  className="bg-white/5 border-white/10 text-white text-sm"
                                  placeholder="Jane Smith"
                                  maxLength={100}
                                />
                              </div>
                              <div>
                                <label className="text-white/40 text-xs block mb-1">Touch Point #</label>
                                <select
                                  value={logForm.touch_point_number}
                                  onChange={e => setLogForm(p => ({ ...p, touch_point_number: parseInt(e.target.value) }))}
                                  className="w-full h-10 rounded-md bg-white/5 border border-white/10 text-white text-sm px-3"
                                >
                                  {[1, 2, 3, 4, 5, 6, 7].map(n => (
                                    <option key={n} value={n} className="bg-[hsl(225,30%,12%)]">
                                      {n} — {TOUCH_POINTS[n - 1].title}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="text-white/40 text-xs block mb-1">Communication Type</label>
                                <select
                                  value={logForm.communication_type}
                                  onChange={e => setLogForm(p => ({ ...p, communication_type: e.target.value }))}
                                  className="w-full h-10 rounded-md bg-white/5 border border-white/10 text-white text-sm px-3"
                                >
                                  <option value="nature" className="bg-[hsl(225,30%,12%)]">Nature</option>
                                  <option value="value" className="bg-[hsl(225,30%,12%)]">Value</option>
                                  <option value="sales" className="bg-[hsl(225,30%,12%)]">Sales</option>
                                </select>
                              </div>
                              <div>
                                <label className="text-white/40 text-xs block mb-1">CAN'T Barrier</label>
                                <select
                                  value={logForm.cant_barrier}
                                  onChange={e => setLogForm(p => ({ ...p, cant_barrier: e.target.value }))}
                                  className="w-full h-10 rounded-md bg-white/5 border border-white/10 text-white text-sm px-3"
                                >
                                  <option value="" className="bg-[hsl(225,30%,12%)]">None identified</option>
                                  <option value="Cost" className="bg-[hsl(225,30%,12%)]">C — Cost</option>
                                  <option value="Authority" className="bg-[hsl(225,30%,12%)]">A — Authority</option>
                                  <option value="Need" className="bg-[hsl(225,30%,12%)]">N — Need</option>
                                  <option value="Trust" className="bg-[hsl(225,30%,12%)]">T — Trust</option>
                                </select>
                              </div>
                              <div>
                                <label className="text-white/40 text-xs block mb-1">Outcome</label>
                                <select
                                  value={logForm.outcome}
                                  onChange={e => setLogForm(p => ({ ...p, outcome: e.target.value }))}
                                  className="w-full h-10 rounded-md bg-white/5 border border-white/10 text-white text-sm px-3"
                                >
                                  <option value="no_response" className="bg-[hsl(225,30%,12%)]">No Response</option>
                                  <option value="positive" className="bg-[hsl(225,30%,12%)]">Positive</option>
                                  <option value="negative" className="bg-[hsl(225,30%,12%)]">Negative</option>
                                  <option value="neutral" className="bg-[hsl(225,30%,12%)]">Neutral</option>
                                </select>
                              </div>
                            </div>
                            <div>
                              <label className="text-white/40 text-xs block mb-1">Message Sent</label>
                              <Textarea
                                value={logForm.message_sent}
                                onChange={e => setLogForm(p => ({ ...p, message_sent: e.target.value }))}
                                className="bg-white/5 border-white/10 text-white text-sm min-h-[60px]"
                                placeholder="What did you say?"
                                maxLength={1000}
                              />
                            </div>
                            <div>
                              <label className="text-white/40 text-xs block mb-1">Prospect Response</label>
                              <Textarea
                                value={logForm.prospect_response}
                                onChange={e => setLogForm(p => ({ ...p, prospect_response: e.target.value }))}
                                className="bg-white/5 border-white/10 text-white text-sm min-h-[60px]"
                                placeholder="How did they respond?"
                                maxLength={1000}
                              />
                            </div>
                            <div>
                              <label className="text-white/40 text-xs block mb-1">Lesson Learned</label>
                              <Textarea
                                value={logForm.lesson_learned}
                                onChange={e => setLogForm(p => ({ ...p, lesson_learned: e.target.value }))}
                                className="bg-white/5 border-white/10 text-white text-sm min-h-[60px]"
                                placeholder="What did you learn from this interaction?"
                                maxLength={1000}
                              />
                            </div>
                            <div className="flex gap-2">
                              <Button
                                onClick={handleSubmitLog}
                                disabled={addLog.isPending}
                                className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0 text-sm"
                              >
                                {addLog.isPending ? "Saving…" : "Save Log"}
                              </Button>
                              <Button
                                onClick={() => setShowLogForm(false)}
                                variant="outline"
                                className="border-white/10 text-white/60 bg-transparent hover:bg-white/5 text-sm"
                              >
                                Cancel
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Log entries */}
                  {logs.length === 0 ? (
                    <Card className="bg-white/[0.03] border-white/5">
                      <CardContent className="p-6 text-center text-white/40 text-sm">
                        No outreach logged yet. Start tracking your cold lead interactions!
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="space-y-2">
                      {logs.slice(0, 20).map(log => (
                        <Card key={log.id} className="bg-white/[0.03] border-white/5">
                          <CardContent className="p-3 flex items-start gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-xs font-bold text-white/50 shrink-0">
                              #{log.touch_point_number}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-medium text-white/80">{log.prospect_name}</span>
                                <Badge className={`${TYPE_BADGE[log.communication_type] || "bg-white/5 text-white/40"} text-[10px] border`}>
                                  {log.communication_type}
                                </Badge>
                                {log.cant_barrier && (
                                  <Badge variant="outline" className="text-[10px] text-white/30 border-white/10">
                                    {log.cant_barrier}
                                  </Badge>
                                )}
                                <Badge variant="outline" className={`text-[10px] border ${
                                  log.outcome === "positive" ? "text-emerald-400 border-emerald-500/20"
                                  : log.outcome === "negative" ? "text-red-400 border-red-500/20"
                                  : "text-white/30 border-white/10"
                                }`}>
                                  {log.outcome}
                                </Badge>
                              </div>
                              {log.lesson_learned && (
                                <p className="text-white/40 text-xs mt-1 truncate">{log.lesson_learned}</p>
                              )}
                            </div>
                            <button
                              onClick={() => deleteLog.mutate(log.id)}
                              className="text-white/20 hover:text-red-400 transition-colors shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

            {/* Dashboard */}
            <TabsContent value="dashboard">
              {!userId ? (
                <Card className="bg-white/[0.03] border-white/5">
                  <CardContent className="p-6 text-center text-white/50 text-sm">
                    Sign in to see your conversion dashboard.
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {/* Metric cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <Card className="bg-white/[0.03] border-white/5">
                      <CardContent className="p-4 text-center">
                        <p className="text-2xl font-bold text-amber-400">{totalAttempts}</p>
                        <p className="text-white/40 text-xs">Total Outreach</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-white/[0.03] border-white/5">
                      <CardContent className="p-4 text-center">
                        <p className="text-2xl font-bold text-emerald-400">{responseDist.positive}</p>
                        <p className="text-white/40 text-xs">Positive Responses</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-white/[0.03] border-white/5">
                      <CardContent className="p-4 text-center">
                        <p className="text-2xl font-bold text-white/70">
                          {totalAttempts > 0 ? Math.round((responseDist.positive / totalAttempts) * 100) : 0}%
                        </p>
                        <p className="text-white/40 text-xs">Response Rate</p>
                      </CardContent>
                    </Card>
                    <Card className="bg-white/[0.03] border-white/5">
                      <CardContent className="p-4 text-center">
                        <p className="text-2xl font-bold text-blue-400">
                          {new Set(logs.map(l => l.prospect_name)).size}
                        </p>
                        <p className="text-white/40 text-xs">Unique Prospects</p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Communication Type Distribution */}
                  <Card className="bg-white/[0.03] border-white/5">
                    <CardContent className="p-4">
                      <p className="text-sm font-semibold mb-3">Communication Type Distribution</p>
                      <div className="space-y-2">
                        {(["nature", "value", "sales"] as const).map(t => {
                          const count = typeDist[t];
                          const pct = totalAttempts > 0 ? (count / totalAttempts) * 100 : 0;
                          const label = t.charAt(0).toUpperCase() + t.slice(1);
                          const color = t === "nature" ? "bg-emerald-500" : t === "value" ? "bg-amber-500" : "bg-blue-500";
                          return (
                            <div key={t} className="flex items-center gap-3">
                              <span className="text-white/50 text-xs w-14">{label}</span>
                              <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                                <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
                              </div>
                              <span className="text-white/40 text-xs w-8 text-right">{count}</span>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Common Barriers */}
                  {Object.keys(barrierDist).length > 0 && (
                    <Card className="bg-white/[0.03] border-white/5">
                      <CardContent className="p-4">
                        <p className="text-sm font-semibold mb-3">Common Objections Encountered</p>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(barrierDist)
                            .sort((a, b) => b[1] - a[1])
                            .map(([barrier, count]) => (
                              <Badge key={barrier} variant="outline" className="text-white/60 border-white/10 text-xs">
                                {barrier}: {count}
                              </Badge>
                            ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Learning Insight */}
                  <Card className="bg-amber-500/5 border-amber-500/10">
                    <CardContent className="p-4 flex items-start gap-3">
                      <Lightbulb className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-amber-400 mb-1">Learning Insight</p>
                        <p className="text-white/60 text-sm">
                          {totalAttempts === 0
                            ? "Start logging your outreach to discover your communication patterns and unlock personalized insights."
                            : typeDist.sales > typeDist.nature + typeDist.value
                            ? "Your outreach leans heavily toward Sales communication. Try adding more Nature and Value touches to build trust before asking for commitments."
                            : responseDist.no_response > totalAttempts * 0.5
                            ? "Over half your outreach gets no response. Consider leading with Nature communication — genuine compliments and observations open doors."
                            : "You're maintaining a healthy communication rhythm. Keep rotating between Nature, Value, and Sales to sustain momentum."
                          }
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </motion.section>
      </motion.div>
    </RRALayout>
  );
}
