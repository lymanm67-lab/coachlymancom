DROP POLICY IF EXISTS "Anyone can read cleaned survey comments" ON public.ebn_tbar_public_comments;

-- Visitors may read only the comment text and date, never the link back to the private survey row.
REVOKE SELECT ON public.ebn_tbar_public_comments FROM anon, authenticated;
GRANT SELECT (comment, created_at) ON public.ebn_tbar_public_comments TO anon, authenticated;
GRANT ALL ON public.ebn_tbar_public_comments TO service_role;

-- Only non-empty comments that already pass the email/phone redaction are visible.
CREATE POLICY "Visitors read only redacted survey comments"
ON public.ebn_tbar_public_comments
FOR SELECT
TO anon, authenticated
USING (
  comment IS NOT NULL
  AND length(trim(comment)) > 0
  AND comment = public.ebn_tbar_redact_comment(comment)
);