
DROP TRIGGER IF EXISTS affiliate_self_service_guard_trigger ON public.affiliates;
DROP TRIGGER IF EXISTS enforce_affiliate_privileged_columns_ins ON public.affiliates;
DROP TRIGGER IF EXISTS enforce_affiliate_privileged_columns_upd ON public.affiliates;
DROP FUNCTION IF EXISTS public.affiliate_self_service_guard();
DROP FUNCTION IF EXISTS public.enforce_affiliate_privileged_columns();

CREATE OR REPLACE FUNCTION public.guard_affiliate_self_write()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.custom_commission_pct := NULL;
    NEW.commission_tier := NULL;
    NEW.tier := NULL;
    NEW.stripe_connect_id := NULL;
    NEW.payout_hold := false;
    NEW.payout_hold_reason := NULL;
    NEW.fraud_flag := false;
    NEW.fraud_notes := NULL;
    NEW.total_clicks := 0;
    NEW.total_conversions := 0;
    NEW.total_earned_cents := 0;
    NEW.total_paid_cents := 0;
    NEW.tier_promoted_at := NULL;
    NEW.admin_score := NULL;
    NEW.internal_notes := NULL;
    NEW.internal_tags := '{}'::text[];
    NEW.application_id := NULL;
    NEW.is_dormant := false;
    NEW.dormant_since := NULL;
    NEW.total_qualified_appointments := 0;
    NEW.trailing_30d_revenue_cents := 0;
    NEW.trailing_60d_revenue_cents := 0;
    NEW.trailing_90d_revenue_cents := 0;
    NEW.status := 'pending';
    RETURN NEW;
  END IF;

  NEW.custom_commission_pct := OLD.custom_commission_pct;
  NEW.commission_tier := OLD.commission_tier;
  NEW.tier := OLD.tier;
  NEW.stripe_connect_id := OLD.stripe_connect_id;
  NEW.payout_hold := OLD.payout_hold;
  NEW.payout_hold_reason := OLD.payout_hold_reason;
  NEW.fraud_flag := OLD.fraud_flag;
  NEW.fraud_notes := OLD.fraud_notes;
  NEW.total_clicks := OLD.total_clicks;
  NEW.total_conversions := OLD.total_conversions;
  NEW.total_earned_cents := OLD.total_earned_cents;
  NEW.total_paid_cents := OLD.total_paid_cents;
  NEW.tier_promoted_at := OLD.tier_promoted_at;
  NEW.admin_score := OLD.admin_score;
  NEW.internal_notes := OLD.internal_notes;
  NEW.internal_tags := OLD.internal_tags;
  NEW.application_id := OLD.application_id;
  NEW.is_dormant := OLD.is_dormant;
  NEW.dormant_since := OLD.dormant_since;
  NEW.total_qualified_appointments := OLD.total_qualified_appointments;
  NEW.trailing_30d_revenue_cents := OLD.trailing_30d_revenue_cents;
  NEW.trailing_60d_revenue_cents := OLD.trailing_60d_revenue_cents;
  NEW.trailing_90d_revenue_cents := OLD.trailing_90d_revenue_cents;
  NEW.status := OLD.status;
  NEW.user_id := OLD.user_id;
  NEW.affiliate_code := OLD.affiliate_code;
  RETURN NEW;
END;
$function$;

DROP POLICY IF EXISTS "Authenticated users create own affiliate row" ON public.affiliates;
CREATE POLICY "Authenticated users create own affiliate row"
ON public.affiliates FOR INSERT TO authenticated
WITH CHECK (
  user_id = auth.uid()
  AND (
    public.has_role(auth.uid(), 'admin')
    OR (
      status = 'pending'
      AND custom_commission_pct IS NULL
      AND commission_tier IS NULL
      AND tier IS NULL
      AND stripe_connect_id IS NULL
      AND payout_hold = false
      AND payout_hold_reason IS NULL
      AND fraud_flag = false
      AND fraud_notes IS NULL
      AND coalesce(total_earned_cents, 0) = 0
      AND coalesce(total_paid_cents, 0) = 0
      AND admin_score IS NULL
      AND internal_notes IS NULL
    )
  )
);
