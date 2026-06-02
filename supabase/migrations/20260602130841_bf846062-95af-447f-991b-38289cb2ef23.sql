
-- Tighten permissive RLS policies. service_role bypasses RLS, so policies scoped only to service_role with true are redundant; drop them. Restrict notifications inserts and offer_launches public insert.

DROP POLICY IF EXISTS "Service update referrals" ON public.referrals;
DROP POLICY IF EXISTS "Service insert rewards" ON public.referral_rewards;
DROP POLICY IF EXISTS "Anyone can insert (edge function uses service role anyway)" ON public.offer_launches;

DROP POLICY IF EXISTS "System insert notifications" ON public.notifications;
CREATE POLICY "Users insert own notifications"
ON public.notifications
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);
