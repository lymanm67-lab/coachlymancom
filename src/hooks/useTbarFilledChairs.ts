import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/** Chair seats an approver has marked filled; everyone sees committee names only (via ebn_tbar_filled_chair_names). */
export function useTbarFilledChairs() {
  const [filled, setFilled] = useState<string[]>([]);
  const reload = useCallback(async () => {
    const { data } = await supabase.rpc("ebn_tbar_filled_chair_names");
    setFilled(((data ?? []) as string[]).filter(Boolean));
  }, []);
  useEffect(() => { reload(); }, [reload]);
  return { filled, reload };
}
