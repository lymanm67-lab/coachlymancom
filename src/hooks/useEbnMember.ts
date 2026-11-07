import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type EbnLevel = "viewer" | "contributor" | "editor" | "approver" | "webmaster";
export const EBN_RANK: Record<EbnLevel, number> = { viewer: 1, contributor: 2, editor: 3, approver: 4, webmaster: 5 };

/** Signed-in Bobcat Hub member and their access level (null when not a member). */
export function useEbnMember() {
  const [user, setUser] = useState<User | null>(null);
  const [level, setLevel] = useState<EbnLevel | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const load = async (u: User | null) => {
      setUser(u);
      if (!u) { setLevel(null); setLoading(false); return; }
      let { data } = await supabase.rpc("ebn_my_level");
      // Open sign-up: confirmed accounts without a level join as contributors.
      if (!data && u.email_confirmed_at) {
        const { data: r } = await supabase.functions.invoke("ebn-hub", { body: { action: "self_join" } });
        if (r?.joined) ({ data } = await supabase.rpc("ebn_my_level"));
      }
      setLevel((data as EbnLevel) ?? null);
      setLoading(false);
    };
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { setTimeout(() => load(s?.user ?? null), 0); });
    supabase.auth.getUser().then(({ data }) => load(data.user));
    return () => sub.subscription.unsubscribe();
  }, []);
  const rank = level ? EBN_RANK[level] : 0;
  return { user, level, rank, loading };
}
