
-- affiliate_asset_downloads: scope to owning affiliate
DROP POLICY IF EXISTS "Affiliates can view own downloads" ON public.affiliate_asset_downloads;
DROP POLICY IF EXISTS "Affiliates can insert own downloads" ON public.affiliate_asset_downloads;

CREATE POLICY "Affiliates can view own downloads"
ON public.affiliate_asset_downloads
FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.affiliates a WHERE a.id = affiliate_asset_downloads.affiliate_id AND a.user_id = auth.uid()));

CREATE POLICY "Affiliates can insert own downloads"
ON public.affiliate_asset_downloads
FOR INSERT TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM public.affiliates a WHERE a.id = affiliate_asset_downloads.affiliate_id AND a.user_id = auth.uid()));

-- email_preferences: drop open policy, admin-only + service role
DROP POLICY IF EXISTS "Allow public upsert on email_preferences" ON public.email_preferences;

CREATE POLICY "Admins manage email_preferences"
ON public.email_preferences
FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- broadcast_sends: drop open insert
DROP POLICY IF EXISTS "Service insert broadcast_sends" ON public.broadcast_sends;

-- lifecycle_sends: drop open insert
DROP POLICY IF EXISTS "Service inserts lifecycle_sends" ON public.lifecycle_sends;

-- broadcast_enrollments: drop open update
DROP POLICY IF EXISTS "Service update broadcast_enrollments" ON public.broadcast_enrollments;

-- client_activities: scope reads
DROP POLICY IF EXISTS "Authenticated users can view activities" ON public.client_activities;

CREATE POLICY "Users view own activities"
ON public.client_activities
FOR SELECT TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::app_role));

-- courage_leaderboard: security_invoker
ALTER VIEW public.courage_leaderboard SET (security_invoker = on);

-- function search_path
ALTER FUNCTION public.tele_touch_updated_at() SET search_path = public;
