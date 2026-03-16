import { Helmet } from "react-helmet-async";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import RRALayout from "@/components/rejection-advantage/RRALayout";
import { Link } from "react-router-dom";
import { ArrowRight, Heart, Briefcase, Users, TrendingUp, MessageSquare, Crown, ChevronDown, ChevronUp, Lightbulb, DollarSign, ShieldCheck, Search, Target, ThumbsDown, AlertTriangle, Frown, RefreshCw } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";

/* ── Domain scenarios with CANT-driven discovery questions ── */
const SCENARIOS = [
  {
    id: "sales",
    domain: "Sales & Business",
    icon: DollarSign,
    color: "from-emerald-500 to-teal-500",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    situation: "A prospect says 'No' to your proposal or offer.",
    cantBreakdown: [
      {
        letter: "C", word: "Cost", label: "Hidden Internal Cost",
        description: "Look for ALL non-monetary costs causing the 'no' — time, emotional energy, change fatigue, political risk, comfort disruption.",
        questions: [
          "What makes this a no for you right now?",
          "What would it take to make this a yes?",
          "If I ask you for $XXX to work together for 3 months to help you accomplish X, what would make you excited to move forward?",
          "If price is the only issue, what would it take to get your business — better terms, payment plan, financing, or a trial?",
          "What are you afraid of losing if you say yes?",
          "What's the real cost of staying where you are right now?",
        ],
      },
      {
        letter: "A", word: "Authority", label: "Decision Limits",
        description: "The person may not have unilateral authority to say yes.",
        questions: [
          "Who else needs to be involved in this decision?",
          "If it were entirely up to you, would you move forward?",
          "What would your partner/board/spouse need to see to feel comfortable?",
        ],
      },
      {
        letter: "N", word: "Need", label: "Perceived Relevance",
        description: "They don't see how this solves a problem they care about — yet.",
        questions: [
          "What's the #1 thing keeping you up at night in your business?",
          "On a scale of 1-10, how urgent is solving this problem?",
          "What have you already tried that didn't work?",
        ],
      },
      {
        letter: "T", word: "Trust", label: "Confidence Gap",
        description: "They don't trust the outcome, the process, or the person delivering it.",
        questions: [
          "What would you need to see to feel confident this works?",
          "Have you been burned before by a similar promise?",
          "Would a case study, testimonial, or trial period help you feel more secure?",
        ],
      },
    ],
  },
  {
    id: "dating",
    domain: "Dating & Relationships",
    icon: Heart,
    color: "from-rose-500 to-pink-500",
    bg: "bg-rose-500/10",
    border: "border-rose-500/20",
    situation: "Someone says 'No' to a date, deeper relationship, or romantic pursuit.",
    cantBreakdown: [
      {
        letter: "C", word: "Cost", label: "Emotional & Social Cost",
        description: "The perceived emotional, social, or lifestyle cost of saying yes.",
        questions: [
          "What feels risky about this for you?",
          "Is there something you'd have to give up or change?",
          "What past experience is making this feel expensive emotionally?",
        ],
      },
      {
        letter: "A", word: "Authority", label: "Internal Permission",
        description: "They may not feel they have 'permission' — from themselves, culture, family, or social circles.",
        questions: [
          "Do you feel free to make this choice, or does something external hold you back?",
          "What would your friends or family think?",
          "Is there a 'rule' you're following that might not serve you anymore?",
        ],
      },
      {
        letter: "N", word: "Need", label: "Perceived Need",
        description: "They don't see what this relationship offers that they don't already have.",
        questions: [
          "What are you actually looking for right now?",
          "What's missing in your life that a relationship could fill?",
          "Are you content with where things are, or restless?",
        ],
      },
      {
        letter: "T", word: "Trust", label: "Safety & Vulnerability",
        description: "They don't trust you, the process of vulnerability, or their own judgment.",
        questions: [
          "What would help you feel safe?",
          "What's one thing that would make you trust this situation more?",
          "What did someone do in the past that broke your trust?",
        ],
      },
    ],
  },
  {
    id: "promotion",
    domain: "Promotion & Career",
    icon: Crown,
    color: "from-amber-500 to-yellow-500",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
    situation: "You're passed over for a promotion, raise, or leadership opportunity.",
    cantBreakdown: [
      {
        letter: "C", word: "Cost", label: "Organizational Cost",
        description: "Promoting you has hidden costs to the decision-maker — team disruption, political capital, precedent.",
        questions: [
          "What's the real risk of promoting me from your perspective?",
          "What would I need to demonstrate to reduce that risk?",
          "Is there a way to trial the role before a full commitment?",
        ],
      },
      {
        letter: "A", word: "Authority", label: "Gatekeeping",
        description: "The person may lack full authority or is influenced by others.",
        questions: [
          "Who else has influence over this decision?",
          "Is there someone I should also be building a relationship with?",
          "What does the approval chain look like?",
        ],
      },
      {
        letter: "N", word: "Need", label: "Perceived Readiness",
        description: "They don't see you as filling a gap that exists right now.",
        questions: [
          "What specific skills or results would make me the obvious choice?",
          "Is there a gap in the team you need filled that I could step into?",
          "What does the ideal candidate for this role look like?",
        ],
      },
      {
        letter: "T", word: "Trust", label: "Track Record",
        description: "Insufficient evidence that you'll succeed in the new role.",
        questions: [
          "What would give you full confidence in my ability to deliver?",
          "Is there a project I could lead to prove my readiness?",
          "What concerns do you have that I haven't addressed?",
        ],
      },
    ],
  },
  {
    id: "leadership",
    domain: "Leadership & Influence",
    icon: Users,
    color: "from-blue-500 to-indigo-500",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
    situation: "Your team, peers, or community reject your idea, proposal, or direction.",
    cantBreakdown: [
      {
        letter: "C", word: "Cost", label: "Change Fatigue",
        description: "People resist because change itself is costly — effort, uncertainty, disruption.",
        questions: [
          "What about this change feels like too much right now?",
          "What's the smallest version of this we could try first?",
          "What would make the transition feel easier?",
        ],
      },
      {
        letter: "A", word: "Authority", label: "Buy-In Gaps",
        description: "Key stakeholders haven't been included or empowered.",
        questions: [
          "Who needs to feel ownership of this for it to work?",
          "Have I involved the right people early enough?",
          "What voice is missing from this conversation?",
        ],
      },
      {
        letter: "N", word: "Need", label: "Relevance",
        description: "People don't see why this matters to them personally.",
        questions: [
          "How does this directly impact the people I'm asking to change?",
          "Have I connected this to what they care about most?",
          "What's in it for them — specifically?",
        ],
      },
      {
        letter: "T", word: "Trust", label: "Credibility",
        description: "They don't trust the vision, the plan, or the leader proposing it.",
        questions: [
          "Have I delivered on my last three promises?",
          "What evidence can I show that this approach works?",
          "Am I asking for trust I haven't earned yet?",
        ],
      },
    ],
  },
  {
    id: "personal",
    domain: "Personal Requests",
    icon: MessageSquare,
    color: "from-purple-500 to-violet-500",
    bg: "bg-purple-500/10",
    border: "border-purple-500/20",
    situation: "Someone says 'No' to a personal favor, boundary, or request.",
    cantBreakdown: [
      {
        letter: "C", word: "Cost", label: "Personal Sacrifice",
        description: "What you're asking costs them something — energy, time, comfort, reciprocity.",
        questions: [
          "What am I really asking them to give up?",
          "Have I acknowledged what this costs them?",
          "Is there a way to reduce the burden while still getting what I need?",
        ],
      },
      {
        letter: "A", word: "Authority", label: "Boundaries & Roles",
        description: "They may feel it's not their place, or it conflicts with how they see their role.",
        questions: [
          "Am I asking the right person?",
          "Does this cross a boundary I should respect?",
          "What role do they see themselves playing in my life?",
        ],
      },
      {
        letter: "N", word: "Need", label: "Priorities",
        description: "Your request doesn't rank high enough against their own needs.",
        questions: [
          "What are they dealing with right now that I may not see?",
          "Have I made it clear why this matters?",
          "Is my timing off?",
        ],
      },
      {
        letter: "T", word: "Trust", label: "Relationship Trust",
        description: "Past patterns have eroded the trust needed for a 'yes.'",
        questions: [
          "Have I followed through on past commitments to this person?",
          "Is there an unresolved issue between us?",
          "What would rebuild enough trust for a future yes?",
        ],
      },
    ],
  },
];

