-- Allow service-role updates on referrals (for conversion tracking)
CREATE POLICY "Service update referrals" ON public.referrals
  FOR UPDATE TO service_role USING (true);

-- Allow service-role inserts on referral_rewards (for granting rewards)
CREATE POLICY "Service insert rewards" ON public.referral_rewards
  FOR INSERT TO service_role WITH CHECK (true);