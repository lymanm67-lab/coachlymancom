DROP POLICY IF EXISTS "Users update own affiliate" ON public.affiliates;
CREATE POLICY "Users update own affiliate"
ON public.affiliates
FOR UPDATE
TO authenticated
USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
WITH CHECK (
  public.has_role(auth.uid(), 'admin')
  OR (
    user_id = auth.uid()
    AND tier IS NOT DISTINCT FROM (SELECT a.tier FROM public.affiliates a WHERE a.id = affiliates.id)
    AND commission_tier IS NOT DISTINCT FROM (SELECT a.commission_tier FROM public.affiliates a WHERE a.id = affiliates.id)
    AND custom_commission_pct IS NOT DISTINCT FROM (SELECT a.custom_commission_pct FROM public.affiliates a WHERE a.id = affiliates.id)
    AND payout_hold IS NOT DISTINCT FROM (SELECT a.payout_hold FROM public.affiliates a WHERE a.id = affiliates.id)
    AND fraud_flag IS NOT DISTINCT FROM (SELECT a.fraud_flag FROM public.affiliates a WHERE a.id = affiliates.id)
    AND total_earned_cents IS NOT DISTINCT FROM (SELECT a.total_earned_cents FROM public.affiliates a WHERE a.id = affiliates.id)
    AND total_paid_cents IS NOT DISTINCT FROM (SELECT a.total_paid_cents FROM public.affiliates a WHERE a.id = affiliates.id)
    AND stripe_connect_id IS NOT DISTINCT FROM (SELECT a.stripe_connect_id FROM public.affiliates a WHERE a.id = affiliates.id)
    AND admin_score IS NOT DISTINCT FROM (SELECT a.admin_score FROM public.affiliates a WHERE a.id = affiliates.id)
  )
);