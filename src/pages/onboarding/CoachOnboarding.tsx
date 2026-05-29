import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useOnboardingState, type OnboardingStepKey } from "@/hooks/useOnboardingState";
import StepProfile from "@/components/onboarding/StepProfile";
import StepOffer from "@/components/onboarding/StepOffer";
import StepCalendar from "@/components/onboarding/StepCalendar";
import StepPayments from "@/components/onboarding/StepPayments";
import StepShare from "@/components/onboarding/StepShare";
import { supabase } from "@/integrations/supabase/client";
import PageSkeleton from "@/components/PageSkeleton";

const STEP_LABELS: Record<OnboardingStepKey, string> = {
  profile: "Profile",
  offer: "First offer",
  calendar: "Calendar",
  payments: "Payments",
  share: "Share",
};

export default function CoachOnboarding() {
  const navigate = useNavigate();
  const { state, save, complete, loading, stepOrder } = useOnboardingState();
  const [authChecked, setAuthChecked] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/login?redirect=/onboarding/coach", { replace: true });
        return;
      }
      setAuthChecked(true);
    })();
  }, [navigate]);

  useEffect(() => {
    if (!loading && state.current_step) {
      const idx = stepOrder.indexOf(state.current_step);
      if (idx >= 0) setStepIdx(idx);
    }
  }, [loading, state.current_step, stepOrder]);

  const currentKey = stepOrder[stepIdx];

  const goNext = async () => {
    const next = Math.min(stepIdx + 1, stepOrder.length - 1);
    setStepIdx(next);
    await save({ current_step: stepOrder[next] });
  };
  const goBack = () => setStepIdx((i) => Math.max(0, i - 1));
  const skip = () => goNext();

  const finish = async () => {
    await complete();
    navigate("/erp", { replace: true });
  };

  const progress = useMemo(() => ((stepIdx + 1) / stepOrder.length) * 100, [stepIdx, stepOrder.length]);

  if (!authChecked || loading) return <PageSkeleton />;

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>Coach setup · 10 minutes to live</title></Helmet>
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm text-muted-foreground">Step {stepIdx + 1} of {stepOrder.length}: {STEP_LABELS[currentKey]}</div>
            <button onClick={finish} className="text-sm text-muted-foreground hover:text-foreground underline">Exit setup</button>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="rounded-xl border bg-card p-6 sm:p-8 shadow-sm">
          {currentKey === "profile" && (
            <StepProfile value={state.profile} onSave={save} onNext={goNext} onSkip={skip} />
          )}
          {currentKey === "offer" && (
            <StepOffer value={state.offer} onSave={save} onNext={goNext} onBack={goBack} onSkip={skip} />
          )}
          {currentKey === "calendar" && (
            <StepCalendar value={state.calendar} onSave={save} onNext={goNext} onBack={goBack} onSkip={skip} />
          )}
          {currentKey === "payments" && (
            <StepPayments value={state.payments} onSave={save} onNext={goNext} onBack={goBack} onSkip={skip} />
          )}
          {currentKey === "share" && (
            <StepShare state={state} onComplete={finish} onBack={goBack} />
          )}
        </div>
      </div>
    </div>
  );
}
