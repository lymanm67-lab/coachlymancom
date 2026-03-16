import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";

// ── Auth helper ──
export function useRRAUser() {
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUserId(session?.user?.id ?? null);
      setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUserId(session?.user?.id ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  return { userId, loading };
}

// ── Courage Profile ──
export function useCourageProfile() {
  const { userId } = useRRAUser();
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ["courage-profile", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courage_profiles")
        .select("*")
        .eq("user_id", userId!)
        .maybeSingle();
      if (error) throw error;
      if (!data) {
        // Create profile on first access
        const { data: created, error: err2 } = await supabase
          .from("courage_profiles")
          .insert({ user_id: userId! })
          .select("*")
          .single();
        if (err2) throw err2;
        return created;
      }
      return data;
    },
  });

  const updateProfile = useMutation({
    mutationFn: async (updates: Record<string, any>) => {
      const { error } = await supabase
        .from("courage_profiles")
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("user_id", userId!);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["courage-profile", userId] }),
  });

  return { profile: query.data, isLoading: query.isLoading, updateProfile };
}

// ── Journal Entries ──
export function useRejectionJournal() {
  const { userId } = useRRAUser();
  const qc = useQueryClient();

  const query = useQuery({
    queryKey: ["rejection-journal", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("rejection_journal")
        .select("*")
        .eq("user_id", userId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const addEntry = useMutation({
    mutationFn: async (entry: {
      situation: string;
      interpretation?: string;
      emotion?: string;
      truth?: string;
      action_taken?: string;
      domain: string;
      rejection_type?: string;
    }) => {
      const { error } = await supabase
        .from("rejection_journal")
        .insert({ ...entry, user_id: userId! });
      if (error) throw error;
      // Update profile counters
      await supabase.rpc("increment_courage_stats" as any, {
        p_user_id: userId!,
        p_journal: 1,
        p_rejections: 1,
        p_points: 5,
      }).then(() => {}).catch(() => {
        // Fallback: manual update
        supabase
          .from("courage_profiles")
          .update({
            total_journal_entries: (query.data?.length ?? 0) + 1,
            total_rejections_logged: ((query.data?.length ?? 0) + 1),
            courage_index: ((query.data?.length ?? 0) + 1) * 5,
            last_activity_date: new Date().toISOString().split("T")[0],
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", userId!)
          .then(() => {});
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["rejection-journal", userId] });
      qc.invalidateQueries({ queryKey: ["courage-profile", userId] });
    },
  });

  return { entries: query.data ?? [], isLoading: query.isLoading, addEntry };
}

// ── Courage Missions ──
export function useCourageMissions() {
  const { userId } = useRRAUser();
  const qc = useQueryClient();

  const missions = useQuery({
    queryKey: ["courage-missions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courage_missions")
        .select("*")
        .eq("is_active", true)
        .order("difficulty_level");
      if (error) throw error;
      return data;
    },
  });

  const completions = useQuery({
    queryKey: ["mission-completions", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("courage_mission_completions")
        .select("*")
        .eq("user_id", userId!)
        .order("completed_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const completeMission = useMutation({
    mutationFn: async ({ missionId, reflection, points }: { missionId: string; reflection: string; points: number }) => {
      const { error } = await supabase
        .from("courage_mission_completions")
        .insert({ user_id: userId!, mission_id: missionId, reflection, courage_points: points });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["mission-completions", userId] });
      qc.invalidateQueries({ queryKey: ["courage-profile", userId] });
    },
  });

  return {
    missions: missions.data ?? [],
    completions: completions.data ?? [],
    completeMission,
    isLoading: missions.isLoading,
  };
}

// ── Daily Mission (deterministic based on date) ──
export function useDailyMission() {
  const { missions } = useCourageMissions();
  const today = new Date();
  const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000);
  const domains = ["personal", "family", "work"] as const;
  const todayDomain = domains[dayOfYear % 3];

  const domainMissions = missions.filter(m => m.domain === todayDomain);
  const todayMission = domainMissions.length > 0
    ? domainMissions[dayOfYear % domainMissions.length]
    : missions[dayOfYear % (missions.length || 1)] ?? null;

  return { todayMission, todayDomain };
}
