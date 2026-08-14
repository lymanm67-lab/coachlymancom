-- Affiliate applications: restrict INSERT to draft/submitted, staff fields must be default
DROP POLICY IF EXISTS "Anyone can submit application" ON public.affiliate_applications;
CREATE POLICY "Applicants can submit a draft or submitted application"
ON public.affiliate_applications
FOR INSERT
TO anon, authenticated
WITH CHECK (
  status IN ('draft','submitted')
  AND admin_notes IS NULL
  AND admin_tags = '{}'::text[]
  AND admin_score = 0
  AND audience_fit_score = 0
  AND brand_fit_score = 0
  AND traffic_quality_score = 0
  AND promo_experience_score = 0
  AND compliance_risk_score = 0
  AND reviewed_by IS NULL
  AND reviewed_at IS NULL
  AND approved_at IS NULL
  AND rejected_at IS NULL
  AND rejection_reason IS NULL
  AND affiliate_id IS NULL
);

-- Affiliates: trigger guard that only lets admins/service-role change privileged columns
CREATE OR REPLACE FUNCTION public.affiliate_self_service_guard()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  is_admin boolean;
  is_service_role boolean;
BEGIN
  is_admin := public.has_role(auth.uid(), 'admin');
  is_service_role := (current_setting('request.jwt.claims', true)::json->>'role' = 'service_role');

  IF NOT is_admin AND NOT is_service_role THEN
    IF TG_OP = 'INSERT' THEN
      IF NEW.status IS DISTINCT FROM 'active'
         OR NEW.commission_tier IS DISTINCT FROM 'standard'
         OR NEW.tier IS DISTINCT FROM 'starter'
         OR NEW.custom_commission_pct IS NOT NULL
         OR NEW.total_clicks IS DISTINCT FROM 0
         OR NEW.total_conversions IS DISTINCT FROM 0
         OR NEW.total_earned_cents IS DISTINCT FROM 0
         OR NEW.total_paid_cents IS DISTINCT FROM 0
         OR NEW.tier_promoted_at IS NOT NULL
         OR NEW.payout_hold IS DISTINCT FROM false
         OR NEW.payout_hold_reason IS NOT NULL
         OR NEW.fraud_flag IS DISTINCT FROM false
         OR NEW.fraud_notes IS NOT NULL
         OR NEW.internal_notes IS NOT NULL
         OR NEW.internal_tags IS DISTINCT FROM '{}'::text[]
         OR NEW.admin_score IS DISTINCT FROM 0
         OR NEW.application_id IS NOT NULL
         OR NEW.last_active_at IS NOT NULL
         OR NEW.dormant_since IS NOT NULL
         OR NEW.is_dormant IS DISTINCT FROM false
         OR NEW.total_qualified_appointments IS DISTINCT FROM 0
         OR NEW.trailing_30d_revenue_cents IS DISTINCT FROM 0
         OR NEW.trailing_60d_revenue_cents IS DISTINCT FROM 0
         OR NEW.trailing_90d_revenue_cents IS DISTINCT FROM 0
      THEN
        RAISE EXCEPTION 'Non-admin users cannot set admin or financial fields on affiliates';
      END IF;
    ELSIF TG_OP = 'UPDATE' THEN
      IF NEW.status IS DISTINCT FROM OLD.status
         OR NEW.commission_tier IS DISTINCT FROM OLD.commission_tier
         OR NEW.tier IS DISTINCT FROM OLD.tier
         OR NEW.custom_commission_pct IS DISTINCT FROM OLD.custom_commission_pct
         OR NEW.total_clicks IS DISTINCT FROM OLD.total_clicks
         OR NEW.total_conversions IS DISTINCT FROM OLD.total_conversions
         OR NEW.total_earned_cents IS DISTINCT FROM OLD.total_earned_cents
         OR NEW.total_paid_cents IS DISTINCT FROM OLD.total_paid_cents
         OR NEW.tier_promoted_at IS DISTINCT FROM OLD.tier_promoted_at
         OR NEW.payout_hold IS DISTINCT FROM OLD.payout_hold
         OR NEW.payout_hold_reason IS DISTINCT FROM OLD.payout_hold_reason
         OR NEW.fraud_flag IS DISTINCT FROM OLD.fraud_flag
         OR NEW.fraud_notes IS DISTINCT FROM OLD.fraud_notes
         OR NEW.internal_notes IS DISTINCT FROM OLD.internal_notes
         OR NEW.internal_tags IS DISTINCT FROM OLD.internal_tags
         OR NEW.admin_score IS DISTINCT FROM OLD.admin_score
         OR NEW.application_id IS DISTINCT FROM OLD.application_id
         OR NEW.last_active_at IS DISTINCT FROM OLD.last_active_at
         OR NEW.dormant_since IS DISTINCT FROM OLD.dormant_since
         OR NEW.is_dormant IS DISTINCT FROM OLD.is_dormant
         OR NEW.total_qualified_appointments IS DISTINCT FROM OLD.total_qualified_appointments
         OR NEW.trailing_30d_revenue_cents IS DISTINCT FROM OLD.trailing_30d_revenue_cents
         OR NEW.trailing_60d_revenue_cents IS DISTINCT FROM OLD.trailing_60d_revenue_cents
         OR NEW.trailing_90d_revenue_cents IS DISTINCT FROM OLD.trailing_90d_revenue_cents
      THEN
        RAISE EXCEPTION 'Non-admin users cannot modify admin or financial fields on affiliates';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS affiliate_self_service_guard_trigger ON public.affiliates;
CREATE TRIGGER affiliate_self_service_guard_trigger
BEFORE INSERT OR UPDATE ON public.affiliates
FOR EACH ROW
EXECUTE FUNCTION public.affiliate_self_service_guard();

-- Sigma Nashville claims: restrict INSERT to default status and no staff fields
DROP POLICY IF EXISTS "Anyone can submit a claim" ON public.sigma_nashville_claims;
CREATE POLICY "Claimants can submit a pending verification claim"
ON public.sigma_nashville_claims
FOR INSERT
TO anon, authenticated
WITH CHECK (
  status = 'pending_verification'
  AND admin_notes IS NULL
  AND rejection_reason IS NULL
  AND verified_at IS NULL
  AND shipped_at IS NULL
);

-- Consulting applications: restrict INSERT to pending and no staff notes
DROP POLICY IF EXISTS "Anyone can submit application" ON public.consulting_applications;
CREATE POLICY "Applicants can submit a pending consulting application"
ON public.consulting_applications
FOR INSERT
TO anon, authenticated
WITH CHECK (
  status = 'pending'
  AND notes IS NULL
);