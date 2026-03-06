import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Target, BookOpen, Shield, Sparkles, ChevronRight, ChevronLeft,
  CheckCircle, User, Camera, MapPin, Briefcase, Globe, Rocket,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import confetti from "canvas-confetti";
import logo from "@/assets/coachlyman-logo-new.png";

const STEPS = [
  { label: "Pathway", icon: Target },
  { label: "Experience", icon: Sparkles },
  { label: "Goals", icon: Rocket },
  { label: "Profile", icon: User },
  { label: "Welcome", icon: CheckCircle },
];

const PATHWAYS = [
  {
    id: "coaching",
    label: "Coaching & Leadership",
    description: "Build clarity, confidence, and high-performing teams.",
    icon: Target,
    gradient: "from-amber-500/20 to-orange-500/10",
    border: "border-amber-500/40",
    iconColor: "text-amber-400",
    bgColor: "bg-amber-500/10",
  },
  {
    id: "sacred-greeks",
    label: "Sacred Greeks",
    description: "Explore the faith-based origins of Black Greek Letter Organizations.",
    icon: BookOpen,
    gradient: "from-rose-500/20 to-pink-500/10",
    border: "border-rose-500/40",
    iconColor: "text-rose-400",
    bgColor: "bg-rose-500/10",
  },
  {
    id: "compliance",
    label: "HR & Compliance",
    description: "Employment law, compliance audits, and organizational risk management.",
    icon: Shield,
    gradient: "from-emerald-500/20 to-teal-500/10",
    border: "border-emerald-500/40",
    iconColor: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
  },
];

const EXPERIENCE_LEVELS = [
  { id: "beginner", label: "Just Getting Started", description: "New to this area, looking for foundations", emoji: "🌱" },
  { id: "intermediate", label: "Growing & Developing", description: "Some experience, ready to go deeper", emoji: "🌿" },
  { id: "advanced", label: "Experienced Leader", description: "Looking for advanced strategies and tools", emoji: "🌳" },
];

const GOALS = [
  { label: "Build a stronger team", emoji: "👥" },
  { label: "Grow my business", emoji: "📈" },
  { label: "Develop my leadership skills", emoji: "🎯" },
  { label: "Understand my faith heritage", emoji: "✝️" },
  { label: "Stay compliant & reduce risk", emoji: "🛡️" },
  { label: "Find my purpose & clarity", emoji: "🔍" },
  { label: "Become a better communicator", emoji: "💬" },
  { label: "Scale my organization", emoji: "🚀" },
];

interface Props {
  open: boolean;
  userId: string;
  onComplete: (pathway: string) => void;
}

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 300 : -300, opacity: 0, scale: 0.95 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -300 : 300, opacity: 0, scale: 0.95 }),
};

