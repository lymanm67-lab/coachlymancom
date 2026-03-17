import { Helmet } from "react-helmet-async";
import { useState, useCallback } from "react";
import RRALayout from "@/components/rejection-advantage/RRALayout";
import { useRRAUser } from "@/hooks/useRejectionAdvantage";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Swords, ArrowRight, RotateCcw, Loader2, Phone, MessageCircle, UserX, Briefcase, Heart, Users, CheckCircle2, XCircle, AlertTriangle, Share2 } from "lucide-react";
import { toast } from "sonner";
import RejectionScenarioBuilder from "@/components/rejection/RejectionScenarioBuilder";

interface Scenario {
  id: string;
  title: string;
  domain: "work" | "personal" | "family";
  icon: any;
  setup: string;
  context: string;
  choices: { text: string; type: "fight" | "flight" | "reframe" }[];
  idealResponse: string;
}

const SCENARIOS: Scenario[] = [
  {
    id: "ignored-call",
    title: "The Ignored Follow-Up",
    domain: "work",
    icon: Phone,
    setup: "You pitched a potential $50K client last week. They seemed excited. You've called twice and emailed once. Silence.",
    context: "It's Friday afternoon. You check your phone again — nothing. Your calendar shows another prospect meeting in 30 minutes.",
    choices: [
      { text: "Send a passive-aggressive email: 'Just wanted to make sure my messages are getting through…'", type: "fight" },
      { text: "Delete their contact and tell yourself they weren't worth it anyway", type: "flight" },
      { text: "Send a value-add email with a relevant insight, no mention of the silence, and set a 2-week follow-up reminder", type: "reframe" },
    ],
    idealResponse: "The reframe separates the silence from your self-worth. Silence usually means 'not now,' not 'never.' By leading with value, you stay top-of-mind without desperation.",
  },
  {
    id: "negative-dm",
    title: "The Public Takedown",
    domain: "personal",
    icon: MessageCircle,
    setup: "You posted a video sharing your coaching philosophy. Someone with 15K followers replies: 'This is the most generic advice I've ever heard. You're just repeating what everyone else says.'",
    context: "The comment has 47 likes. Your notifications are blowing up. Some people are agreeing, others defending you.",
    choices: [
      { text: "Fire back: 'Says the person who's never built anything. Show me YOUR results.'", type: "fight" },
      { text: "Delete the post and avoid posting for the next two weeks", type: "flight" },
      { text: "Reply: 'I appreciate the feedback. What specifically would you add? Always looking to level up.' Then move on.", type: "reframe" },
    ],
    idealResponse: "The reframe transforms an attack into an invitation. It demonstrates security — you don't need to win the argument to keep your identity intact. Most critics expect defensiveness; curiosity disarms them.",
  },
  {
    id: "lost-client",
    title: "The Client Goodbye",
    domain: "work",
    icon: UserX,
    setup: "Your longest-running coaching client (18 months) just told you they're moving to a different coach. They said: 'I just need a fresh perspective.'",
    context: "This client was responsible for 30% of your monthly revenue. You thought the relationship was strong.",
    choices: [
      { text: "Ask what the other coach offers that you don't, and try to match it", type: "fight" },
      { text: "Say 'I understand' but spiral internally, questioning your entire business model", type: "flight" },
      { text: "Celebrate their growth, ask for a testimonial, and use the freed capacity to pursue a higher-ticket client", type: "reframe" },
    ],
    idealResponse: "The reframe honors the relationship without clinging. A client outgrowing you is actually proof your coaching worked. Freed capacity is an opportunity, not a loss.",
  },
  {
    id: "family-dismiss",
    title: "The Family Dismissal",
    domain: "family",
    icon: Users,
    setup: "At Thanksgiving dinner, your uncle says: 'So when are you getting a real job? This coaching thing is just a phase, right?' The whole table goes quiet.",
    context: "Your parents look uncomfortable. Your cousin smirks. Your partner squeezes your hand under the table.",
    choices: [
      { text: "Launch into a 10-minute defense of your business model, revenue numbers, and client results", type: "fight" },
      { text: "Laugh it off, change the subject, and feel resentment for the rest of the evening", type: "flight" },
      { text: "Smile and say: 'I love what I do, and my clients' lives are changing. Pass the sweet potatoes?' Then redirect the energy.", type: "reframe" },
    ],
    idealResponse: "The reframe affirms your identity without making it a debate. Family dinners aren't board presentations — you don't owe anyone a pitch deck for your life choices.",
  },
  {
    id: "rejected-proposal",
    title: "The Proposal Rejection",
    domain: "work",
    icon: Briefcase,
    setup: "You spent 40 hours crafting a comprehensive proposal for a corporate training contract. The response: 'We've decided to go in a different direction. Thanks for your time.'",
    context: "No feedback. No explanation. Just a one-paragraph email after weeks of back-and-forth meetings.",
    choices: [
      { text: "Reply demanding to know what went wrong and who they chose instead", type: "fight" },
      { text: "Stop responding to corporate inquiries and stick to 1-on-1 clients only", type: "flight" },
      { text: "Reply graciously, ask if they'd share any feedback for improvement, then immediately repurpose the proposal for three similar prospects", type: "reframe" },
    ],
    idealResponse: "The reframe recycles your investment instead of burying it. 40 hours of work doesn't disappear with one 'no' — that proposal is now a template that accelerates your next three pitches.",
  },
  {
    id: "partner-shutdown",
    title: "The Emotional Shutdown",
    domain: "family",
    icon: Heart,
    setup: "You try to share a vulnerable moment with your partner about feeling overwhelmed. They respond: 'You always do this. Can we just have one normal evening?'",
    context: "You were trying to be open. Now you feel punished for vulnerability.",
    choices: [
      { text: "Say 'Fine, I'll never share anything with you again' and go to another room", type: "fight" },
      { text: "Apologize, stuff the feelings down, and pretend everything is fine", type: "flight" },
      { text: "Pause. Say 'I hear that you want a lighter evening. Can we find a time tomorrow to talk about this? It matters to me.'", type: "reframe" },
    ],
    idealResponse: "The reframe validates both needs without surrendering yours. Timing matters in vulnerability — but the need itself isn't wrong. Scheduling the conversation protects the relationship AND your emotional honesty.",
  },
];

