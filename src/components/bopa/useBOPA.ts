import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { SEEDED_LANES, SEEDED_VIEWS, type BrandLane, type Opportunity, type Score } from "./types";

export function useBOPAData() {
  const [loading, setLoading] = useState(true);
  const [opps, setOpps] = useState<Opportunity[]>([]);
  const [scores, setScores] = useState<Record<string, Score>>({});
  const [lanes, setLanes] = useState<BrandLane[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  const seedIfNeeded = useCallback(async (uid: string) => {
    const { data: existing } = await supabase.from("bopa_brand_lanes").select("id").eq("user_id", uid).limit(1);
    if (existing && existing.length > 0) return;
    await supabase.from("bopa_brand_lanes").insert(SEEDED_LANES.map((l) => ({ ...l, user_id: uid })));
    await supabase.from("bopa_saved_views").insert(SEEDED_VIEWS.map((v) => ({ ...v, user_id: uid, is_seeded: true })));
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    const uid = session?.user.id ?? null;
    setUserId(uid);
    if (!uid) { setLoading(false); return; }
    await seedIfNeeded(uid);

    const [{ data: oppData }, { data: scoreData }, { data: laneData }] = await Promise.all([
      supabase.from("bopa_opportunities").select("*").order("updated_at", { ascending: false }),
      supabase.from("bopa_scores").select("*"),
      supabase.from("bopa_brand_lanes").select("*").order("name"),
    ]);
    setOpps((oppData ?? []) as Opportunity[]);
    setLanes((laneData ?? []) as BrandLane[]);
    const scoreMap: Record<string, Score> = {};
    (scoreData ?? []).forEach((s: any) => { scoreMap[s.opportunity_id] = s; });
    setScores(scoreMap);
    setLoading(false);
  }, [seedIfNeeded]);

  useEffect(() => { void refresh(); }, [refresh]);

  return { loading, opps, scores, lanes, userId, refresh };
}
