import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

export const DAILY_AI_QUOTA = 100;

export function useAIUsage() {
  const [used, setUsed] = useState(0);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const { data: session } = await supabase.auth.getSession();
    const userId = session.session?.user?.id;
    if (!userId) {
      setUsed(0);
      setLoading(false);
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const { data } = await supabase
      .from("ai_usage_log")
      .select("call_count")
      .eq("user_id", userId)
      .eq("usage_date", today)
      .eq("cache_hit", false);
    const total = (data ?? []).reduce((s, r) => s + (r.call_count ?? 1), 0);
    setUsed(total);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 30000);
    return () => clearInterval(interval);
  }, [refresh]);

  return {
    used,
    limit: DAILY_AI_QUOTA,
    remaining: Math.max(0, DAILY_AI_QUOTA - used),
    percentUsed: Math.min(100, Math.round((used / DAILY_AI_QUOTA) * 100)),
    loading,
    refresh,
  };
}
