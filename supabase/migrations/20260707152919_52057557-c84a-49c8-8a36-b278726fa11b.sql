
-- 1) Affiliates: prevent self-privilege escalation via a trigger
CREATE OR REPLACE FUNCTION public.enforce_affiliate_privileged_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  is_admin boolean := public.has_role(auth.uid(), 'admin'::public.app_role);
BEGIN
  IF is_admin THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    -- Force safe defaults for privileged fields on user-driven inserts
    NEW.custom_commission_pct := NULL;
    NEW.tier := COALESCE((SELECT tier FROM public.affiliates WHERE 1=0), NEW.tier); -- keep column type
    NEW.tier := NULL;
    NEW.commission_tier := NULL;
    NEW.stripe_connect_id := NULL;
    NEW.fraud_flag := false;
    NEW.payout_hold := false;
    NEW.total_paid_cents := 0;
    NEW.admin_score := NULL;
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    -- Reject any change to privileged columns
    IF NEW.custom_commission_pct IS DISTINCT FROM OLD.custom_commission_pct
       OR NEW.tier IS DISTINCT FROM OLD.tier
       OR NEW.commission_tier IS DISTINCT FROM OLD.commission_tier
       OR NEW.stripe_connect_id IS DISTINCT FROM OLD.stripe_connect_id
       OR NEW.fraud_flag IS DISTINCT FROM OLD.fraud_flag
       OR NEW.payout_hold IS DISTINCT FROM OLD.payout_hold
       OR NEW.total_paid_cents IS DISTINCT FROM OLD.total_paid_cents
       OR NEW.admin_score IS DISTINCT FROM OLD.admin_score
       OR NEW.user_id IS DISTINCT FROM OLD.user_id
    THEN
      RAISE EXCEPTION 'Not authorized to modify privileged affiliate fields';
    END IF;
    RETURN NEW;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_affiliate_privileged_columns_ins ON public.affiliates;
DROP TRIGGER IF EXISTS enforce_affiliate_privileged_columns_upd ON public.affiliates;

CREATE TRIGGER enforce_affiliate_privileged_columns_ins
BEFORE INSERT ON public.affiliates
FOR EACH ROW EXECUTE FUNCTION public.enforce_affiliate_privileged_columns();

CREATE TRIGGER enforce_affiliate_privileged_columns_upd
BEFORE UPDATE ON public.affiliates
FOR EACH ROW EXECUTE FUNCTION public.enforce_affiliate_privileged_columns();

-- 2) Referral rewards: remove user-driven INSERT and UPDATE. Server-side only via service role.
DROP POLICY IF EXISTS "Users insert own rewards" ON public.referral_rewards;
DROP POLICY IF EXISTS "Users update own rewards" ON public.referral_rewards;

-- 3) Certificates: remove user-driven INSERT. Certificates must be issued server-side after verified completion.
DROP POLICY IF EXISTS "Users insert own certificates" ON public.certificates;
