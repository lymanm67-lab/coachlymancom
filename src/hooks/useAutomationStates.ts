import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function useAutomationStates() {
  const [states, setStates] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const fetchStates = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }
      setUserId(user.id);

      const { data, error } = await supabase
        .from("automation_states")
        .select("automation_id, is_active")
        .eq("user_id", user.id);

      if (!error && data) {
        const map: Record<string, boolean> = {};
        data.forEach((r: any) => { map[r.automation_id] = r.is_active; });
        setStates(map);
      }
      setLoading(false);
    };
    fetchStates();
  }, []);

  const toggle = useCallback(async (automationId: string, automationName: string) => {
    if (!userId) { toast.error("Please sign in first"); return; }
    const newVal = !states[automationId];

    // Optimistic update
    setStates(prev => ({ ...prev, [automationId]: newVal }));

    const { error } = await supabase
      .from("automation_states")
      .upsert({
        user_id: userId,
        automation_id: automationId,
        is_active: newVal,
        activated_at: newVal ? new Date().toISOString() : null,
      }, { onConflict: "user_id,automation_id" });

    if (error) {
      setStates(prev => ({ ...prev, [automationId]: !newVal }));
      toast.error("Failed to update automation state");
    } else {
      toast.success(`${automationName} ${newVal ? "activated" : "deactivated"}`);
    }
  }, [userId, states]);

  const activate = useCallback(async (automationId: string, automationName: string) => {
    if (!userId) { toast.error("Please sign in first"); return; }
    setStates(prev => ({ ...prev, [automationId]: true }));

    const { error } = await supabase
      .from("automation_states")
      .upsert({
        user_id: userId,
        automation_id: automationId,
        is_active: true,
        activated_at: new Date().toISOString(),
      }, { onConflict: "user_id,automation_id" });

    if (error) {
      setStates(prev => ({ ...prev, [automationId]: false }));
      toast.error("Failed to activate automation");
    } else {
      toast.success(`${automationName} has been configured!`);
    }
  }, [userId, states]);

  return { states, loading, toggle, activate };
}