export default function OnboardingSurvey({ open, userId, onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [pathway, setPathway] = useState<string | null>(null);
  const [experience, setExperience] = useState<string | null>(null);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [professionalBg, setProfessionalBg] = useState("");
  const [saving, setSaving] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!open || !userId) return;
    supabase.from("profiles").select("display_name").eq("user_id", userId).single()
      .then(({ data }) => { if (data?.display_name) setDisplayName(data.display_name); });
  }, [open, userId]);

  const toggleGoal = (g: string) => {
    setSelectedGoals(prev =>
      prev.includes(g) ? prev.filter(x => x !== g) : prev.length < 3 ? [...prev, g] : prev
    );
  };

  const goNext = () => { setDirection(1); setStep(s => s + 1); };
  const goBack = () => { setDirection(-1); setStep(s => s - 1); };

  const handleFinish = async () => {
    if (!pathway) return;
    setSaving(true);
    try {
      const { error } = await supabase.from("profiles").update({
        primary_pathway: pathway,
        experience_level: experience,
        goals: selectedGoals,
        display_name: displayName || undefined,
        bio: bio || undefined,
        location: location || undefined,
        professional_background: professionalBg || undefined,
      }).eq("user_id", userId);

      if (error) throw error;

      // Auto-join pathway communities
      const { data: pathwayCommunities } = await supabase
        .from("communities").select("id").or(`pathway.eq.${pathway},pathway.eq.general`);
      if (pathwayCommunities?.length) {
        const existing = await supabase.from("community_members")
          .select("community_id").eq("user_id", userId);
        const existingIds = new Set((existing.data || []).map(m => m.community_id));
        const toJoin = pathwayCommunities.filter(c => !existingIds.has(c.id))
          .map(c => ({ community_id: c.id, user_id: userId }));
        if (toJoin.length) await supabase.from("community_members").insert(toJoin);
      }

      setCompleted(true);
      setStep(4);
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
      setTimeout(() => onComplete(pathway), 3000);
    } catch {
      toast.error("Failed to save preferences");
    } finally {
      setSaving(false);
    }
  };

  const canNext = step === 0 ? !!pathway
    : step === 1 ? !!experience
    : step === 2 ? selectedGoals.length > 0
    : true; // profile step is optional

  const progress = ((step + 1) / STEPS.length) * 100;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-dark-section flex flex-col overflow-hidden">
      {/* Background effects */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-accent/[0.06] rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-secondary/[0.04] rounded-full blur-[120px] pointer-events-none" />

      {/* Top bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-white/5">
        <img src={logo} alt="CoachLyman" className="h-7 w-auto opacity-80" />
        <div className="flex items-center gap-3">
          {STEPS.map((s, i) => (
            <div key={s.label} className="flex items-center gap-1.5">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500 ${
                i < step ? "bg-accent text-accent-foreground"
                : i === step ? "bg-accent/20 text-accent border border-accent/50"
                : "bg-white/5 text-white/30"
              }`}>
                {i < step ? <CheckCircle className="w-3.5 h-3.5" /> : i + 1}
              </div>
              {i < STEPS.length - 1 && (
                <div className={`w-6 h-0.5 rounded-full transition-colors duration-500 hidden sm:block ${
                  i < step ? "bg-accent" : "bg-white/10"
                }`} />
              )}
            </div>
          ))}
        </div>
        <span className="text-xs text-dark-section-foreground/40 font-body">
          Step {step + 1} of {STEPS.length}
        </span>
      </div>

      {/* Progress bar */}
      <div className="relative z-10 h-1 bg-white/5">
        <motion.div
          className="h-full bg-gradient-to-r from-accent to-secondary rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center overflow-y-auto py-8 px-4">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="w-full max-w-2xl"
          >
            {/* ── STEP 0: Pathway ── */}
            {step === 0 && (
              <div className="space-y-8 text-center">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                  <h1 className="font-heading text-3xl md:text-4xl font-bold text-dark-section-foreground mb-3">
                    Choose Your <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">Pathway</span>
                  </h1>
                  <p className="text-dark-section-foreground/60 font-body text-lg">
                    We'll personalize your entire experience based on your focus area.
                  </p>
                </motion.div>

                <div className="grid gap-4 max-w-lg mx-auto">
                  {PATHWAYS.map((p, i) => (
                    <motion.button
                      key={p.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 + i * 0.1 }}
                      onClick={() => setPathway(p.id)}
                      className={`group relative w-full flex items-center gap-5 p-5 rounded-2xl border-2 transition-all duration-300 text-left overflow-hidden ${
                        pathway === p.id
                          ? `${p.border} bg-gradient-to-r ${p.gradient} shadow-lg shadow-accent/5`
                          : "border-white/10 hover:border-white/20 bg-white/[0.03] hover:bg-white/[0.05]"
                      }`}
                    >
                      <div className={`p-3 rounded-xl ${p.bgColor} shrink-0 transition-transform duration-300 group-hover:scale-110`}>
                        <p.icon className={`w-6 h-6 ${p.iconColor}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-heading font-bold text-dark-section-foreground text-lg">{p.label}</p>
                        <p className="text-sm text-dark-section-foreground/50 font-body">{p.description}</p>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-300 ${
                        pathway === p.id ? "border-accent bg-accent" : "border-white/20"
                      }`}>
                        {pathway === p.id && <CheckCircle className="w-4 h-4 text-accent-foreground" />}
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* ── STEP 1: Experience ── */}
            {step === 1 && (
              <div className="space-y-8 text-center">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                  <h1 className="font-heading text-3xl md:text-4xl font-bold text-dark-section-foreground mb-3">
                    Where Are You on Your <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">Journey?</span>
                  </h1>
                  <p className="text-dark-section-foreground/60 font-body text-lg">
                    This helps us recommend the right courses and resources for you.
                  </p>
                </motion.div>

                <div className="grid gap-4 max-w-lg mx-auto">
                  {EXPERIENCE_LEVELS.map((e, i) => (
                    <motion.button
                      key={e.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 + i * 0.1 }}
                      onClick={() => setExperience(e.id)}
                      className={`group w-full flex items-center gap-5 p-5 rounded-2xl border-2 transition-all duration-300 text-left ${
                        experience === e.id
                          ? "border-accent/50 bg-accent/5 shadow-lg shadow-accent/5"
                          : "border-white/10 hover:border-white/20 bg-white/[0.03] hover:bg-white/[0.05]"
                      }`}
                    >
                      <span className="text-3xl shrink-0">{e.emoji}</span>
                      <div className="flex-1">
                        <p className="font-heading font-bold text-dark-section-foreground text-lg">{e.label}</p>
                        <p className="text-sm text-dark-section-foreground/50 font-body">{e.description}</p>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                        experience === e.id ? "border-accent bg-accent" : "border-white/20"
                      }`}>
                        {experience === e.id && <CheckCircle className="w-4 h-4 text-accent-foreground" />}
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* ── STEP 2: Goals ── */}
            {step === 2 && (
              <div className="space-y-8 text-center">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                  <h1 className="font-heading text-3xl md:text-4xl font-bold text-dark-section-foreground mb-3">
                    What Are Your <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">Top Goals?</span>
                  </h1>
                  <p className="text-dark-section-foreground/60 font-body text-lg">
                    Pick up to 3 — we'll tailor your dashboard and recommendations.
                  </p>
                </motion.div>

                <div className="flex flex-wrap gap-3 justify-center max-w-lg mx-auto">
                  {GOALS.map((g, i) => (
                    <motion.button
                      key={g.label}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.15 + i * 0.05 }}
                      onClick={() => toggleGoal(g.label)}
                      className={`px-5 py-3 rounded-full border-2 text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                        selectedGoals.includes(g.label)
                          ? "border-accent bg-accent/10 text-accent shadow-md shadow-accent/10"
                          : "border-white/10 text-dark-section-foreground/60 hover:border-white/25 hover:bg-white/[0.03]"
                      }`}
                    >
                      <span>{g.emoji}</span>
                      <span>{g.label}</span>
                      {selectedGoals.includes(g.label) && <CheckCircle className="w-3.5 h-3.5" />}
                    </motion.button>
                  ))}
                </div>

                <p className="text-sm text-dark-section-foreground/40 font-body">
                  {selectedGoals.length}/3 selected
                </p>
              </div>
            )}

            {/* ── STEP 3: Profile ── */}
            {step === 3 && (
              <div className="space-y-8 text-center">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                  <h1 className="font-heading text-3xl md:text-4xl font-bold text-dark-section-foreground mb-3">
                    Complete Your <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">Profile</span>
                  </h1>
                  <p className="text-dark-section-foreground/60 font-body text-lg">
                    Help others in the community get to know you. (You can skip this for now.)
                  </p>
                </motion.div>

                <div className="max-w-md mx-auto space-y-5">
                  {/* Avatar placeholder */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="flex justify-center"
                  >
                    <div className="relative group">
                      <Avatar className="w-24 h-24 border-2 border-accent/30">
                        <AvatarFallback className="bg-accent/10 text-accent text-2xl font-heading">
                          {displayName ? displayName[0].toUpperCase() : "?"}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  </motion.div>

                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
                    className="space-y-2 text-left">
                    <label className="text-sm text-dark-section-foreground/60 font-body flex items-center gap-2">
                      <User className="w-3.5 h-3.5" /> Display Name
                    </label>
                    <Input
                      value={displayName}
                      onChange={e => setDisplayName(e.target.value)}
                      placeholder="How should we call you?"
                      className="bg-white/5 border-white/10 text-dark-section-foreground placeholder:text-white/25 h-12 rounded-xl"
                    />
                  </motion.div>

                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                    className="space-y-2 text-left">
                    <label className="text-sm text-dark-section-foreground/60 font-body flex items-center gap-2">
                      <Briefcase className="w-3.5 h-3.5" /> Professional Background
                    </label>
                    <Input
                      value={professionalBg}
                      onChange={e => setProfessionalBg(e.target.value)}
                      placeholder="e.g. Executive Coach, HR Director, Pastor"
                      className="bg-white/5 border-white/10 text-dark-section-foreground placeholder:text-white/25 h-12 rounded-xl"
                    />
                  </motion.div>

                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
                    className="space-y-2 text-left">
                    <label className="text-sm text-dark-section-foreground/60 font-body flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5" /> Location
                    </label>
                    <Input
                      value={location}
                      onChange={e => setLocation(e.target.value)}
                      placeholder="City, State"
                      className="bg-white/5 border-white/10 text-dark-section-foreground placeholder:text-white/25 h-12 rounded-xl"
                    />
                  </motion.div>

                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                    className="space-y-2 text-left">
                    <label className="text-sm text-dark-section-foreground/60 font-body flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5" /> Short Bio
                    </label>
                    <Textarea
                      value={bio}
                      onChange={e => setBio(e.target.value)}
                      placeholder="Tell the community about yourself..."
                      rows={3}
                      className="bg-white/5 border-white/10 text-dark-section-foreground placeholder:text-white/25 rounded-xl resize-none"
                    />
                  </motion.div>
                </div>
              </div>
            )}

            {/* ── STEP 4: Welcome / Complete ── */}
            {step === 4 && (
              <div className="space-y-8 text-center">
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
                  className="w-24 h-24 rounded-full bg-accent/20 flex items-center justify-center mx-auto"
                >
                  <CheckCircle className="w-12 h-12 text-accent" />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <h1 className="font-heading text-3xl md:text-4xl font-bold text-dark-section-foreground mb-3">
                    Welcome to the{" "}
                    <span className="bg-gradient-to-r from-accent to-secondary bg-clip-text text-transparent">Network!</span>
                  </h1>
                  <p className="text-dark-section-foreground/60 font-body text-lg max-w-md mx-auto">
                    Your dashboard is ready. We've personalized your courses, events, and communities based on your{" "}
                    <span className="text-accent font-semibold">
                      {PATHWAYS.find(p => p.id === pathway)?.label}
                    </span>{" "}
                    pathway.
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="flex flex-wrap gap-3 justify-center"
                >
                  {selectedGoals.map(g => {
                    const goal = GOALS.find(x => x.label === g);
                    return (
                      <span key={g} className="px-4 py-2 rounded-full bg-accent/10 text-accent text-sm font-medium border border-accent/20">
                        {goal?.emoji} {g}
                      </span>
                    );
                  })}
                </motion.div>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.8 }}
                  className="text-sm text-dark-section-foreground/40 font-body"
                >
                  Redirecting to your dashboard...
                </motion.p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom nav */}
      {step < 4 && (
        <div className="relative z-10 flex items-center justify-between px-6 py-5 border-t border-white/5">
          <Button
            variant="ghost"
            onClick={goBack}
            disabled={step === 0}
            className="text-dark-section-foreground/60 hover:text-dark-section-foreground hover:bg-white/5"
          >
            <ChevronLeft className="w-4 h-4 mr-1" /> Back
          </Button>

          {step < 3 ? (
            <Button
              onClick={goNext}
              disabled={!canNext}
              className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold px-8 h-12 rounded-xl"
            >
              Continue <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <div className="flex gap-3">
              <Button
                variant="ghost"
                onClick={() => { setStep(4); handleFinish(); }}
                disabled={saving}
                className="text-dark-section-foreground/60 hover:text-dark-section-foreground hover:bg-white/5"
              >
                Skip for now
              </Button>
              <Button
                onClick={handleFinish}
                disabled={saving}
                className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold px-8 h-12 rounded-xl"
              >
                {saving ? "Setting up..." : "Complete Setup"} <Sparkles className="w-4 h-4 ml-1" />
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}