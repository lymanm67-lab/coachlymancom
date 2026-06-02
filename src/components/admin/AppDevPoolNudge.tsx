import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";

const USD_LIMIT = 25;
const CREDIT_LIMIT = 100;

export default function AppDevPoolNudge() {
  const [totalUsd, setTotalUsd] = useState(0);
  const [totalCredits, setTotalCredits] = useState(0);
  const [show, setShow] = useState(false);

  useEffect(() => {
    (async () => {
      const monthStart = new Date();
      monthStart.setDate(1);
      monthStart.setHours(0, 0, 0, 0);
      const { data } = await supabase
        .from("app_dev_pool_outbox")
        .select("amount_usd, credits_used")
        .gte("created_at", monthStart.toISOString());
      const usd = (data || []).reduce((s, r) => s + Number(r.amount_usd), 0);
      const cr = (data || []).reduce((s, r) => s + Number(r.credits_used), 0);
      setTotalUsd(usd);
      setTotalCredits(cr);
      setShow(usd > USD_LIMIT || cr > CREDIT_LIMIT);
    })();
  }, []);

  if (!show) return null;

  return (
    <Link
      to="/admin/ai-settings"
      className="block mb-4 rounded-md border border-accent/40 bg-accent/10 px-4 py-3 text-sm hover:bg-accent/15 transition-colors"
    >
      <div className="flex items-center gap-2 text-foreground">
        <AlertTriangle className="w-4 h-4 text-accent shrink-0" />
        <span>
          You've used <strong>${totalUsd.toFixed(2)}</strong> / <strong>{totalCredits} credits</strong> of the shared PrismMoney pool this month.
        </span>
      </div>
    </Link>
  );
}
