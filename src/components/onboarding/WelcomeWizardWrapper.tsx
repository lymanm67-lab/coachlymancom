import { useState, useEffect, lazy, Suspense } from "react";
import { supabase } from "@/integrations/supabase/client";

const WelcomeWizard = lazy(() => import("@/components/onboarding/WelcomeWizard"));

/**
 * Renders WelcomeWizard for newly signed-up users who haven't completed onboarding.
 * Checks localStorage first (fast), then auth state.
 */
export default function WelcomeWizardWrapper() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Already completed
    if (localStorage.getItem("cl_onboarding")) return;

    const check = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;

      // Check if profile has onboarding_completed
      const { data: profile } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("user_id", session.user.id)
        .maybeSingle();

      // Show wizard if they have a profile but no onboarding record
      if (profile && !localStorage.getItem("cl_onboarding")) {
        setShow(true);
      }
    };

    check();
  }, []);

  if (!show) return null;

  return (
    <Suspense fallback={null}>
      <WelcomeWizard
        onComplete={() => setShow(false)}
        onDismiss={() => {
          localStorage.setItem("cl_onboarding", JSON.stringify({ dismissed: true }));
          setShow(false);
        }}
      />
    </Suspense>
  );
}
