import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/** Chair seats an approver has marked filled; everyone can read them. */
export function useTbarFilledChairs() {
  const [filled, setFilled] = useState<string[]>([]);
  const reload = useCallback(async () => {
    const { data } = await supabase.from("ebn_tbar_filled_chairs").select("committee");
    setFilled((data ?? []).map((r) => r.committee));
  }, []);
  useEffect(() => { reload(); }, [reload]);
  return { filled, reload };
}
