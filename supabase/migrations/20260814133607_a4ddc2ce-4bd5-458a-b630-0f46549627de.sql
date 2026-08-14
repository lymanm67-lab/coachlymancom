-- Affiliate applications: force a safe status and strip admin-only fields on self-serve insert
CREATE OR REPLACE FUNCTION public.pos_noop_placeholder() RETURNS void LANGUAGE sql AS $$ SELECT 1 $$;
DROP FUNCTION IF EXISTS public.pos_noop_placeholder();

CREATE OR REPLACE FUNCTION public.guard_affiliate_application_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;
  NEW.status := 'draft';
  NEW.reviewed_by := NULL;
  NEW.reviewed_at := NULL;
  NEW.approved_at := NULL;
  NEW.admin_score := NULL;
  NEW.audience_fit_score := NULL;
  NEW.affiliate_id := NULL;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_affiliate_application_insert ON public.affiliate_applications;
CREATE TRIGGER guard_affiliate_application_insert
BEFORE INSERT ON public.affiliate_applications
FOR EACH ROW EXECUTE FUNCTION public.guard_affiliate_application_insert();

-- Affiliates: self-service rows cannot set financial or administrative columns
CREATE OR REPLACE FUNCTION public.guard_affiliate_self_write()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.custom_commission_pct := NULL;
    NEW.commission_tier := NULL;
    NEW.tier := NULL;
    NEW.payout_hold := false;
    NEW.fraud_flag := false;
    NEW.total_earned_cents := 0;
    NEW.total_paid_cents := 0;
    NEW.admin_score := NULL;
    NEW.internal_notes := NULL;
    NEW.status := 'pending';
    RETURN NEW;
  END IF;

  NEW.custom_commission_pct := OLD.custom_commission_pct;
  NEW.commission_tier := OLD.commission_tier;
  NEW.tier := OLD.tier;
  NEW.payout_hold := OLD.payout_hold;
  NEW.fraud_flag := OLD.fraud_flag;
  NEW.total_earned_cents := OLD.total_earned_cents;
  NEW.total_paid_cents := OLD.total_paid_cents;
  NEW.admin_score := OLD.admin_score;
  NEW.internal_notes := OLD.internal_notes;
  NEW.status := OLD.status;
  NEW.user_id := OLD.user_id;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_affiliate_self_write ON public.affiliates;
CREATE TRIGGER guard_affiliate_self_write
BEFORE INSERT OR UPDATE ON public.affiliates
FOR EACH ROW EXECUTE FUNCTION public.guard_affiliate_self_write();

-- Podcast guest applications: force pending status and clear internal fields
CREATE OR REPLACE FUNCTION public.guard_guest_application_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;
  NEW.status := 'pending';
  NEW.linked_episode_id := NULL;
  NEW.riverside_studio_url := NULL;
  NEW.internal_notes := NULL;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_guest_application_insert ON public.iwill_guest_applications;
CREATE TRIGGER guard_guest_application_insert
BEFORE INSERT ON public.iwill_guest_applications
FOR EACH ROW EXECUTE FUNCTION public.guard_guest_application_insert();