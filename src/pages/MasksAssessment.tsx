import { Helmet } from "react-helmet-async";
import { useState } from "react";
import { Link } from "react-router-dom";
import RRALayout from "@/components/rejection-advantage/RRALayout";
import { useRRAUser, useCourageProfile } from "@/hooks/useRejectionAdvantage";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { Theater, ArrowRight, LogIn, RotateCcw, Shield } from "lucide-react";
import { toast } from "sonner";

const MASKS_INFO: Record<string, { title: string; emoji: string; desc: string; color: string }> = {
  performer: { title: "The Performer", emoji: "🎭", desc: "You hide behind achievements to avoid rejection of your true self. Success is your shield — but it keeps people from seeing the real you.", color: "from-purple-500 to-violet-600" },
  pleaser: { title: "The Pleaser", emoji: "🤝", desc: "You agree with everyone to avoid conflict and disapproval. Your 'yes' is often a fear response, not a genuine agreement.", color: "from-pink-500 to-rose-600" },
  controller: { title: "The Controller", emoji: "🎯", desc: "You micromanage everything to avoid the unpredictability of rejection. If you control the game, you can't lose — but you also can't connect.", color: "from-blue-500 to-indigo-600" },
  avoider: { title: "The Avoider", emoji: "🚪", desc: "You withdraw from situations where rejection is possible. Safety feels wise, but it's actually the most expensive form of self-rejection.", color: "from-slate-500 to-gray-600" },
  joker: { title: "The Joker", emoji: "😂", desc: "You use humor to deflect vulnerability and keep people at a safe distance. Everyone loves the show — but nobody knows the actor.", color: "from-amber-500 to-orange-600" },
  perfectionist: { title: "The Perfectionist", emoji: "✨", desc: "You delay action until everything is 'perfect' to avoid criticism. But perfection is just procrastination wearing a lab coat.", color: "from-emerald-500 to-teal-600" },
};

const QUESTIONS = [
  { q: "When you receive criticism at work, your first instinct is to:", options: [
    { text: "Point to your track record and achievements", mask: "performer" },
    { text: "Agree and apologize, even if you disagree", mask: "pleaser" },
    { text: "Analyze what went wrong and create a new system", mask: "controller" },
    { text: "Avoid the person who criticized you", mask: "avoider" },
  ]},
  { q: "At a family gathering, someone makes a comment that hurts you. You:", options: [
    { text: "Laugh it off with a witty comeback", mask: "joker" },
    { text: "Say nothing but replay it for days", mask: "avoider" },
    { text: "Redirect the conversation to something you're good at", mask: "performer" },
    { text: "Go along with the joke to keep the peace", mask: "pleaser" },
  ]},
  { q: "You have a business idea you're excited about. Before sharing it, you:", options: [
    { text: "Perfect every detail until it's bulletproof", mask: "perfectionist" },
    { text: "Test it with safe people who will agree with you", mask: "pleaser" },
    { text: "Build a full plan so nobody can poke holes in it", mask: "controller" },
    { text: "Wait for the 'right moment' that never comes", mask: "avoider" },
  ]},
  { q: "A close relationship is causing you pain. Your response is to:", options: [
    { text: "Throw yourself into work to distract", mask: "performer" },
    { text: "Make jokes about the situation to cope", mask: "joker" },
    { text: "Try to fix or manage the other person's behavior", mask: "controller" },
    { text: "Keep adjusting yourself to keep them happy", mask: "pleaser" },
  ]},
  { q: "You're about to launch something publicly. The voice in your head says:", options: [
    { text: "'It needs one more revision before it's ready'", mask: "perfectionist" },
    { text: "'What if nobody cares?'", mask: "avoider" },
    { text: "'I need to make sure everyone will like it first'", mask: "pleaser" },
    { text: "'I'll lead with my credentials so they take me seriously'", mask: "performer" },
  ]},
  { q: "When someone asks how you're really doing, you typically:", options: [
    { text: "Crack a joke and change the subject", mask: "joker" },
    { text: "Say 'I'm fine' and list your accomplishments", mask: "performer" },
    { text: "Give a rehearsed answer that feels safe", mask: "controller" },
    { text: "Say what you think they want to hear", mask: "pleaser" },
  ]},
  { q: "Your biggest fear about being fully authentic is:", options: [
    { text: "People won't be impressed anymore", mask: "performer" },
    { text: "People will see your flaws and leave", mask: "avoider" },
    { text: "You'll lose control of how people perceive you", mask: "controller" },
    { text: "It won't be good enough", mask: "perfectionist" },
  ]},
];

