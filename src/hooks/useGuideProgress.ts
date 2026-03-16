import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface StepState {
  checkedItems: boolean[];
  notes: string;
  selfScore: number;
}

const STORAGE_PREFIX = "guide_progress_";

export function useGuideProgress(guideSlug: string, stepCount: number, actionsPerStep: number[]) {
  const { toast } = useToast();
  const [userId, setUserId] = useState<string | null>(null);
  const [steps, setSteps] = useState<StepState[]>(() =>
    Array.from({ length: stepCount }, (_, i) => ({
      checkedItems: Array(actionsPerStep[i] || 3).fill(false),
      notes: "",
      selfScore: 0,
    }))
  );
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Load from localStorage first
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_PREFIX + guideSlug);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as StepState[];
        setSteps(parsed);
      } catch {}
    }
    setLoaded(true);
  }, [guideSlug]);

  // Check auth and load from DB if logged in
  useEffect(() => {
    const loadFromDb = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      setUserId(session.user.id);

      const { data } = await supabase
        .from("guide_responses")
        .select("step_index, checked_items, notes, self_score")
        .eq("user_id", session.user.id)
        .eq("guide_slug", guideSlug);

      if (data && data.length > 0) {
        setSteps(prev => {
          const next = [...prev];
          data.forEach((row: any) => {
            if (row.step_index < next.length) {
              next[row.step_index] = {
                checkedItems: row.checked_items || next[row.step_index].checkedItems,
                notes: row.notes || "",
                selfScore: row.self_score || 0,
              };
            }
          });
          return next;
        });
      }
    };
    loadFromDb();
  }, [guideSlug]);

  // Save to localStorage on change
  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_PREFIX + guideSlug, JSON.stringify(steps));
    }
  }, [steps, guideSlug, loaded]);

  const updateStep = useCallback((index: number, partial: Partial<StepState>) => {
    setSteps(prev => {
      const next = [...prev];
      next[index] = { ...next[index], ...partial };
      return next;
    });
  }, []);

  const toggleCheck = useCallback((stepIndex: number, itemIndex: number) => {
    setSteps(prev => {
      const next = [...prev];
      const items = [...next[stepIndex].checkedItems];
      items[itemIndex] = !items[itemIndex];
      next[stepIndex] = { ...next[stepIndex], checkedItems: items };
      return next;
    });
  }, []);

  const saveToAccount = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast({ title: "Please sign in to save your progress", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const rows = steps.map((s, i) => ({
        user_id: session.user.id,
        guide_slug: guideSlug,
        step_index: i,
        checked_items: s.checkedItems,
        notes: s.notes,
        self_score: s.selfScore,
      }));

      for (const row of rows) {
        await supabase
          .from("guide_responses")
          .upsert(row, { onConflict: "user_id,guide_slug,step_index" });
      }
      toast({ title: "Progress saved to your account!" });
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }, [steps, guideSlug, toast]);

  // Computed stats
  const totalChecked = steps.reduce((sum, s) => sum + s.checkedItems.filter(Boolean).length, 0);
  const totalItems = steps.reduce((sum, s) => sum + s.checkedItems.length, 0);
  const progressPct = totalItems > 0 ? Math.round((totalChecked / totalItems) * 100) : 0;
  const totalScore = steps.reduce((sum, s) => sum + s.selfScore, 0);
  const maxScore = stepCount * 5;

  return {
    steps,
    updateStep,
    toggleCheck,
    saveToAccount,
    saving,
    userId,
    progressPct,
    totalChecked,
    totalItems,
    totalScore,
    maxScore,
  };
}
