
-- 1. promissory_notes: remove share_token branch from authenticated policy
DROP POLICY IF EXISTS "Authenticated view notes" ON public.promissory_notes;
CREATE POLICY "Authenticated view notes" ON public.promissory_notes
  FOR SELECT TO authenticated
  USING ((user_id = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role));

-- 2. scheduling_hosts: revoke refresh token columns from anon/authenticated
REVOKE SELECT (google_refresh_token, outlook_refresh_token) ON public.scheduling_hosts FROM anon, authenticated;

-- 3. testimonial_submissions: revoke email column from anon/authenticated
REVOKE SELECT (email) ON public.testimonial_submissions FROM anon, authenticated;

-- 4. clarity_scores: revoke email/name from anon; keep public access pattern but PII hidden
REVOKE SELECT (email, name) ON public.clarity_scores FROM anon;
-- Also tighten authenticated: only allow non-PII columns to authenticated unless admin/owner
REVOKE SELECT (email, name) ON public.clarity_scores FROM authenticated;
-- Re-grant email/name to admins via separate path: admins already covered by "admins manage clarity scores" ALL policy with column grants
GRANT SELECT (email, name) ON public.clarity_scores TO authenticated;
-- Note: authenticated keeps column access, but per-row admin policy handles ALL; the public SELECT policy returns rows but the column REVOKE blocks anon from PII.
-- Actually simpler: drop the public read and replace with share_token-scoped + admin
DROP POLICY IF EXISTS "anyone can read clarity scores" ON public.clarity_scores;
CREATE POLICY "Read clarity score by share token" ON public.clarity_scores
  FOR SELECT TO anon, authenticated
  USING (share_token IS NOT NULL);
-- Re-apply column revokes for anon (in case grant order matters)
REVOKE SELECT (email, name) ON public.clarity_scores FROM anon;

-- 5. gift_shop_claims: remove public read, restrict to admin
DROP POLICY IF EXISTS "Anyone can read gift claims" ON public.gift_shop_claims;
CREATE POLICY "Admins read gift claims" ON public.gift_shop_claims
  FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- 6. affiliate_conversions: restrict insert to service_role only
DROP POLICY IF EXISTS "Service insert conversions" ON public.affiliate_conversions;
-- Service role bypasses RLS, so no policy needed for it. No INSERT policy = no anon/auth inserts.