export default function MasksAssessment() {
  const { userId } = useRRAUser();
  const { profile, updateProfile } = useCourageProfile();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [result, setResult] = useState<string | null>(null);

  const handleAnswer = (mask: string) => {
    const newAnswers = [...answers, mask];
    setAnswers(newAnswers);
    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      // Tally
      const counts: Record<string, number> = {};
      newAnswers.forEach(m => { counts[m] = (counts[m] || 0) + 1; });
      const dominant = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
      setResult(dominant);
      
      // Save to profile if logged in
      if (userId && profile) {
        const currentMasks = Array.isArray(profile.masks_identified) ? profile.masks_identified as string[] : [];
        if (!currentMasks.includes(dominant)) {
          updateProfile.mutate({
            masks_identified: [...currentMasks, dominant],
            masks_removed: (profile.masks_removed ?? 0) + 1,
          });
        }
        toast.success("Mask identified! +10 Courage Points for self-awareness.");
      }
    }
  };

  const reset = () => { setStep(0); setAnswers([]); setResult(null); };

  const maskInfo = result ? MASKS_INFO[result] : null;

  return (
    <RRALayout>
      <Helmet>
        <title>Which Mask Are You Wearing? — The Rejection Advantage™</title>
        <meta name="description" content="Discover which rejection-avoidance mask you wear most. Based on the Shattered Masks framework by Dr. Lyman Montgomery." />
      </Helmet>

      <div className="max-w-2xl mx-auto">
        {!result ? (
          <>
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2">Which Mask Are You Wearing?</h1>
              <p className="text-white/40 text-sm">Based on the <span className="text-amber-400">Shattered Masks™</span> framework — 7 questions to reveal your rejection-avoidance pattern.</p>
            </div>

            {/* Progress */}
            <div className="flex gap-1 mb-8">
              {QUESTIONS.map((_, i) => (
                <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= step ? "bg-gradient-to-r from-amber-500 to-orange-500" : "bg-white/10"}`} />
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
                <p className="text-xs text-white/30 mb-2">Question {step + 1} of {QUESTIONS.length}</p>
                <h2 className="text-xl font-bold mb-6">{QUESTIONS[step].q}</h2>
                <div className="space-y-3">
                  {QUESTIONS[step].options.map((opt, i) => (
                    <button key={i} onClick={() => handleAnswer(opt.mask)} className="w-full text-left p-4 rounded-xl border border-white/10 bg-white/[0.02] hover:border-amber-500/30 hover:bg-amber-500/5 transition-all text-sm">
                      {opt.text}
                    </button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </>
        ) : maskInfo ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">{maskInfo.emoji}</div>
              <h1 className="text-3xl font-bold mb-2">You Wear {maskInfo.title}</h1>
              <p className="text-white/40 text-sm">Your primary rejection-avoidance pattern</p>
            </div>

            <div className={`p-8 rounded-3xl border border-white/10 bg-gradient-to-br ${maskInfo.color}/10 mb-8`}>
              <p className="text-white/70 leading-relaxed text-lg">{maskInfo.desc}</p>
            </div>

            <div className="p-6 rounded-2xl border border-amber-500/20 bg-amber-500/5 mb-8">
              <h3 className="font-bold mb-2 text-amber-400">From I CAN'T to I WILL</h3>
              <p className="text-white/50 text-sm leading-relaxed">
                The first step to shattering a mask is <strong className="text-white/80">naming it</strong>. Now that you know you wear {maskInfo.title}, you'll start recognizing it in your rejection journal entries. Every time you log a rejection and the AI identifies this mask, you're one step closer to <strong className="text-white/80">removing it</strong>.
              </p>
            </div>

            {/* Secondary masks */}
            {answers.length > 0 && (() => {
              const counts: Record<string, number> = {};
              answers.forEach(m => { counts[m] = (counts[m] || 0) + 1; });
              const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
              const secondary = sorted.slice(1, 3).filter(([_, c]) => c > 0);
              if (secondary.length === 0) return null;
              return (
                <div className="mb-8">
                  <h3 className="text-sm font-semibold text-white/40 mb-3">You also show traces of:</h3>
                  <div className="flex gap-3">
                    {secondary.map(([mask]) => {
                      const info = MASKS_INFO[mask];
                      return (
                        <div key={mask} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-white/10 bg-white/[0.02] text-sm">
                          <span>{info.emoji}</span>
                          <span className="text-white/60">{info.title}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

            <div className="flex gap-3">
              <Button onClick={reset} variant="outline" className="border-white/10 text-white/60 bg-transparent hover:bg-white/5">
                <RotateCcw className="w-4 h-4 mr-1" /> Retake
              </Button>
              <Link to="/rejection-advantage/journal" className="flex-1">
                <Button className="w-full bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0">
                  Start Journaling <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>

            {!userId && (
              <div className="mt-8 p-4 rounded-xl border border-white/10 bg-white/[0.02] text-center">
                <p className="text-white/40 text-sm mb-3">Sign in to save your mask profile and track growth</p>
                <Link to="/login">
                  <Button size="sm" variant="outline" className="border-white/10 text-white/60 bg-transparent hover:bg-white/5">
                    <LogIn className="w-3 h-3 mr-1" /> Sign In
                  </Button>
                </Link>
              </div>
            )}
          </motion.div>
        ) : null}
      </div>
    </RRALayout>
  );
}
