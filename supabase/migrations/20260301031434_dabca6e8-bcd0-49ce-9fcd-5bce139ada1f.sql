
-- 1. Tighten escalations INSERT: require authenticated user
DROP POLICY IF EXISTS "Insert escalations" ON public.escalations;
CREATE POLICY "Insert escalations" ON public.escalations
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

-- 2. Tighten output_citations INSERT: require user owns the related worker_output
DROP POLICY IF EXISTS "Insert citations" ON public.output_citations;
CREATE POLICY "Insert citations" ON public.output_citations
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM worker_outputs wo
      JOIN worker_runs wr ON wr.id = wo.worker_run_id
      WHERE wo.id = output_citations.worker_output_id
        AND wr.user_id = auth.uid()
    )
  );

-- 3. Tighten audit_log INSERT: require authenticated user
DROP POLICY IF EXISTS "Insert audit" ON public.audit_log;
CREATE POLICY "Insert audit" ON public.audit_log
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

-- 4. Tighten email_subscribers INSERT: require valid email format check stays,
--    but add a rate-limit function to prevent spam
DROP POLICY IF EXISTS "Anyone can subscribe" ON public.email_subscribers;
CREATE POLICY "Rate-limited subscribe" ON public.email_subscribers
  FOR INSERT
  WITH CHECK (
    -- Allow insert but limit to 3 subscriptions per hour from any source
    (SELECT COUNT(*) FROM public.email_subscribers
     WHERE email = email_subscribers.email
       AND created_at > now() - interval '1 hour') < 3
  );
