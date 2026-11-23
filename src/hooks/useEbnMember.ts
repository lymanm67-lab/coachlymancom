import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type EbnLevel = "viewer" | "contributor" | "editor" | "approver" | "webmaster";
export const EBN_RANK: Record<EbnLevel, number> = { viewer: 1, contributor: 2, editor: 3, approver: 4, webmaster: 5 };

/** Signed-in Alumni Bulletin member and their access level (null when not a member). */
export function useEbnMember() {
  const [user, setUser] = useState<User | null>(null);
  const [level, setLevel] = useState<EbnLevel | null>(null);
  const [loading, setLoading] = useState(true);
  // Members-only: "pending" while Lyman or Kateri have not approved the account yet.
  const [joinStatus, setJoinStatus] = useState<"member" | "pending" | "declined" | null>(null);
  useEffect(() => {
    const load = async (u: User | null) => {
      setUser(u);
      if (!u) { setLevel(null); setJoinStatus(null); setLoading(false); return; }
      const { data } = await supabase.rpc("ebn_my_level");
      let status: typeof joinStatus = data ? "member" : null;
      // Confirmed accounts without a level ask to join and wait for approval.
      if (!data && u.email_confirmed_at) {
        const { data: r } = await supabase.functions.invoke("ebn-hub", { body: { action: "self_join" } });
        status = r?.status === "declined" ? "declined" : "pending";
      }
      setJoinStatus(status);
      setLevel((data as EbnLevel) ?? null);
      setLoading(false);
    };
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { setTimeout(() => load(s?.user ?? null), 0); });
    supabase.auth.getUser().then(({ data }) => load(data.user));
    return () => sub.subscription.unsubscribe();
  }, []);
  const rank = level ? EBN_RANK[level] : 0;
  return { user, level, rank, loading, joinStatus };
}
