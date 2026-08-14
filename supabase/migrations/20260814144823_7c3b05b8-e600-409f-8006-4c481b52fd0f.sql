CREATE OR REPLACE FUNCTION public.enforce_affiliate_privileged_columns()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin'::public.app_role) THEN RETURN NEW; END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.custom_commission_pct := NULL;
    NEW.tier := NULL;
    NEW.commission_tier := NULL;
    NEW.stripe_connect_id := NULL;
    NEW.fraud_flag := false;
    NEW.payout_hold := false;
    NEW.total_paid_cents := 0;
    NEW.total_earned_cents := 0;
    NEW.admin_score := NULL;
    NEW.internal_notes := NULL;
    NEW.lane := 'affiliate'::public.partner_lane;
    NEW.status := 'pending';
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    IF NEW.custom_commission_pct IS DISTINCT FROM OLD.custom_commission_pct
       OR NEW.tier IS DISTINCT FROM OLD.tier
       OR NEW.commission_tier IS DISTINCT FROM OLD.commission_tier
       OR NEW.stripe_connect_id IS DISTINCT FROM OLD.stripe_connect_id
       OR NEW.fraud_flag IS DISTINCT FROM OLD.fraud_flag
       OR NEW.payout_hold IS DISTINCT FROM OLD.payout_hold
       OR NEW.total_paid_cents IS DISTINCT FROM OLD.total_paid_cents
       OR NEW.total_earned_cents IS DISTINCT FROM OLD.total_earned_cents
       OR NEW.admin_score IS DISTINCT FROM OLD.admin_score
       OR NEW.internal_notes IS DISTINCT FROM OLD.internal_notes
       OR NEW.status IS DISTINCT FROM OLD.status
       OR NEW.lane IS DISTINCT FROM OLD.lane
       OR NEW.user_id IS DISTINCT FROM OLD.user_id
    THEN
      RAISE EXCEPTION 'Not authorized to modify privileged affiliate fields';
    END IF;
    RETURN NEW;
  END IF;
  RETURN NEW;
END;
$$;