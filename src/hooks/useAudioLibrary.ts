import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";

export interface AudioCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string;
  color: string;
  sort_order: number;
}

export interface AudioSeries {
  id: string;
  category_id: string | null;
  title: string;
  slug: string;
  description: string | null;
  cover_image_url: string | null;
  is_published: boolean;
  access_tier: string;
  total_duration_seconds: number;
  track_count: number;
  sort_order: number;
}

export interface AudioTrack {
  id: string;
  series_id: string | null;
  category_id: string | null;
  title: string;
  slug: string;
  description: string | null;
  audio_url: string | null;
  duration_seconds: number;
  track_number: number;
  content_type: string;
  access_tier: string;
  is_published: boolean;
  is_daily_wisdom: boolean;
  daily_wisdom_date: string | null;
  play_count: number;
  cover_image_url: string | null;
  created_at: string;
}

export interface ListenHistory {
  id: string;
  track_id: string;
  progress_seconds: number;
  completed: boolean;
  last_played_at: string;
}

export function useAudioCategories() {
  return useQuery({
    queryKey: ["audio-categories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("audio_categories")
        .select("*")
        .order("sort_order");
      if (error) throw error;
      return data as AudioCategory[];
    },
  });
}

export function useAudioTracks(categorySlug?: string, seriesId?: string) {
  return useQuery({
    queryKey: ["audio-tracks", categorySlug, seriesId],
    queryFn: async () => {
      let query = supabase
        .from("audio_tracks")
        .select("*")
        .eq("is_published", true)
        .order("track_number");

      if (seriesId) {
        query = query.eq("series_id", seriesId);
      }

      if (categorySlug) {
        const { data: cat } = await supabase
          .from("audio_categories")
          .select("id")
          .eq("slug", categorySlug)
          .maybeSingle();
        if (cat) {
          query = query.eq("category_id", cat.id);
        }
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as AudioTrack[];
    },
  });
}

export function useAudioSeries(categorySlug?: string) {
  return useQuery({
    queryKey: ["audio-series", categorySlug],
    queryFn: async () => {
      let query = supabase
        .from("audio_series")
        .select("*")
        .eq("is_published", true)
        .order("sort_order");

      if (categorySlug) {
        const { data: cat } = await supabase
          .from("audio_categories")
          .select("id")
          .eq("slug", categorySlug)
          .maybeSingle();
        if (cat) {
          query = query.eq("category_id", cat.id);
        }
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as AudioSeries[];
    },
  });
}

export function useDailyWisdom() {
  return useQuery({
    queryKey: ["daily-wisdom"],
    queryFn: async () => {
      const today = new Date().toISOString().split("T")[0];
      const { data, error } = await supabase
        .from("audio_tracks")
        .select("*")
        .eq("is_daily_wisdom", true)
        .eq("is_published", true)
        .lte("daily_wisdom_date", today)
        .order("daily_wisdom_date", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data as AudioTrack | null;
    },
  });
}

export function useListenHistory() {
  return useQuery({
    queryKey: ["listen-history"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data, error } = await supabase
        .from("audio_listen_history")
        .select("*")
        .eq("user_id", user.id)
        .order("last_played_at", { ascending: false })
        .limit(20);
      if (error) throw error;
      return data as ListenHistory[];
    },
  });
}

export function useBookmarks() {
  return useQuery({
    queryKey: ["audio-bookmarks"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];
      const { data, error } = await supabase
        .from("audio_bookmarks")
        .select("*, audio_tracks(*)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}

export function useUpdateListenHistory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ trackId, progress, completed }: { trackId: string; progress: number; completed?: boolean }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase
        .from("audio_listen_history")
        .upsert({
          user_id: user.id,
          track_id: trackId,
          progress_seconds: progress,
          completed: completed || false,
          last_played_at: new Date().toISOString(),
        }, { onConflict: "user_id,track_id" });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["listen-history"] }),
  });
}

export function useToggleBookmark() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ trackId, position = 0, note }: { trackId: string; position?: number; note?: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Check if bookmark exists
      const { data: existing } = await supabase
        .from("audio_bookmarks")
        .select("id")
        .eq("user_id", user.id)
        .eq("track_id", trackId)
        .maybeSingle();

      if (existing) {
        await supabase.from("audio_bookmarks").delete().eq("id", existing.id);
        return { action: "removed" };
      } else {
        await supabase.from("audio_bookmarks").insert({
          user_id: user.id,
          track_id: trackId,
          position_seconds: position,
          note,
        });
        return { action: "added" };
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["audio-bookmarks"] }),
  });
}

export function useAudioSubscription() {
  const [tier, setTier] = useState<string>("free");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const check = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setTier("free"); setLoading(false); return; }

      const { data } = await supabase
        .from("audio_subscriptions")
        .select("tier, status")
        .eq("user_id", user.id)
        .eq("status", "active")
        .maybeSingle();

      setTier(data?.tier || "free");
      setLoading(false);
    };

    check();
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => check());
    return () => subscription.unsubscribe();
  }, []);

  const canAccess = (requiredTier: string) => {
    const tierOrder = { free: 0, standard: 1, premium: 2 };
    return (tierOrder[tier as keyof typeof tierOrder] ?? 0) >= (tierOrder[requiredTier as keyof typeof tierOrder] ?? 0);
  };

  return { tier, loading, canAccess };
}
