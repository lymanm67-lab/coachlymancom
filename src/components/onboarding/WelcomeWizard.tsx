import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  User, Target, Sparkles, ArrowRight, ArrowLeft,
  BookOpen, Shield, Cross, CheckCircle, X
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface WelcomeWizardProps {
  onComplete: () => void;
  onDismiss: () => void;
  userEmail?: string;
}

type Role = "leader" | "provider" | "seeker" | "entrepreneur";
type Pillar = "coaching" | "compliance" | "faith";

const ROLES: { id: Role; label: string; icon: typeof User; description: string }[] = [
  { id: "leader", label: "Team Leader / Manager", icon: Target, description: "I lead people and want to grow my leadership capacity" },
  { id: "provider", label: "HCBS / DODD Provider", icon: Shield, description: "I run or manage a compliance-driven care organization" },
  { id: "seeker", label: "Faith-Driven Seeker", icon: Cross, description: "I'm exploring identity, purpose, and spiritual alignment" },
  { id: "entrepreneur", label: "Entrepreneur / Coach", icon: Sparkles, description: "I'm building a business and need systems and clarity" },
];

const PILLARS: { id: Pillar; label: string; icon: typeof BookOpen; color: string }[] = [
  { id: "coaching", label: "Focused Driven™ Coaching", icon: Target, color: "border-accent text-accent bg-accent/10" },
  { id: "compliance", label: "FocusOS™ Compliance", icon: Shield, color: "border-secondary text-secondary-foreground bg-secondary/10" },
  { id: "faith", label: "Sacred Greeks™", icon: Cross, color: "border-primary text-primary bg-primary/10" },
];

const GOALS = [
  "Build a high-performing team",
  "Pass my next compliance audit",
  "Find clarity on my calling",
  "Scale my coaching business",
  "Develop emerging leaders",
  "Create systems that work without me",
  "Integrate faith into my leadership",
  "Reduce staff turnover",
];

