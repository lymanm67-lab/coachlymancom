
-- 1) Quick Send Videos: hide password_hash from anon/authenticated (server-side only)
REVOKE SELECT (password_hash) ON public.quick_send_videos FROM anon, authenticated;

-- 2) Meta Pages: hide OAuth/webhook tokens from anon/authenticated (admin/service_role only)
REVOKE SELECT (page_access_token, webhook_verify_token) ON public.meta_pages FROM anon, authenticated;

-- 3) Referral codes: drop the public "Anyone reads referral codes by code" policy
DROP POLICY IF EXISTS "Anyone reads referral codes by code" ON public.referral_codes;

-- Safe lookup function: returns only the referrer's user_id for a given code.
CREATE OR REPLACE FUNCTION public.lookup_referrer_by_code(_code text)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT user_id FROM public.referral_codes WHERE code = _code LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.lookup_referrer_by_code(text) FROM public;
GRANT EXECUTE ON FUNCTION public.lookup_referrer_by_code(text) TO anon, authenticated;
