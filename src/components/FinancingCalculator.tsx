import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { CreditCard, Calendar, Sparkles } from "lucide-react";

type FinancingOption = {
  id: string;
  provider: string;
  display_name: string;
  description: string | null;
  min_amount_cents: number;
  max_amount_cents: number;
  apr_estimate: string | null;
  term_months_min: number | null;
  term_months_max: number | null;
  application_url: string | null;
};

interface Props {
  /** Price in dollars (e.g. 2500 for $2,500) */
  priceUsd: number;
  className?: string;
}

/**
 * Drop-in financing widget. Shows "As low as $X/mo" for any sales page.
 * Pulls live financing_options from the database, filters by price range, picks the longest-term
 * option to show the lowest monthly payment.
 */
export const FinancingCalculator = ({ priceUsd, className = "" }: Props) => {
  const [options, setOptions] = useState<FinancingOption[]>([]);

  useEffect(() => {
    supabase
      .from("financing_options")
      .select("*")
      .eq("enabled", true)
      .order("display_order", { ascending: true })
      .then(({ data }) => setOptions((data as FinancingOption[]) || []));
  }, []);

  const cents = priceUsd * 100;
  const eligible = options.filter(
    (o) => cents >= o.min_amount_cents && cents <= o.max_amount_cents,
  );
  if (eligible.length === 0) return null;

  // Pick option with longest term to show lowest monthly
  const best = eligible.reduce((acc, o) =>
    (o.term_months_max ?? 0) > (acc.term_months_max ?? 0) ? o : acc,
  );
  const months = best.term_months_max ?? 12;
  const monthly = Math.ceil(priceUsd / months);

  return (
    <Card className={`bg-gradient-to-br from-primary/10 to-accent/10 border-primary/30 ${className}`}>
      <CardContent className="p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-primary/20 p-2">
            <CreditCard className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">As low as</p>
            <p className="text-2xl font-bold">
              ${monthly.toLocaleString()}<span className="text-base font-normal text-muted-foreground">/mo</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {months} months via {best.display_name}
              {best.apr_estimate ? ` (${best.apr_estimate})` : ""}
            </p>
            {eligible.length > 1 && (
              <p className="mt-2 text-xs text-foreground/70 flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-primary" />
                {eligible.length} financing options available at checkout
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FinancingCalculator;
