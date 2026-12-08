DROP POLICY "site_content_public_read" ON public.site_content;
CREATE POLICY "site_content_admin_read" ON public.site_content
FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));
REVOKE SELECT ON public.site_content FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_content TO authenticated;
GRANT ALL ON public.site_content TO service_role;

-- Regression checks for the access boundary; no data changes.
DO $test$
DECLARE
  original_claims text := current_setting('request.jwt.claims', true);
  visible_count bigint;
BEGIN
  IF has_table_privilege('anon', 'public.site_content', 'SELECT') THEN
    RAISE EXCEPTION 'Anonymous content reading remains permitted';
  END IF;
  IF NOT has_table_privilege('authenticated', 'public.site_content', 'SELECT,INSERT,UPDATE,DELETE') THEN
    RAISE EXCEPTION 'Administrator editing privileges were lost';
  END IF;
  PERFORM set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}', true);
  PERFORM set_config('role', 'authenticated', true);
  SELECT count(*) INTO visible_count FROM public.site_content;
  IF visible_count <> 0 THEN RAISE EXCEPTION 'Non-administrator can read editing content'; END IF;
  PERFORM set_config('role', 'none', true);
  PERFORM set_config('request.jwt.claims', coalesce(original_claims, ''), true);
END;
$test$;