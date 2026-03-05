import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Target, BookOpen, Shield, Sparkles, ChevronRight, ChevronLeft, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

const PATHWAYS = [
  {
    id: "coaching",
    label: "Coaching & Leadership",
    description: "Build clarity, confidence, and high-performing teams with Focus Driven Coaching.",
    icon: Target,
    color: "hsl(var(--accent))",
  },
  {
    id: "sacred-greeks",
    label: "Sacred Greeks",
    description: "Explore the faith-based origins of Black Greek Letter Organizations.",
    icon: BookOpen,
    color: "hsl(30, 80%, 55%)",
  },
  {
    id: "compliance",
    label: "HR & Compliance",
    description: "Employment law, compliance audits, and organizational risk management.",
    icon: Shield,
    color: "hsl(210, 70%, 50%)",
  },
];

const EXPERIENCE_LEVELS = [
  { id: "beginner", label: "Just Getting Started", description: "New to this area, looking for foundations" },
  { id: "intermediate", label: "Growing & Developing", description: "Some experience, ready to go deeper" },
  { id: "advanced", label: "Experienced Leader", description: "Looking for advanced strategies and tools" },
];

const GOALS = [
  "Build a stronger team",
  "Grow my business",
  "Develop my leadership skills",
  "Understand my faith heritage",
  "Stay compliant & reduce risk",
  "Find my purpose & clarity",
  "Become a better communicator",
  "Scale my organization",
];

interface Props {
  open: boolean;
  userId: string;
  onComplete: (pathway: string) => void;
}

export default function OnboardingSurvey({ open, userId, onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [pathway, setPathway] = useState<string | null>(null);
  const [experience, setExperience] = useState<string | null>(null);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const toggleGoal = (g: string) => {
    setSelectedGoals(prev => prev.includes(g) ? prev.filter(x => x !== g) : prev.length < 3 ? [...prev, g] : prev);
  };

  const handleFinish = async () => {
    if (!pathway) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          primary_pathway: pathway,
          experience_level: experience,
          goals: selectedGoals,
        })
        .eq("user_id", userId);

      if (error) throw error;
      toast.success("Welcome to the network! 🎉");
      onComplete(pathway);
    } catch {
      toast.error("Failed to save preferences");
    } finally {
      setSaving(false);
    }
  };

  const canNext = step === 0 ? !!pathway : step === 1 ? !!experience : selectedGoals.length > 0;

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-lg [&>button]:hidden" onPointerDownOutside={e => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent" />
            Personalize Your Experience
          </DialogTitle>
          <DialogDescription>
            {step === 0 && "What area are you most interested in?"}
            {step === 1 && "Where are you on your journey?"}
            {step === 2 && "What are your top goals? (Pick up to 3)"}
          </DialogDescription>
        </DialogHeader>

        {/* Progress dots */}
        <div className="flex items-center justify-center gap-2 py-2">
          {[0, 1, 2].map(s => (
            <div key={s} className={`w-2 h-2 rounded-full transition-colors ${s === step ? "bg-accent" : s < step ? "bg-accent/40" : "bg-muted"}`} />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }} className="space-y-3 min-h-[200px]">

            {step === 0 && PATHWAYS.map(p => (
              <button key={p.id} onClick={() => setPathway(p.id)}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                  pathway === p.id ? "border-accent bg-accent/5 shadow-sm" : "border-border hover:border-accent/30"
                }`}>
                <div className="p-2 rounded-lg bg-accent/10 shrink-0">
                  <p.icon className="w-5 h-5 text-accent" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-foreground">{p.label}</p>
                  <p className="text-sm text-muted-foreground">{p.description}</p>
                </div>
                {pathway === p.id && <CheckCircle className="w-5 h-5 text-accent shrink-0" />}
              </button>
            ))}

            {step === 1 && EXPERIENCE_LEVELS.map(e => (
              <button key={e.id} onClick={() => setExperience(e.id)}
                className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                  experience === e.id ? "border-accent bg-accent/5 shadow-sm" : "border-border hover:border-accent/30"
                }`}>
                <div className="flex-1">
                  <p className="font-semibold text-foreground">{e.label}</p>
                  <p className="text-sm text-muted-foreground">{e.description}</p>
                </div>
                {experience === e.id && <CheckCircle className="w-5 h-5 text-accent shrink-0" />}
              </button>
            ))}

            {step === 2 && (
              <div className="flex flex-wrap gap-2">
                {GOALS.map(g => (
                  <button key={g} onClick={() => toggleGoal(g)}
                    className={`px-4 py-2 rounded-full border-2 text-sm font-medium transition-all ${
                      selectedGoals.includes(g) ? "border-accent bg-accent/10 text-accent" : "border-border text-muted-foreground hover:border-accent/30"
                    }`}>
                    {selectedGoals.includes(g) && <CheckCircle className="w-3 h-3 inline mr-1" />}
                    {g}
                  </button>
                ))}
                <p className="w-full text-xs text-muted-foreground mt-1">{selectedGoals.length}/3 selected</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between pt-2">
          <Button variant="ghost" onClick={() => setStep(s => s - 1)} disabled={step === 0}>
            <ChevronLeft className="w-4 h-4 mr-1" /> Back
          </Button>
          {step < 2 ? (
            <Button onClick={() => setStep(s => s + 1)} disabled={!canNext} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              Next <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button onClick={handleFinish} disabled={!canNext || saving} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              {saving ? "Saving..." : "Get Started"} <Sparkles className="w-4 h-4 ml-1" />
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
