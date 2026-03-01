
-- 1. Restrict ai-images uploads to admin only
DROP POLICY IF EXISTS "Authenticated users can upload AI images" ON storage.objects;

CREATE POLICY "Admins upload AI images"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'ai-images'
    AND public.has_role(auth.uid(), 'admin'::public.app_role)
  );

-- 2. Fix email subscriber rate limit: replace ambiguous RLS with trigger
DROP POLICY IF EXISTS "Rate-limited subscribe" ON public.email_subscribers;

CREATE POLICY "Anyone can subscribe"
  ON public.email_subscribers FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    length(email) > 5
    AND length(email) < 255
    AND email ~ '^[^@]+@[^@]+\.[^@]+$'
  );

CREATE OR REPLACE FUNCTION public.check_email_rate_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (
    SELECT count(*)
    FROM public.email_subscribers
    WHERE email = NEW.email
      AND created_at > now() - interval '1 hour'
  ) >= 3 THEN
    RAISE EXCEPTION 'Rate limit exceeded: maximum 3 subscriptions per hour';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER enforce_email_rate_limit
  BEFORE INSERT ON public.email_subscribers
  FOR EACH ROW
  EXECUTE FUNCTION public.check_email_rate_limit();