const POINTS: Record<string, number> = { reframe: 15, fight: 3, flight: 3 };

export default function RejectionSimulator() {
  const { userId } = useRRAUser();
  const [activeScenario, setActiveScenario] = useState<Scenario | null>(null);
  const [phase, setPhase] = useState<"choose" | "selected" | "result" | "ai-scoring">("choose");
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [aiScore, setAiScore] = useState<any>(null);
  const [freeResponse, setFreeResponse] = useState("");
  const [showFreeResponse, setShowFreeResponse] = useState(false);
  const [completedScenarios, setCompletedScenarios] = useState<Set<string>>(new Set());

  const startScenario = (scenario: Scenario) => {
    setActiveScenario(scenario);
    setPhase("selected");
    setSelectedChoice(null);
    setAiScore(null);
    setFreeResponse("");
    setShowFreeResponse(false);
  };

  const persistResult = useCallback(async (scenario: Scenario, choiceIndex: number | null, choiceType: string, freeResp: string | null, analysis: any) => {
    if (!userId) return;
    const points = POINTS[choiceType] ?? 3;
    try {
      await supabase.from("simulator_results").insert({
        user_id: userId,
        scenario_id: scenario.id,
        domain: scenario.domain,
        choice_index: choiceIndex,
        choice_type: choiceType,
        free_response: freeResp,
        ai_analysis: analysis,
        courage_points: points,
      });
      // Update courage profile
      await supabase.from("courage_profiles").update({
        courage_index: (await supabase.from("courage_profiles").select("courage_index").eq("user_id", userId).single()).data?.courage_index + points,
        updated_at: new Date().toISOString(),
      }).eq("user_id", userId);
    } catch (e) {
      console.error("Failed to persist simulator result:", e);
    }
  }, [userId]);

  const handleChoice = async (index: number) => {
    if (!activeScenario) return;
    setSelectedChoice(index);
    const choice = activeScenario.choices[index];
    setPhase("result");
    setCompletedScenarios(prev => new Set(prev).add(activeScenario.id));

    const pts = POINTS[choice.type] ?? 3;
    if (choice.type === "reframe") {
      toast.success(`+${pts} Courage Points! You chose the reframe.`);
    } else {
      toast(`+${pts} points — now see the I WILL reframe below.`);
    }
    persistResult(activeScenario, index, choice.type, null, null);
  };

  const handleFreeResponse = async () => {
    if (!freeResponse.trim() || !activeScenario) return;
    setPhase("ai-scoring");

    let analysis = null;
    try {
      const { data, error } = await supabase.functions.invoke("rejection-reframe", {
        body: {
          situation: activeScenario.setup + " " + activeScenario.context,
          interpretation: freeResponse,
          emotion: "",
          truth: "",
          action_taken: freeResponse,
          domain: activeScenario.domain,
        },
      });
      if (!error && data && !data.error) {
        setAiScore(data);
        analysis = data;
      }
    } catch (e) {
      console.error(e);
    }
    setPhase("result");
    setCompletedScenarios(prev => new Set(prev).add(activeScenario.id));
    persistResult(activeScenario, null, "free_response", freeResponse, analysis);
    toast.success("+10 Courage Points for writing your own response!");
  };

  const reset = () => {
    setActiveScenario(null);
    setPhase("choose");
    setSelectedChoice(null);
    setAiScore(null);
    setFreeResponse("");
    setShowFreeResponse(false);
  };

  const DOMAIN_COLORS: Record<string, string> = {
    work: "text-blue-400 border-blue-500/20 bg-blue-500/5",
    personal: "text-rose-400 border-rose-500/20 bg-rose-500/5",
    family: "text-amber-400 border-amber-500/20 bg-amber-500/5",
  };

  return (
    <RRALayout>
      <Helmet>
        <title>Rejection Simulator — The Rejection Advantage™</title>
        <meta name="description" content="Practice handling real-world rejection scenarios with guided reframing exercises. Build rejection resilience through simulation." />
      </Helmet>

      <div className="max-w-3xl mx-auto">
        {phase === "choose" && (
          <>
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2">Rejection Simulator</h1>
              <p className="text-white/40 text-sm">Practice real-world rejection scenarios. Choose how you'd respond, then learn the <span className="text-amber-400">I WILL</span> reframe.</p>
              {completedScenarios.size > 0 && (
                <p className="text-xs text-emerald-400 mt-2">{completedScenarios.size}/{SCENARIOS.length} scenarios completed this session</p>
              )}
            </div>

            <div className="grid gap-4">
              {SCENARIOS.map(scenario => {
                const Icon = scenario.icon;
                const done = completedScenarios.has(scenario.id);
                return (
                  <motion.button
                    key={scenario.id}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => startScenario(scenario)}
                    className={`w-full text-left p-5 rounded-2xl border bg-white/[0.02] hover:border-amber-500/20 hover:bg-amber-500/[0.03] transition-all group ${done ? "border-emerald-500/20" : "border-white/10"}`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${DOMAIN_COLORS[scenario.domain]}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold">{scenario.title}</h3>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full border ${DOMAIN_COLORS[scenario.domain]} font-semibold uppercase tracking-wider`}>
                            {scenario.domain}
                          </span>
                          {done && <span className="text-[10px] text-emerald-400">✓</span>}
                        </div>
                        <p className="text-white/40 text-sm line-clamp-2">{scenario.setup}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-amber-400 shrink-0 mt-1 transition-colors" />
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* AI Custom Scenario Builder */}
            <div className="mt-6">
              <RejectionScenarioBuilder
                onScenarioGenerated={(sc) => {
                  const custom: Scenario = {
                    id: "custom-" + Date.now(),
                    title: sc.title,
                    domain: "personal",
                    icon: Swords,
                    setup: sc.setup,
                    context: sc.context,
                    choices: sc.choices,
                    idealResponse: sc.idealResponse,
                  };
                  startScenario(custom);
                }}
              />
            </div>
          </>
        )}

        {phase === "selected" && activeScenario && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <button onClick={reset} className="text-xs text-white/30 hover:text-white/50 mb-6 transition-colors">← Back to scenarios</button>

            <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold mb-4 ${DOMAIN_COLORS[activeScenario.domain]}`}>
              <activeScenario.icon className="w-3.5 h-3.5" />
              {activeScenario.domain.charAt(0).toUpperCase() + activeScenario.domain.slice(1)}
            </div>

            <h2 className="text-2xl font-bold mb-4">{activeScenario.title}</h2>

            <div className="p-6 rounded-2xl border border-white/10 bg-white/[0.02] mb-4">
              <p className="text-white/70 leading-relaxed">{activeScenario.setup}</p>
            </div>

            <div className="p-4 rounded-xl border border-amber-500/15 bg-amber-500/5 mb-8">
              <p className="text-sm text-white/50 italic">{activeScenario.context}</p>
            </div>

            <h3 className="font-bold text-lg mb-4">What do you do?</h3>

            <div className="space-y-3 mb-6">
              {activeScenario.choices.map((choice, i) => (
                <button
                  key={i}
                  onClick={() => handleChoice(i)}
                  className="w-full text-left p-4 rounded-xl border border-white/10 bg-white/[0.02] hover:border-amber-500/20 hover:bg-amber-500/[0.03] transition-all text-sm group"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-white/20 font-bold mt-0.5">{String.fromCharCode(65 + i)}.</span>
                    <p className="text-white/70 group-hover:text-white/90 flex-1">{choice.text}</p>
                  </div>
                </button>
              ))}
            </div>

            {!showFreeResponse ? (
              <button onClick={() => setShowFreeResponse(true)} className="text-xs text-amber-400/60 hover:text-amber-400 transition-colors">
                Or write your own response →
              </button>
            ) : (
              <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/5">
                <p className="text-xs text-white/40 mb-2">Your response:</p>
                <textarea
                  value={freeResponse}
                  onChange={e => setFreeResponse(e.target.value)}
                  placeholder="How would you actually respond in this situation?"
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/15 focus:outline-none focus:border-amber-500/30 text-sm resize-none mb-3"
                />
                <Button onClick={handleFreeResponse} disabled={!freeResponse.trim()} className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0 text-sm">
                  Get AI Analysis <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </div>
            )}
          </motion.div>
        )}

        {phase === "ai-scoring" && (
          <div className="text-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-amber-400 mx-auto mb-4" />
            <p className="text-white/40 text-sm">Analyzing your response through CAN'T · F.I.S.T. · Masks...</p>
          </div>
        )}

        {phase === "result" && activeScenario && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h2 className="text-2xl font-bold mb-6">{activeScenario.title} — Debrief</h2>

            {selectedChoice !== null && (
              <div className="mb-6">
                <div className={`p-4 rounded-xl border ${
                  activeScenario.choices[selectedChoice].type === "reframe"
                    ? "border-emerald-500/20 bg-emerald-500/5"
                    : activeScenario.choices[selectedChoice].type === "fight"
                    ? "border-red-500/20 bg-red-500/5"
                    : "border-amber-500/20 bg-amber-500/5"
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    {activeScenario.choices[selectedChoice].type === "reframe" ? (
                      <><CheckCircle2 className="w-4 h-4 text-emerald-400" /><span className="text-xs font-bold text-emerald-400 uppercase">I WILL Response (+15 pts)</span></>
                    ) : activeScenario.choices[selectedChoice].type === "fight" ? (
                      <><XCircle className="w-4 h-4 text-red-400" /><span className="text-xs font-bold text-red-400 uppercase">Fight Response (+3 pts)</span></>
                    ) : (
                      <><AlertTriangle className="w-4 h-4 text-amber-400" /><span className="text-xs font-bold text-amber-400 uppercase">Flight Response (+3 pts)</span></>
                    )}
                  </div>
                  <p className="text-sm text-white/60">{activeScenario.choices[selectedChoice].text}</p>
                </div>
              </div>
            )}

            <div className="p-6 rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-orange-500/5 mb-6">
              <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider mb-2">From I CAN'T → I WILL</p>
              <p className="text-white/70 leading-relaxed">{activeScenario.idealResponse}</p>
            </div>

            {aiScore && (
              <div className="p-6 rounded-2xl border border-violet-500/20 bg-violet-500/5 mb-6">
                <p className="text-xs text-violet-400 font-semibold uppercase tracking-wider mb-3">AI Analysis of Your Response</p>
                <div className="flex flex-wrap gap-2 mb-3">
                  {aiScore.cant_letter && (
                    <span className="text-[10px] px-2 py-1 rounded border border-red-500/20 bg-red-500/10 text-red-400 font-semibold">CAN'T: {aiScore.cant_letter}</span>
                  )}
                  {aiScore.fist_stage && (
                    <span className="text-[10px] px-2 py-1 rounded border border-orange-500/20 bg-orange-500/10 text-orange-400 font-semibold">F.I.S.T: {aiScore.fist_stage}</span>
                  )}
                  {aiScore.mask_type && (
                    <span className="text-[10px] px-2 py-1 rounded border border-violet-500/20 bg-violet-500/10 text-violet-400 font-semibold">Mask: {aiScore.mask_type}</span>
                  )}
                </div>
                {aiScore.reframe && (
                  <p className="text-sm text-white/60 leading-relaxed">{aiScore.reframe}</p>
                )}
              </div>
            )}

            <div className="flex gap-3">
              <Button onClick={reset} variant="outline" className="border-white/10 text-white/60 bg-transparent hover:bg-white/5">
                <RotateCcw className="w-4 h-4 mr-1" /> More Scenarios
              </Button>
              <Button onClick={() => {
                const text = `I just practiced "${activeScenario.title}" in The Rejection Advantage™ Simulator. ${selectedChoice !== null && activeScenario.choices[selectedChoice].type === "reframe" ? "Chose the I WILL reframe! 💪" : "Learning to reframe rejection into fuel. 🔥"}`;
                navigator.clipboard.writeText(text);
                toast.success("Copied to clipboard — share your courage!");
              }} variant="outline" className="border-white/10 text-white/60 bg-transparent hover:bg-white/5">
                <Share2 className="w-4 h-4 mr-1" /> Share Result
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </RRALayout>
  );
}
