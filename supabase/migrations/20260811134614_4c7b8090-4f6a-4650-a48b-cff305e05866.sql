DROP POLICY IF EXISTS "Anyone can submit testimonials" ON public.testimonial_submissions;
CREATE POLICY "Anyone can submit unapproved testimonials"
ON public.testimonial_submissions FOR INSERT TO anon, authenticated
WITH CHECK (COALESCE(is_approved, false) = false AND COALESCE(is_featured, false) = false);

CREATE OR REPLACE FUNCTION public.enforce_testimonial_moderation()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin'::public.app_role) THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.is_approved := false;
    NEW.is_featured := false;
    RETURN NEW;
  END IF;
  IF NEW.is_approved IS DISTINCT FROM OLD.is_approved
     OR NEW.is_featured IS DISTINCT FROM OLD.is_featured THEN
    RAISE EXCEPTION 'Not authorized to moderate testimonials';
  END IF;
  RETURN NEW;
END; $$;

DROP TRIGGER IF EXISTS enforce_testimonial_moderation_ins ON public.testimonial_submissions;
CREATE TRIGGER enforce_testimonial_moderation_ins BEFORE INSERT ON public.testimonial_submissions
FOR EACH ROW EXECUTE FUNCTION public.enforce_testimonial_moderation();
DROP TRIGGER IF EXISTS enforce_testimonial_moderation_upd ON public.testimonial_submissions;
CREATE TRIGGER enforce_testimonial_moderation_upd BEFORE UPDATE ON public.testimonial_submissions
FOR EACH ROW EXECUTE FUNCTION public.enforce_testimonial_moderation();

CREATE OR REPLACE FUNCTION public.enforce_affiliate_privileged_columns()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
       OR NEW.user_id IS DISTINCT FROM OLD.user_id
    THEN
      RAISE EXCEPTION 'Not authorized to modify privileged affiliate fields';
    END IF;
    RETURN NEW;
  END IF;
  RETURN NEW;
END; $$;