
-- Allow authenticated users to look up referral codes by code value (for referral tracking on signup)
CREATE POLICY "Anyone reads referral codes by code" ON public.referral_codes
  FOR SELECT TO authenticated USING (true);

-- Drop the duplicate insert policy that was accidentally created
DROP POLICY IF EXISTS "Anyone insert referral" ON public.referral_codes;