const CANT_COLORS: Record<string, string> = {
  C: "from-red-500 to-orange-500",
  A: "from-amber-500 to-yellow-500",
  N: "from-emerald-500 to-teal-500",
  T: "from-blue-500 to-indigo-500",
};

/* ── Negative Feedback types ── */
const FEEDBACK_TYPES = [
  {
    id: "result",
    label: "Result-Based",
    icon: Target,
    headline: "\"I didn't get the result I desired.\"",
    color: "from-red-500 to-rose-600",
    bg: "bg-red-500/10",
    border: "border-red-500/20",
    description: "The outcome fell short of expectations. The product, service, or effort didn't deliver what was promised or anticipated.",
    cantMapping: "This is primarily a Trust (T) and Need (N) barrier — they trusted the promise but the result didn't match, eroding future trust.",
    diagnosisAreas: [
      {
        label: "Expectation Alignment",
        icon: "📋",
        description: "Were expectations laid out early and clearly?",
        questions: [
          "Were expectations clearly defined and communicated at the start?",
          "Was there a documented agreement on what 'success' looks like?",
          "Did both sides confirm the same definition of the desired result?",
          "At what point did expectations and reality start to diverge?",
        ],
      },
      {
        label: "Goal Match",
        icon: "🎯",
        description: "Was there a true match between their goals and what was delivered?",
        questions: [
          "What specific result were you expecting vs. what you received?",
          "Were your goals realistic given the timeline and resources?",
          "Did the goals shift during the process, and if so, was that addressed?",
          "On a scale of 1-10, how far off was the actual result from what you envisioned?",
        ],
      },
      {
        label: "Workflow & Process Fit",
        icon: "⚙️",
        description: "Did the workflow match how they needed to work?",
        questions: [
          "Did the process or workflow fit how you actually operate day-to-day?",
          "Were there steps in the workflow that created friction or bottlenecks?",
          "Was the implementation plan realistic for your schedule and capacity?",
          "If we could redesign the workflow, what would you change first?",
        ],
      },
    ],
    discoveryQuestions: [
      "What would the ideal outcome have looked like?",
      "If we could close the gap between what you got and what you expected, what would that look like?",
      "Is there a partial result that was valuable, even if the full result wasn't achieved?",
      "What's the real cost of the gap between expected and actual results?",
    ],
    recoveryActions: [
      { action: "Acknowledge the gap", detail: "Validate that the result didn't meet their standard. Don't minimize or deflect." },
      { action: "Trace the root cause", detail: "Was it a goal mismatch, unclear expectations, or a workflow breakdown? Name it specifically." },
      { action: "Quantify the shortfall", detail: "Help them articulate exactly what's missing so you can address it with precision." },
      { action: "Offer a path to the result", detail: "Propose a specific plan to bridge the gap — additional support, adjusted workflow, or extended timeline." },
      { action: "Reset the value equation", detail: "Show how the remaining value + corrective action > the cost they've invested." },
    ],
  },
  {
    id: "experience",
    label: "Experience-Based",
    icon: Frown,
    headline: "\"It wasn't the way I desired or wanted it.\"",
    color: "from-purple-500 to-violet-600",
    bg: "bg-purple-500/10",
    border: "border-purple-500/20",
    description: "The result may have been adequate, but the journey, process, communication, or delivery felt wrong. The experience itself was the problem.",
    cantMapping: "This is primarily a Cost (C) barrier — the hidden emotional, relational, or process costs exceeded what they were willing to pay.",
    diagnosisAreas: [
      {
        label: "Difficulty & Confusion",
        icon: "😵",
        description: "Was it difficult, confusing, or overwhelming?",
        questions: [
          "Was any part of the process confusing or hard to follow?",
          "Did you feel overwhelmed at any point? When specifically?",
          "Were instructions clear enough to act on without guessing?",
          "Was the learning curve steeper than expected?",
        ],
      },
      {
        label: "Pace & Complexity",
        icon: "⏱️",
        description: "Was it too fast, too slow, or overly complicated?",
        questions: [
          "Did the pace feel right, or was it too fast or too slow for you?",
          "Were there unnecessary steps that made things more complicated?",
          "Did you feel rushed into decisions before you were ready?",
          "Was the level of detail appropriate, or was it too much / too little?",
        ],
      },
      {
        label: "Support Quality",
        icon: "🤝",
        description: "Was support poor, lacking, or hard to access?",
        questions: [
          "Did you feel supported throughout the process?",
          "When you had questions or got stuck, was help available and responsive?",
          "Was the communication proactive, or did you always have to chase?",
          "What kind of support would have made the biggest difference?",
        ],
      },
    ],
    discoveryQuestions: [
      "How did you want to feel during this process vs. how you actually felt?",
      "If the result was the same but the experience was different, would you feel satisfied?",
      "What would the ideal experience look like if we did this again?",
      "Was there a specific moment where things went wrong?",
    ],
    recoveryActions: [
      { action: "Separate result from experience", detail: "Clarify: 'It sounds like the outcome was okay, but the way we got there wasn't. Am I reading that right?'" },
      { action: "Diagnose the friction type", detail: "Was it confusion, pace, complexity, or lack of support? Each requires a different fix." },
      { action: "Own the process failure", detail: "Take responsibility for the experience gap without being defensive." },
      { action: "Make it pleasant & supportive", detail: "Redesign with simpler steps, better check-ins, proactive communication, and human touchpoints." },
      { action: "Restore emotional equity", detail: "People remember how you made them feel. A genuine gesture of care goes further than a discount." },
    ],
  },
];

