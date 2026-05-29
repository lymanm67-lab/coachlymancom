import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export type OnboardingStepKey = "profile" | "offer" | "calendar" | "payments" | "share";

export interface OnboardingState {
  current_step?: OnboardingStepKey;
  profile?: { display_name?: string; avatar_url?: string; bio?: string };
  offer?: { title?: string; price_cents?: number; template_id?: string };
  calendar?: { provider?: "google" | "outlook" | "default"; event_type_id?: string };
  payments?: { connected?: boolean; skipped?: boolean };
  share?: { coach_slug?: string };
  completed_at?: string | null;
}

const STEP_ORDER: OnboardingStepKey[] = ["profile", "offer", "calendar", "payments", "share"];

export function useOnboardingState() {
  const [userId, setUserId] = useState<string | null>(null);
  const [state, setState] = useState<OnboardingState>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (cancelled) return;
      if (!session) {
        setLoading(false);
        return;
      }
      setUserId(session.user.id);
      const { data } = await supabase
        .from("profiles")
        .select("onboarding_state, display_name, avatar_url, bio")
        .eq("user_id", session.user.id)
        .maybeSingle();
      if (cancelled) return;
      const stored = (data?.onboarding_state as OnboardingState) ?? {};
      setState({
        profile: {
          display_name: stored.profile?.display_name ?? data?.display_name ?? "",
          avatar_url: stored.profile?.avatar_url ?? data?.avatar_url ?? "",
          bio: stored.profile?.bio ?? data?.bio ?? "",
        },
        ...stored,
      });
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  const save = useCallback(async (patch: Partial<OnboardingState>) => {
    if (!userId) return;
    setSaving(true);
    const next: OnboardingState = { ...state, ...patch };
    setState(next);
    await supabase
      .from("profiles")
      .update({ onboarding_state: next as any })
      .eq("user_id", userId);
    setSaving(false);
  }, [userId, state]);

  const complete = useCallback(async () => {
    await save({ completed_at: new Date().toISOString() });
  }, [save]);

  return { userId, state, setState, save, complete, loading, saving, stepOrder: STEP_ORDER };
}
