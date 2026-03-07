import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { staggerContainer, fadeUp, textReveal, lineGrow } from "@/lib/motion";
import ScrollReveal from "@/components/ScrollReveal";
import { XCircle, CheckCircle2, ChevronDown, Volume2, VolumeX, Play, Loader2, Hand, Brain, Heart, Frown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

/* ── Data ── */
const iCantTraits = [
  { keyword: "Inaction", quote: "I will wait and see" },
  { keyword: "Cost", quote: "It costs too much" },
  { keyword: "Authority", quote: "I need permission first" },
  { keyword: "Need", quote: "I do not really need it" },
  { keyword: "Trust", quote: "I cannot change" },
];

const iWillTraits = [
  { keyword: "Intention", quote: "I choose my direction" },
  { keyword: "Worthiness", quote: "I deserve to grow and heal" },
  { keyword: "Integrity", quote: "My actions match my beliefs" },
  { keyword: "Learning", quote: "I stay open to feedback" },
  { keyword: "Leverage", quote: "I use my strengths wisely" },
];

const iCantText =
  "In the I CAN'T cycle, you hesitate through inaction and tell yourself, I will wait and see. You focus on cost and loss. You look to others for authority and permission. You insist you do not need support. You struggle with trust, telling yourself you cannot change.";

const iWillText =
  "In the I WILL framework, you start with intention and say, I choose my direction. You embrace worthiness and believe you are allowed to grow. You walk in integrity. You stay in a learning posture. You practice leverage, using your strengths wisely.";

const fullWalkthroughText =
  "Welcome to the From I CAN'T to I WILL framework by Coach Lyman Montgomery. This transformative framework bridges the worlds of faith, people, and performance to help leaders move from excuses to empowered action. " +
  iCantText + " Now let's shift to the I WILL framework. " + iWillText +
  " The choice is yours. Will you stay in the cycle, or step into the framework?";

const fistApproachText =
  "The FIST Approach stands for Facts, Interpretation, Stories, and Truth. Here is an example: You'd better put a hat on your head, or you will catch a cold. The fallacy is that wet and cold do not cause a cold — a virus does. It is this FIST Approach that holds people back from change, based on environmental influences, mostly how we were raised and socialized in our developmental years. A fist is closed and cannot receive. A fist is used to fight or destroy. When we open our hands, hearts, and heads, we begin to allow success into our lives. We start to think right thoughts with our head, feel empowering emotions with our heart, and handle people and situations positively with our hands.";

const fistLetters = [
  { letter: "F", word: "Facts", desc: "What actually happened — not what we assume or fear." },
  { letter: "I", word: "Interpretation", desc: "The meaning we assign based on our upbringing and environment." },
  { letter: "S", word: "Stories", desc: "The narratives we repeat to ourselves until they feel like truth." },
  { letter: "T", word: "Truth", desc: "The actual reality — often very different from our interpretation." },
];

const openTransformation = [
  { icon: "brain", label: "Head", desc: "Think right thoughts" },
  { icon: "heart", label: "Heart", desc: "Feel empowering emotions" },
  { icon: "hand", label: "Hands", desc: "Handle people & situations positively" },
];

/* ── Scenario Type ── */
export interface Scenario {
  title: string;
  situation: string;
  iCant: string;
  iWill: string;
}

/* ── Default Scenarios (homepage / general) ── */
const defaultScenarios: Scenario[] = [
  {
    title: "Agency owner facing an audit",
    situation: "Your DODD agency just received notice of a compliance audit in 30 days. Your documentation is incomplete.",
    iCant: "I'll wait and see what they find. Maybe it won't be that bad. I can't afford a consultant right now.",
    iWill: "I choose my direction — I'll start a gap analysis today. I deserve to run a compliant agency. I'll leverage my team and seek expert support immediately.",
  },
  {
    title: "Pastor leading a Greek Life ministry",
    situation: "You've been asked to lead a campus ministry for Greek-letter organizations, but you're unsure how to bridge faith and fraternity culture.",
    iCant: "I need permission from the denomination first. I don't really need to understand Greek culture. I can't change their traditions.",
    iWill: "I'll start with intention and learn the history. I'm worthy of leading this conversation. I'll stay in a learning posture and leverage biblical principles that connect.",
  },
  {
    title: "Coach launching a new practice",
    situation: "You've completed your certification but feel paralyzed about getting your first paying clients.",
    iCant: "Marketing costs too much. I need more credentials first. I'll wait until I feel ready.",
    iWill: "I choose to start now with what I have. I deserve to serve others. I'll maintain integrity in my pricing and leverage the frameworks I've learned.",
  },
];

/* ── TTS Hook ── */
const useTTS = () => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlayingId(null);
  }, []);

  const play = useCallback(async (id: string, text: string) => {
    stop();
    setPlayingId(id);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Please sign in to use audio narration");
        setPlayingId(null);
        return;
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/elevenlabs-tts`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ text, voiceId: "JBFqnCBsd6RMkjVDRZzb" }),
        }
      );

      if (!response.ok) throw new Error("TTS request failed");

      const audioBlob = await response.blob();
      const audioUrl = URL.createObjectURL(audioBlob);
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.onended = () => setPlayingId(null);
      await audio.play();
    } catch {
      toast.error("Audio narration unavailable. Please try again later.");
      setPlayingId(null);
    }
  }, [stop]);

  return { play, stop, playingId };
};

/* ── TTSButton ── */
const TTSButton = ({ id, text, playingId, onPlay, onStop, label = "Listen", size = "sm" }: {
  id: string; text: string; playingId: string | null;
  onPlay: (id: string, text: string) => void;
  onStop: () => void;
  label?: string; size?: "sm" | "md";
}) => {
  const isPlaying = playingId === id;
  const isLoading = playingId === id + "-loading";

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        isPlaying ? onStop() : onPlay(id, text);
      }}
      className={`
        inline-flex items-center gap-1.5 rounded-full font-body font-medium
        transition-all duration-300
        ${size === "md" ? "px-5 py-2.5 text-sm" : "px-3 py-1.5 text-xs"}
        ${isPlaying
          ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
          : "bg-white/10 text-white/80 hover:bg-white/20 hover:text-white"
        }
      `}
    >
      {isLoading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : isPlaying ? (
        <VolumeX className="w-3.5 h-3.5" />
      ) : (
        <Volume2 className="w-3.5 h-3.5" />
      )}
      {isPlaying ? "Stop" : label}
    </button>
  );
};

/* ── FrameworkCard ── */
const FrameworkCard = ({ type, traits, description, tts }: {
  type: "cant" | "will";
  traits: typeof iCantTraits;
  description: string;
  tts: ReturnType<typeof useTTS>;
}) => {
  const [expanded, setExpanded] = useState(false);
  const isCant = type === "cant";
  const color = isCant ? "destructive" : "accent";
  const Icon = isCant ? XCircle : CheckCircle2;
  const title = isCant ? "The I CAN'T Cycle" : "The I WILL Framework";
  const ttsId = isCant ? "cant-card" : "will-card";

  return (
    <div className="relative group rounded-2xl">
      {/* Shimmer border overlay */}
      <div
        className={`absolute -inset-[2px] rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-0
          ${isCant
            ? "bg-[conic-gradient(from_var(--shimmer-angle),transparent_40%,hsl(var(--destructive))_50%,transparent_60%)]"
            : "bg-[conic-gradient(from_var(--shimmer-angle),transparent_40%,hsl(var(--accent))_50%,transparent_60%)]"
          }
        `}
        style={{
          animation: "shimmer-spin 2.5s linear infinite",
          // @ts-ignore
          "--shimmer-angle": "0deg",
        } as React.CSSProperties}
      />
      <motion.div
        layout
        className={`relative rounded-2xl border-2 bg-[hsl(225,35%,12%)] overflow-hidden cursor-pointer transition-all duration-500 z-10
          ${isCant
            ? "border-destructive/30 group-hover:border-transparent group-hover:shadow-[0_0_30px_-5px_hsl(var(--destructive)/0.25)]"
            : "border-accent/30 group-hover:border-transparent group-hover:shadow-[0_0_30px_-5px_hsl(var(--accent)/0.25)]"}
        `}
        onClick={() => setExpanded(!expanded)}
        whileHover={{ scale: 1.02, y: -4 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
      >
      {/* Header — always visible */}
      <div className="p-6 lg:p-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full bg-${color}/15 flex items-center justify-center`}>
              <Icon className={`w-5 h-5 text-${color}`} />
            </div>
            <h3 className="font-heading text-xl md:text-2xl font-bold text-white">{title}</h3>
          </div>
          <div className="flex items-center gap-2">
            <TTSButton id={ttsId} text={description} playingId={tts.playingId} onPlay={tts.play} onStop={tts.stop} />
            <motion.div
              animate={{ rotate: expanded ? 180 : 0 }}
              transition={{ duration: 0.3 }}
              className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"
            >
              <ChevronDown className="w-4 h-4 text-white/60" />
            </motion.div>
          </div>
        </div>

        <p className="font-body text-white/50 text-sm leading-relaxed line-clamp-2">
          {description}
        </p>
      </div>

      {/* Expandable content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-6 lg:px-8 pb-6 lg:pb-8 space-y-3">
              <div className={`h-px w-full bg-gradient-to-r from-transparent via-${color}/30 to-transparent mb-4`} />
              {traits.map((trait, i) => (
                <motion.div
                  key={trait.keyword}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 border
                    ${isCant
                      ? "bg-destructive/10 border-destructive/20"
                      : "bg-accent/10 border-accent/20"
                    }
                  `}
                >
                  <span className={`font-heading font-bold text-${color} text-sm`}>{trait.keyword}:</span>
                  <span className="font-body text-white/70 text-sm">&quot;{trait.quote}&quot;</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </motion.div>
    </div>
  );
};

/* ── ScenarioQuiz ── */
const ScenarioQuiz = ({ tts, scenarios }: { tts: ReturnType<typeof useTTS>; scenarios: Scenario[] }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedResponse, setSelectedResponse] = useState<"cant" | "will" | null>(null);
  const [showResult, setShowResult] = useState(false);
  const scenario = scenarios[currentIdx];

  const handleSelect = (choice: "cant" | "will") => {
    setSelectedResponse(choice);
    setShowResult(true);
  };

  const handleNext = () => {
    setSelectedResponse(null);
    setShowResult(false);
    setCurrentIdx((prev) => (prev + 1) % scenarios.length);
  };

  return (
    <ScrollReveal>
      <div className="max-w-4xl mx-auto mt-16">
        <div className="text-center mb-8">
          <p className="text-xs uppercase tracking-[0.25em] text-primary font-body font-bold mb-2">
            Interactive Scenario
          </p>
          <h3 className="font-heading text-2xl md:text-3xl font-bold text-dark-section-foreground mb-2">
            What Would <span className="text-primary">You</span> Do?
          </h3>
          <p className="text-sm text-dark-section-foreground/60 font-body">
            Read the scenario, then choose your response.
          </p>
        </div>

        <div className="rounded-2xl border-2 border-primary/20 bg-[hsl(225,35%,12%)] overflow-hidden">
          {/* Scenario header */}
          <div className="p-6 lg:p-8 border-b border-white/10">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-body font-bold text-primary uppercase tracking-widest">
                Scenario {currentIdx + 1} of {scenarios.length}
              </span>
              <TTSButton
                id={`scenario-${currentIdx}`}
                text={`${scenario.title}. ${scenario.situation}`}
                playingId={tts.playingId}
                onPlay={tts.play}
                onStop={tts.stop}
              />
            </div>
            <h4 className="font-heading text-lg font-bold text-white mb-2">{scenario.title}</h4>
            <p className="font-body text-white/60 text-sm leading-relaxed">{scenario.situation}</p>
          </div>

          {/* Response options */}
          <div className="p-6 lg:p-8 grid md:grid-cols-2 gap-4">
            {/* I CAN'T response */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSelect("cant")}
              disabled={showResult}
              className={`text-left rounded-xl p-5 border-2 transition-all duration-300
                ${showResult && selectedResponse === "cant"
                  ? "border-destructive bg-destructive/15"
                  : showResult
                    ? "border-white/10 bg-white/5 opacity-50"
                    : "border-white/10 bg-white/5 hover:border-destructive/40 hover:bg-destructive/10"
                }
              `}
            >
              <div className="flex items-center gap-2 mb-3">
                <XCircle className="w-4 h-4 text-destructive" />
                <span className="font-heading font-bold text-destructive text-sm">I CAN&apos;T Response</span>
              </div>
              <p className="font-body text-white/70 text-sm leading-relaxed">&quot;{scenario.iCant}&quot;</p>
            </motion.button>

            {/* I WILL response */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSelect("will")}
              disabled={showResult}
              className={`text-left rounded-xl p-5 border-2 transition-all duration-300
                ${showResult && selectedResponse === "will"
                  ? "border-accent bg-accent/15"
                  : showResult
                    ? "border-white/10 bg-white/5 opacity-50"
                    : "border-white/10 bg-white/5 hover:border-accent/40 hover:bg-accent/10"
                }
              `}
            >
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 className="w-4 h-4 text-accent" />
                <span className="font-heading font-bold text-accent text-sm">I WILL Response</span>
              </div>
              <p className="font-body text-white/70 text-sm leading-relaxed">&quot;{scenario.iWill}&quot;</p>
            </motion.button>
          </div>

          {/* Result feedback */}
          <AnimatePresence>
            {showResult && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="overflow-hidden"
              >
                <div className="px-6 lg:px-8 pb-6 lg:pb-8">
                  <div className={`rounded-xl p-5 ${selectedResponse === "will" ? "bg-accent/10 border border-accent/20" : "bg-primary/10 border border-primary/20"}`}>
                    <p className="font-body text-white/80 text-sm leading-relaxed mb-4">
                      {selectedResponse === "will"
                        ? "✨ Great choice! You're thinking like an I WILL leader. This response shows intention, worthiness, and leverage — the pillars of the I WILL framework."
                        : "🔄 That's the I CAN'T cycle at work. Notice the inaction, cost focus, and lack of trust. Now imagine reframing with the I WILL framework — choose intention over hesitation."}
                    </p>
                    <div className="flex items-center gap-3">
                      <TTSButton
                        id={`result-${currentIdx}`}
                        text={selectedResponse === "will"
                          ? "Great choice! You're thinking like an I WILL leader."
                          : "That's the I CAN'T cycle at work. Notice the inaction, cost focus, and lack of trust. Now imagine reframing with the I WILL framework."}
                        playingId={tts.playingId}
                        onPlay={tts.play}
                        onStop={tts.stop}
                        label="Hear feedback"
                      />
                      <button
                        onClick={handleNext}
                        className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-body font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                      >
                        Next Scenario →
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </ScrollReveal>
  );
};

/* ── Main Component ── */
const IWillFramework = ({ compact = false, scenarios = defaultScenarios }: { compact?: boolean; scenarios?: Scenario[] }) => {
  const tts = useTTS();

  return (
    <section className="py-24 relative overflow-hidden bg-dark-section text-dark-section-foreground" aria-label="From I CAN'T to I WILL Framework">
      {/* Background accents */}
      <div className="absolute top-10 left-[5%] w-80 h-80 bg-destructive/[0.06] rounded-full blur-3xl" />
      <div className="absolute bottom-10 right-[5%] w-80 h-80 bg-accent/[0.08] rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="max-w-4xl mx-auto text-center mb-16"
        >
          <motion.div variants={lineGrow} className="w-12 h-1 bg-gradient-to-r from-accent to-secondary mb-6 rounded-full mx-auto" />
          <motion.h2 variants={textReveal} className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-dark-section-foreground">
            From{" "}
            <span className="text-destructive">&quot;I CAN&apos;T&quot;</span>
            {" "}to{" "}
            <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">&quot;I WILL&quot;</span>
          </motion.h2>
          <motion.p variants={fadeUp} className="font-heading text-lg md:text-xl text-accent font-medium mb-3">
            Focus creates freedom. Alignment sustains it.
          </motion.p>
          <motion.p variants={fadeUp} className="font-body text-dark-section-foreground/70 max-w-2xl mx-auto mb-6">
            A transformative framework that bridges the worlds of faith, people, and performance to help leaders move from excuses to empowered action.
          </motion.p>

          {/* Full walkthrough TTS button */}
          <motion.div variants={fadeUp}>
            <button
              onClick={() =>
                tts.playingId === "full-walkthrough"
                  ? tts.stop()
                  : tts.play("full-walkthrough", fullWalkthroughText)
              }
              className={`
                inline-flex items-center gap-2 rounded-full px-6 py-3 font-body font-bold text-sm
                transition-all duration-300 shadow-lg
                ${tts.playingId === "full-walkthrough"
                  ? "bg-primary text-primary-foreground shadow-primary/25"
                  : "bg-[hsl(225,35%,12%)] text-white border border-white/15 hover:border-primary/40 hover:shadow-primary/15"
                }
              `}
            >
              {tts.playingId === "full-walkthrough" ? (
                <><VolumeX className="w-4 h-4" /> Stop Walkthrough</>
              ) : (
                <><Play className="w-4 h-4" /> Play Full Walkthrough</>
              )}
            </button>
          </motion.div>
        </motion.div>

        {/* Expandable cards */}
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6 lg:gap-8">
          <ScrollReveal>
            <FrameworkCard type="cant" traits={iCantTraits} description={iCantText} tts={tts} />
          </ScrollReveal>
          <ScrollReveal delay={0.15}>
            <FrameworkCard type="will" traits={iWillTraits} description={iWillText} tts={tts} />
          </ScrollReveal>
        </div>

        {/* ── Compact mode: brief FIST teaser + CTA ── */}
        {compact && (
          <ScrollReveal>
            <div className="max-w-3xl mx-auto mt-14 text-center">
              <div className="rounded-2xl border border-destructive/15 bg-[hsl(225,35%,12%)] p-6 lg:p-8">
                <p className="text-xs uppercase tracking-[0.25em] text-destructive font-body font-bold mb-3">
                  The F.I.S.T. Approach
                </p>
                <p className="font-body text-white/60 text-sm leading-relaxed mb-2 italic">
                  "You'd better put a hat on your head, or you will catch a cold."
                </p>
                <p className="font-body text-white/40 text-xs mb-5">
                  A closed fist cannot receive. When we open our <span className="text-accent font-semibold">hands, hearts, and heads</span>, we begin to allow success into our lives.
                </p>
                <a
                  href="/focused-driven-coaching#framework"
                  className="inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-body font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  Explore the Full Framework →
                </a>
              </div>
            </div>
          </ScrollReveal>
        )}

        {/* ── Full mode: FIST deep-dive + Scenario Quiz ── */}
        {!compact && (
          <>
            {/* FIST Approach Section */}
            <ScrollReveal>
              <div className="max-w-5xl mx-auto mt-20">
                <div className="text-center mb-10">
                  <p className="text-xs uppercase tracking-[0.25em] text-destructive font-body font-bold mb-2">
                    Why We Stay Stuck
                  </p>
                  <h3 className="font-heading text-2xl md:text-3xl lg:text-4xl font-bold text-dark-section-foreground mb-3">
                    The <span className="text-destructive">F.I.S.T.</span> Approach
                  </h3>
                  <p className="font-body text-dark-section-foreground/70 max-w-2xl mx-auto text-sm md:text-base">
                    Facts · Interpretation · Stories · Truth
                  </p>
                </div>

                <div className="rounded-2xl border-2 border-destructive/20 bg-[hsl(225,35%,12%)] overflow-hidden">
                  {/* FIST breakdown */}
                  <div className="p-6 lg:p-8">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-destructive/15 flex items-center justify-center">
                          <Frown className="w-5 h-5 text-destructive" />
                        </div>
                        <h4 className="font-heading text-lg font-bold text-white">A Closed Fist Cannot Receive</h4>
                      </div>
                      <TTSButton
                        id="fist-approach"
                        text={fistApproachText}
                        playingId={tts.playingId}
                        onPlay={tts.play}
                        onStop={tts.stop}
                        label="Listen"
                      />
                    </div>

                    <div className="bg-white/5 rounded-xl p-5 border border-white/10 mb-6">
                      <p className="font-body text-white/60 text-sm leading-relaxed italic">
                        "You'd better put a hat on your head, or you will catch a cold."
                      </p>
                      <p className="font-body text-white/40 text-xs mt-2">
                        The fallacy? Wet and cold don't cause a cold — a <span className="text-destructive font-semibold">virus</span> does. Yet we build entire belief systems on these inherited assumptions.
                      </p>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {fistLetters.map((item, i) => (
                        <motion.div
                          key={item.letter}
                          initial={{ opacity: 0, y: 12 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: i * 0.1 }}
                          className="rounded-xl border border-destructive/20 bg-destructive/10 p-4 text-center"
                        >
                          <span className="font-heading text-2xl font-black text-destructive">{item.letter}</span>
                          <p className="font-heading text-sm font-bold text-white mt-1">{item.word}</p>
                          <p className="font-body text-white/50 text-xs mt-1 leading-relaxed">{item.desc}</p>
                        </motion.div>
                      ))}
                    </div>

                    <p className="font-body text-white/50 text-sm mt-6 leading-relaxed text-center">
                      It is this FIST Approach that holds people back from change — based on environmental influences, mostly how we were raised and socialized in our developmental years. A fist is used to <span className="text-destructive font-semibold">fight or destroy</span>.
                    </p>
                  </div>

                  {/* Transformation: Open Hands */}
                  <div className="border-t border-accent/20 bg-accent/[0.04] p-6 lg:p-8">
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-10 h-10 rounded-full bg-accent/15 flex items-center justify-center">
                        <Hand className="w-5 h-5 text-accent" />
                      </div>
                      <h4 className="font-heading text-lg font-bold text-white">Open Your Hands, Heart & Head</h4>
                    </div>
                    <p className="font-body text-white/50 text-sm mb-5 leading-relaxed">
                      When we open our hands, hearts, and heads, we begin to allow <span className="text-accent font-semibold">success</span> into our lives.
                    </p>
                    <div className="grid sm:grid-cols-3 gap-3">
                      {openTransformation.map((item, i) => {
                        const IconComp = item.icon === "brain" ? Brain : item.icon === "heart" ? Heart : Hand;
                        return (
                          <motion.div
                            key={item.label}
                            initial={{ opacity: 0, y: 12 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.2 + i * 0.1 }}
                            className="rounded-xl border border-accent/20 bg-accent/10 p-4 flex items-center gap-3"
                          >
                            <div className="w-9 h-9 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
                              <IconComp className="w-4 h-4 text-accent" />
                            </div>
                            <div>
                              <p className="font-heading text-sm font-bold text-white">{item.label}</p>
                              <p className="font-body text-white/50 text-xs">{item.desc}</p>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Interactive Scenario Quiz */}
            <ScenarioQuiz tts={tts} scenarios={scenarios} />
          </>
        )}

        {/* Attribution */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="text-center text-xs text-dark-section-foreground/40 mt-8"
        >
          Focused Driven Lifestyle® Framework • © Focused Driven Lifestyle Coaching, LLC
        </motion.p>
      </div>
    </section>
  );
};

export default IWillFramework;
