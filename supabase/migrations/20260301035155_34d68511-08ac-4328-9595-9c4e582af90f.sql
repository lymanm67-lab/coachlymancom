
-- 1. Add explicit public access denial for clients table (defense in depth)
CREATE POLICY "Deny public access to clients"
  ON public.clients FOR SELECT
  TO anon
  USING (false);

-- 2. Fix rate limiting table: add permissive policies for edge function operations
CREATE POLICY "Allow insert for rate limiting"
  ON public.contact_rate_limits FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Allow select for rate limiting"
  ON public.contact_rate_limits FOR SELECT
  TO anon, authenticated
  USING (true);

-- 3. Tighten email_subscribers: fix self-referencing rate limit and add email validation
DROP POLICY IF EXISTS "Rate-limited subscribe" ON public.email_subscribers;
CREATE POLICY "Rate-limited subscribe"
  ON public.email_subscribers FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    length(email) > 5 
    AND length(email) < 255
    AND email ~ '^[^@]+@[^@]+\.[^@]+$'
    AND (
      SELECT count(*) FROM public.email_subscribers es
      WHERE es.email = email_subscribers.email
      AND es.created_at > (now() - interval '1 hour')
    ) < 3
  );