export default function WelcomeWizard({ onComplete, onDismiss, userEmail }: WelcomeWizardProps) {
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState("");
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [selectedPillars, setSelectedPillars] = useState<Pillar[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  const totalSteps = 4;
  const progress = ((step + 1) / totalSteps) * 100;

  const togglePillar = (p: Pillar) => {
    setSelectedPillars(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);
  };

  const toggleGoal = (g: string) => {
    setSelectedGoals(prev => prev.includes(g) ? prev.filter(x => x !== g) : prev.length < 3 ? [...prev, g] : prev);
  };

  const canProceed = () => {
    switch (step) {
      case 0: return displayName.trim().length >= 2;
      case 1: return selectedRole !== null;
      case 2: return selectedPillars.length > 0;
      case 3: return selectedGoals.length > 0;
      default: return true;
    }
  };

  const handleFinish = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("profiles").update({
          display_name: displayName,
          onboarding_completed: true,
        } as any).eq("user_id", user.id);
      }

      // Store preferences in localStorage for personalization
      localStorage.setItem("cl_onboarding", JSON.stringify({
        role: selectedRole,
        pillars: selectedPillars,
        goals: selectedGoals,
        completedAt: new Date().toISOString(),
      }));

      toast.success("Welcome aboard! Your experience is now personalized.");
      onComplete();
    } catch {
      toast.error("Something went wrong. You can always update later.");
      onComplete();
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        <Card className="border-2 shadow-2xl relative overflow-hidden">
          {/* Close button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-3 right-3 z-10 h-8 w-8"
            onClick={onDismiss}
          >
            <X className="w-4 h-4" />
          </Button>

          {/* Progress */}
          <div className="px-6 pt-5">
            <Progress value={progress} className="h-1.5" />
            <p className="text-xs text-muted-foreground mt-1.5">Step {step + 1} of {totalSteps}</p>
          </div>

          <CardContent className="pt-4 pb-6">
            <AnimatePresence mode="wait">
              {/* Step 0: Name */}
              {step === 0 && (
                <motion.div key="name" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <div className="text-center mb-6">
                    <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-3">
                      <User className="w-7 h-7 text-accent" />
                    </div>
                    <h2 className="font-heading text-2xl font-bold">Welcome to Coach Lyman</h2>
                    <p className="text-muted-foreground mt-1">Let's personalize your experience</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">What should we call you?</label>
                    <Input
                      value={displayName}
                      onChange={e => setDisplayName(e.target.value)}
                      placeholder="Your first name…"
                      className="text-center text-lg h-12"
                      autoFocus
                    />
                  </div>
                </motion.div>
              )}

              {/* Step 1: Role */}
              {step === 1 && (
                <motion.div key="role" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <div className="text-center mb-5">
                    <h2 className="font-heading text-xl font-bold">What best describes you?</h2>
                    <p className="text-sm text-muted-foreground">This helps us recommend the right content</p>
                  </div>
                  <div className="space-y-2">
                    {ROLES.map(role => {
                      const Icon = role.icon;
                      const active = selectedRole === role.id;
                      return (
                        <button
                          key={role.id}
                          onClick={() => setSelectedRole(role.id)}
                          className={`w-full text-left p-3 rounded-lg border-2 transition-all flex items-center gap-3 ${
                            active
                              ? "border-accent bg-accent/5 shadow-sm"
                              : "border-muted hover:border-muted-foreground/30"
                          }`}
                        >
                          <Icon className={`w-5 h-5 shrink-0 ${active ? "text-accent" : "text-muted-foreground"}`} />
                          <div>
                            <p className="font-medium text-sm">{role.label}</p>
                            <p className="text-xs text-muted-foreground">{role.description}</p>
                          </div>
                          {active && <CheckCircle className="w-4 h-4 text-accent ml-auto shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* Step 2: Pillars */}
              {step === 2 && (
                <motion.div key="pillars" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <div className="text-center mb-5">
                    <h2 className="font-heading text-xl font-bold">Which pathways interest you?</h2>
                    <p className="text-sm text-muted-foreground">Select all that apply</p>
                  </div>
                  <div className="space-y-2">
                    {PILLARS.map(pillar => {
                      const Icon = pillar.icon;
                      const active = selectedPillars.includes(pillar.id);
                      return (
                        <button
                          key={pillar.id}
                          onClick={() => togglePillar(pillar.id)}
                          className={`w-full text-left p-4 rounded-lg border-2 transition-all flex items-center gap-3 ${
                            active
                              ? "border-accent bg-accent/5 shadow-sm"
                              : "border-muted hover:border-muted-foreground/30"
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${pillar.color}`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <span className="font-medium text-sm flex-1">{pillar.label}</span>
                          {active && <CheckCircle className="w-4 h-4 text-accent shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* Step 3: Goals */}
              {step === 3 && (
                <motion.div key="goals" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <div className="text-center mb-5">
                    <h2 className="font-heading text-xl font-bold">What are your top goals?</h2>
                    <p className="text-sm text-muted-foreground">Pick up to 3</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {GOALS.map(goal => {
                      const active = selectedGoals.includes(goal);
                      return (
                        <button
                          key={goal}
                          onClick={() => toggleGoal(goal)}
                          className={`px-3 py-2 rounded-full text-sm border-2 transition-all ${
                            active
                              ? "border-accent bg-accent/10 text-accent font-medium"
                              : "border-muted text-muted-foreground hover:border-muted-foreground/40"
                          }`}
                        >
                          {active && "✓ "}{goal}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex items-center justify-between mt-6 pt-4 border-t">
              {step > 0 ? (
                <Button variant="ghost" size="sm" onClick={() => setStep(s => s - 1)} className="gap-1">
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </Button>
              ) : (
                <div />
              )}

              {step < totalSteps - 1 ? (
                <Button
                  size="sm"
                  onClick={() => setStep(s => s + 1)}
                  disabled={!canProceed()}
                  className="gap-1"
                >
                  Next <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={handleFinish}
                  disabled={!canProceed() || saving}
                  className="gap-1 bg-accent hover:bg-accent/90"
                >
                  {saving ? "Saving…" : "Get Started"} <Sparkles className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