export default function RejectionScenarios() {
  const [active, setActive] = useState<string | null>(null);
  const [expandedCant, setExpandedCant] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<string | null>(null);
  const [feedbackNote, setFeedbackNote] = useState("");

  return (
    <RRALayout>
      <Helmet>
        <title>Rejection Scenarios & CAN'T Discovery — Rejection Advantage™</title>
        <meta name="description" content="Interactive rejection scenarios for sales, dating, promotions, leadership. Discover hidden barriers using the CAN'T model with guided discovery questions." />
      </Helmet>

      <div className="space-y-10">
        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium">
            <Search className="w-3 h-3" /> Hidden Cost Discovery
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">
            When Someone Says <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-500">"No"</span>
          </h1>
          <p className="text-white/50 max-w-xl mx-auto text-sm">
            Every rejection hides a <strong className="text-white/70">CAN'T barrier</strong>. Select a scenario to discover the hidden internal costs and the exact questions that turn a "no" into insight — and eventually, a "yes."
          </p>
        </motion.div>

        {/* Scenario selector */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SCENARIOS.map(s => {
            const isActive = active === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setActive(isActive ? null : s.id)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  isActive
                    ? `${s.bg} ${s.border} ring-1 ring-current`
                    : "bg-white/[0.02] border-white/5 hover:bg-white/[0.04]"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <s.icon className={`w-5 h-5 ${isActive ? "text-white" : "text-white/40"}`} />
                  <span className={`font-bold text-sm ${isActive ? "text-white" : "text-white/60"}`}>{s.domain}</span>
                </div>
                <p className="text-xs text-white/40 line-clamp-2">{s.situation}</p>
              </button>
            );
          })}
        </div>

        {/* Active scenario detail */}
        <AnimatePresence mode="wait">
          {active && (() => {
            const s = SCENARIOS.find(sc => sc.id === active)!;
            return (
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Situation */}
                <Card className={`${s.bg} ${s.border}`}>
                  <CardContent className="py-5">
                    <div className="flex items-start gap-3">
                      <s.icon className="w-6 h-6 text-white/80 mt-0.5 flex-shrink-0" />
                      <div>
                        <h2 className="text-lg font-bold text-white/90">{s.domain}</h2>
                        <p className="text-sm text-white/60 mt-1">{s.situation}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* CAN'T Breakdown */}
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-amber-400" /> CAN'T Barrier Discovery
                  </h3>
                  {s.cantBreakdown.map(cant => {
                    const isOpen = expandedCant === `${active}-${cant.letter}`;
                    return (
                      <div key={cant.letter} className="rounded-xl bg-white/[0.02] border border-white/5 overflow-hidden">
                        <button
                          onClick={() => setExpandedCant(isOpen ? null : `${active}-${cant.letter}`)}
                          className="w-full p-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${CANT_COLORS[cant.letter]} flex items-center justify-center text-white font-black text-sm`}>
                              {cant.letter}
                            </div>
                            <div className="text-left">
                              <div className="text-sm font-bold text-white/80">{cant.word}: {cant.label}</div>
                              <div className="text-xs text-white/40">{cant.description}</div>
                            </div>
                          </div>
                          {isOpen ? <ChevronUp className="w-4 h-4 text-white/30" /> : <ChevronDown className="w-4 h-4 text-white/30" />}
                        </button>
                        <AnimatePresence>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="px-4 pb-4 space-y-2">
                                <div className="text-xs font-semibold text-amber-400/80 uppercase tracking-wider mb-2">
                                  Discovery Questions to Ask
                                </div>
                                {cant.questions.map((q, i) => (
                                  <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg bg-white/[0.03] border border-white/5">
                                    <Target className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
                                    <span className="text-sm text-white/70 italic">"{q}"</span>
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            );
          })()}
        </AnimatePresence>

        {/* ══════ Negative Feedback Navigator ══════ */}
        <div className="space-y-6 pt-6 border-t border-white/5">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium">
              <ThumbsDown className="w-3 h-3" /> Negative Feedback Navigator
            </div>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight">
              When Feedback is <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-purple-500">Negative</span>
            </h2>
            <p className="text-white/50 max-w-xl mx-auto text-sm">
              Negative feedback falls into two categories. Diagnose which one you're facing to recover the relationship and the opportunity.
            </p>
          </motion.div>

          {/* Type selector */}
          <div className="grid sm:grid-cols-2 gap-4">
            {FEEDBACK_TYPES.map(ft => {
              const isSel = feedbackType === ft.id;
              return (
                <button
                  key={ft.id}
                  onClick={() => setFeedbackType(isSel ? null : ft.id)}
                  className={`p-5 rounded-xl border text-left transition-all ${
                    isSel ? `${ft.bg} ${ft.border} ring-1 ring-current` : "bg-white/[0.02] border-white/5 hover:bg-white/[0.04]"
                  }`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${ft.color} flex items-center justify-center`}>
                      <ft.icon className="w-5 h-5 text-white" />
                    </div>
                    <span className={`font-bold ${isSel ? "text-white" : "text-white/60"}`}>{ft.label}</span>
                  </div>
                  <p className={`text-sm font-semibold italic ${isSel ? "text-white/80" : "text-white/40"}`}>{ft.headline}</p>
                  <p className="text-xs text-white/30 mt-2 line-clamp-2">{ft.description}</p>
                </button>
              );
            })}
          </div>

          {/* Active feedback detail */}
          <AnimatePresence mode="wait">
            {feedbackType && (() => {
              const ft = FEEDBACK_TYPES.find(f => f.id === feedbackType)!;
              return (
                <motion.div
                  key={feedbackType}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-5"
                >
                  {/* CAN'T Mapping */}
                  <div className={`p-4 rounded-xl ${ft.bg} ${ft.border} flex items-start gap-3`}>
                    <AlertTriangle className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-sm font-bold text-white/80">CAN'T Model Insight</div>
                      <p className="text-xs text-white/60 mt-1">{ft.cantMapping}</p>
                    </div>
                  </div>

                  {/* Diagnosis Areas */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-amber-400" /> Diagnose the Gap
                    </h3>
                    <div className="grid gap-3">
                      {ft.diagnosisAreas.map((area, ai) => (
                        <div key={ai} className="rounded-xl bg-white/[0.02] border border-white/5 overflow-hidden">
                          <div className="p-4 border-b border-white/5">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-lg">{area.icon}</span>
                              <span className="text-sm font-bold text-white/80">{area.label}</span>
                            </div>
                            <p className="text-xs text-white/40 italic">{area.description}</p>
                          </div>
                          <div className="p-3 space-y-2">
                            {area.questions.map((q, qi) => (
                              <div key={qi} className="flex items-start gap-2 p-2.5 rounded-lg bg-white/[0.03] border border-white/5">
                                <Target className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
                                <span className="text-sm text-white/70 italic">"{q}"</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Additional Discovery Questions */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider flex items-center gap-2">
                      <Search className="w-4 h-4 text-amber-400" /> Additional Discovery Questions
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {ft.discoveryQuestions.map((q, i) => (
                        <div key={i} className="flex items-start gap-2 p-3 rounded-lg bg-white/[0.03] border border-white/5">
                          <Target className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-white/70 italic">"{q}"</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recovery Actions */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-white/50 uppercase tracking-wider flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 text-emerald-400" /> Recovery Playbook
                    </h3>
                    <div className="space-y-2">
                      {ft.recoveryActions.map((ra, i) => (
                        <div key={i} className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                          <div className="text-sm font-bold text-white/80 flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-[10px] text-white font-black flex-shrink-0">{i + 1}</span>
                            {ra.action}
                          </div>
                          <p className="text-xs text-white/50 mt-1 ml-7">{ra.detail}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Self-reflection notepad */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold text-white/40 uppercase tracking-wider">Your Reflection</h3>
                    <Textarea
                      value={feedbackNote}
                      onChange={e => setFeedbackNote(e.target.value)}
                      placeholder="Write about a time you received this type of negative feedback. What barrier was really at play?"
                      className="bg-white/[0.03] border-white/10 text-white/80 placeholder:text-white/20 min-h-[80px] resize-none"
                    />
                  </div>
                </motion.div>
              );
            })()}
          </AnimatePresence>
        </div>

        {/* Bridge to Value Score Calculator */}
        <Card className="bg-gradient-to-br from-amber-500/5 to-orange-500/5 border-amber-500/10">
          <CardContent className="py-6 text-center space-y-3">
            <h3 className="text-lg font-bold text-white/90">Diagnose the Decision</h3>
            <p className="text-sm text-white/50 max-w-md mx-auto">
              Now that you understand the hidden barriers, use the <strong className="text-amber-400">Courage Value Score Calculator</strong> to quantify exactly why someone says yes or no.
            </p>
            <Link to="/rejection-advantage/value-score">
              <Button className="bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold shadow-lg shadow-amber-500/20 mt-2">
                Open Value Score Calculator <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </RRALayout>
  );
}
