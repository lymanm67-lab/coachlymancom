
-- Fix: Remove public SELECT on rate limits (service role bypasses RLS anyway)
DROP POLICY IF EXISTS "Allow select for rate limiting" ON public.contact_rate_limits;
DROP POLICY IF EXISTS "Allow insert for rate limiting" ON public.contact_rate_limits;
