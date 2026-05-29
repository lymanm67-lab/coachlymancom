import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type ExperienceLevel = "new" | "pro";

function normalize(raw: string | null | undefined): ExperienceLevel {
  return raw === "advanced" || raw === "pro" ? "pro" : "new";
}

export function useExperienceLevel() {
  const [level, setLevel] = useState<ExperienceLevel>("new");
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (cancelled) return;
      if (!session) { setLoading(false); return; }
      setUserId(session.user.id);
      const { data } = await supabase
        .from("profiles")
        .select("experience_level")
        .eq("user_id", session.user.id)
        .maybeSingle();
      if (cancelled) return;
      setLevel(normalize((data as any)?.experience_level));
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  const promote = async () => {
    if (!userId) return;
    setLevel("pro");
    await supabase.from("profiles").update({ experience_level: "advanced" } as any).eq("user_id", userId);
  };

  return { level, loading, promote };
}
